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
