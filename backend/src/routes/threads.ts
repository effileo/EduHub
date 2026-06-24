import express from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import prisma from '../lib/prisma';

const router = express.Router();

// GET /api/threads?courseId=... — list threads for a course
router.get('/', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const { courseId } = req.query;

  try {
    const where: any = {};
    if (courseId) where.courseId = courseId as string;

    const threads = await prisma.thread.findMany({
      where,
      orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
      include: {
        author: { select: { name: true, avatar: true, role: true } },
        _count: { select: { replies: true } },
      },
    });
    res.json(threads);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// POST /api/threads — create a new thread
router.post('/', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  const { courseId, title, body } = req.body;

  if (!courseId || !title || !body) {
    res.status(400).json({ error: 'courseId, title and body are required' });
    return;
  }

  try {
    const thread = await prisma.thread.create({
      data: {
        courseId,
        authorId: dbUser!.id,
        title,
        body,
      },
      include: {
        author: { select: { name: true, avatar: true, role: true } },
      },
    });
    res.status(201).json(thread);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// GET /api/threads/:id — single thread with replies
router.get('/:id', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const id = req.params.id as string;
  try {
    const thread = await prisma.thread.findUnique({
      where: { id },
      include: {
        author: { select: { name: true, avatar: true, role: true } },
        replies: {
          orderBy: [{ isAcceptedAnswer: 'desc' }, { upvotes: 'desc' }, { createdAt: 'asc' }],
          include: {
            author: { select: { name: true, avatar: true, role: true } },
          },
        },
      },
    });
    if (!thread) {
      res.status(404).json({ error: 'Thread not found' });
      return;
    }
    res.json(thread);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// PATCH /api/threads/:id — update thread (author or lecturer/admin)
router.patch('/:id', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  const id = req.params.id as string;
  const { isPinned, isResolved, title, body } = req.body;

  try {
    const thread = await prisma.thread.findUnique({ where: { id } });
    if (!thread) {
      res.status(404).json({ error: 'Not found' });
      return;
    }

    const isOwner = thread.authorId === dbUser!.id;
    const isStaff = dbUser!.role === 'LECTURER' || dbUser!.role === 'ADMIN';

    if (!isOwner && !isStaff) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    const updated = await prisma.thread.update({
      where: { id },
      data: {
        ...(title !== undefined && isOwner && { title }),
        ...(body !== undefined && isOwner && { body }),
        ...(isPinned !== undefined && isStaff && { isPinned }),
        ...(isResolved !== undefined && { isResolved }),
      },
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// DELETE /api/threads/:id — delete thread (author, lecturer, admin)
router.delete('/:id', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  const id = req.params.id as string;

  try {
    const thread = await prisma.thread.findUnique({ where: { id } });
    if (!thread) {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    if (thread.authorId !== dbUser!.id && dbUser!.role !== 'ADMIN' && dbUser!.role !== 'LECTURER') {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    // Delete replies first (Prisma won't cascade automatically unless set in schema)
    await prisma.reply.deleteMany({ where: { threadId: id } });
    await prisma.thread.delete({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// POST /api/threads/:id/replies — add a reply
router.post('/:id/replies', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  const threadId = req.params.id as string;
  const { body } = req.body;

  if (!body) {
    res.status(400).json({ error: 'Reply body is required' });
    return;
  }

  try {
    const thread = await prisma.thread.findUnique({
      where: { id: threadId },
      select: { authorId: true, title: true, courseId: true },
    });

    const reply = await prisma.reply.create({
      data: { threadId, authorId: dbUser!.id, body },
      include: { author: { select: { name: true, avatar: true, role: true } } },
    });

    if (thread && thread.authorId !== dbUser!.id) {
      try {
        await prisma.notification.create({
          data: {
            userId: thread.authorId,
            type: 'DISCUSSION_REPLY',
            title: `Reply on: ${thread.title}`,
            body: `${dbUser!.name || 'Someone'} replied to your post: "${body.slice(0, 50)}..."`,
            link: `/courses/${encodeURIComponent(thread.courseId)}/discussion/${threadId}`,
          },
        });
      } catch (notifErr) {
        console.warn('Failed to send discussion reply notification:', notifErr);
      }
    }

    res.status(201).json(reply);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// PATCH /api/threads/:id/replies/:replyId — upvote or mark as accepted answer
router.patch('/:id/replies/:replyId', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  const threadId = req.params.id as string;
  const replyId = req.params.replyId as string;
  const { upvote, isAcceptedAnswer, body } = req.body;

  try {
    const reply = await prisma.reply.findUnique({ where: { id: replyId } });
    if (!reply || reply.threadId !== threadId) {
      res.status(404).json({ error: 'Reply not found' });
      return;
    }

    const updateData: any = {};

    if (upvote === true) {
      updateData.upvotes = { increment: 1 };
    }

    if (isAcceptedAnswer !== undefined) {
      const thread = await prisma.thread.findUnique({ where: { id: threadId } });
      if (thread?.authorId !== dbUser!.id && dbUser!.role !== 'LECTURER') {
        res.status(403).json({ error: 'Only the thread author or lecturer can mark accepted answers' });
        return;
      }
      updateData.isAcceptedAnswer = isAcceptedAnswer;
    }

    if (body !== undefined && reply.authorId === dbUser!.id) {
      updateData.body = body;
    }

    const updated = await prisma.reply.update({
      where: { id: replyId },
      data: updateData,
      include: { author: { select: { name: true, avatar: true, role: true } } },
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// DELETE /api/threads/:id/replies/:replyId
router.delete('/:id/replies/:replyId', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  const replyId = req.params.replyId as string;

  try {
    const reply = await prisma.reply.findUnique({ where: { id: replyId } });
    if (!reply) {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    if (reply.authorId !== dbUser!.id && dbUser!.role !== 'ADMIN') {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    await prisma.reply.delete({ where: { id: replyId } });
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

export default router;
