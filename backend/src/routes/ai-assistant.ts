import express from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import prisma from '../lib/prisma';

const router = express.Router();

// Helper: simple keyword-based retrieval (no vector DB needed — works without OpenAI)
function scoreChunk(chunk: string, query: string): number {
  const queryWords = query.toLowerCase().split(/\s+/).filter(w => w.length > 2);
  const chunkLower = chunk.toLowerCase();
  let score = 0;
  for (const word of queryWords) {
    const count = (chunkLower.match(new RegExp(word, 'g')) || []).length;
    score += count;
  }
  return score;
}

// Simple answer generation using retrieved context (template-based, no LLM required)
function generateAnswer(query: string, context: string[]): string {
  if (context.length === 0) {
    return `I couldn't find specific information about "${query}" in the course materials. Please check the uploaded resources or ask your lecturer.`;
  }

  const topContext = context.slice(0, 3).join('\n\n');
  return `Based on the course materials:\n\n${topContext}\n\n---\n*This answer was generated from your course resources. For detailed clarifications, consult your lecturer.*`;
}

// POST /api/ai-assistant/query — ask a question against course resources (RAG)
router.post('/query', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { courseId, query } = req.body;

  if (!query || query.trim().length < 3) {
    res.status(400).json({ error: 'Query must be at least 3 characters' });
    return;
  }

  try {
    // Fetch all embeddings / chunks for this course's resources
    const whereClause: any = {};
    if (courseId) {
      whereClause.resource = { courseId };
    }

    const chunks = await prisma.resourceEmbedding.findMany({
      where: whereClause,
      include: {
        resource: { select: { title: true, courseId: true, fileUrl: true } },
      },
      orderBy: { chunkIndex: 'asc' },
    });

    if (chunks.length === 0) {
      // Fall back to resource titles if no embeddings
      const resources = await prisma.resource.findMany({
        where: courseId ? { courseId } : {},
        select: { id: true, title: true, fileType: true, week: true, fileUrl: true },
        orderBy: { week: 'asc' },
      });

      res.json({
        answer: `No detailed content has been indexed yet for this course. However, here are the available resources:\n\n${resources.map(r => `• ${r.title}${r.week ? ` (Week ${r.week})` : ''}`).join('\n')}\n\nPlease download and review these materials.`,
        sources: resources.map(r => ({ title: r.title, resourceId: r.id, fileUrl: r.fileUrl })),
        chunksUsed: 0,
      });
      return;
    }

    // Score chunks against the query
    const scored = chunks.map(chunk => ({
      chunk,
      score: scoreChunk(chunk.chunkText, query),
    })).sort((a, b) => b.score - a.score);

    const topChunks = scored.slice(0, 5).filter(s => s.score > 0);
    const context = topChunks.map(s => s.chunk.chunkText);

    const answer = generateAnswer(query, context);

    const sources = [...new Map(
      topChunks.map(s => [s.chunk.resource.title, s.chunk.resource])
    ).values()];

    res.json({
      answer,
      sources: sources.map(s => ({ title: s.title, courseId: s.courseId, fileUrl: s.fileUrl })),
      chunksUsed: topChunks.length,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// POST /api/ai-assistant/embed/:resourceId — trigger embedding generation for a resource
// Stores plaintext chunks (without vector extension — works without pgvector)
router.post('/embed/:resourceId', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  if (dbUser!.role === 'STUDENT') {
    res.status(403).json({ error: 'Lecturers and admins only' });
    return;
  }

  const resourceId = req.params.resourceId as string;
  const { text } = req.body;

  if (!text || text.trim().length === 0) {
    res.status(400).json({ error: 'text content is required for embedding' });
    return;
  }

  try {
    const resource = await prisma.resource.findUnique({ where: { id: resourceId } });
    if (!resource) {
      res.status(404).json({ error: 'Resource not found' });
      return;
    }

    // Clear existing embeddings
    await prisma.resourceEmbedding.deleteMany({ where: { resourceId } });

    // Chunk the text (word-based sliding window)
    const CHUNK_SIZE = 400;
    const OVERLAP = 50;
    const words = text.split(/\s+/);
    const chunks: string[] = [];

    for (let i = 0; i < words.length; i += CHUNK_SIZE - OVERLAP) {
      const chunk = words.slice(i, i + CHUNK_SIZE).join(' ');
      if (chunk.trim().length > 0) chunks.push(chunk);
    }

    // Store chunks
    await prisma.resourceEmbedding.createMany({
      data: chunks.map((chunkText, chunkIndex) => ({
        resourceId,
        chunkIndex,
        chunkText,
      })),
    });

    res.json({ success: true, chunksCreated: chunks.length });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// GET /api/ai-assistant/resources/:courseId — list resources available for the assistant
router.get('/resources/:courseId', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const courseId = req.params.courseId as string;
  try {
    const resources = await prisma.resource.findMany({
      where: { courseId },
      include: { _count: { select: { embeddings: true } } },
      orderBy: [{ week: 'asc' }, { sortOrder: 'asc' }],
    });
    res.json(resources);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// DELETE /api/ai-assistant/embed/:resourceId — clear embeddings for a resource
router.delete('/embed/:resourceId', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  if (dbUser!.role === 'STUDENT') {
    res.status(403).json({ error: 'Unauthorized' });
    return;
  }
  const resourceId = req.params.resourceId as string;
  try {
    const { count } = await prisma.resourceEmbedding.deleteMany({ where: { resourceId } });
    res.json({ success: true, deletedChunks: count });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

export default router;
