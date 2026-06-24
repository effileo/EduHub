import express from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import prisma from '../lib/prisma';

const router = express.Router();

router.get('/', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const { dbUser } = req;
  try {
    const groups = await prisma.studyGroup.findMany({
      include: {
        members: { select: { userId: true } },
        _count: { select: { members: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    const mapped = groups.map(g => ({
      id: g.id,
      courseId: g.courseId,
      title: g.title,
      tags: g.tags,
      memberCount: g._count.members,
      isMember: g.members.some(m => m.userId === dbUser!.id),
      createdAt: g.createdAt,
    }));
    res.json(mapped);
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

router.post('/', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const { dbUser } = req;
  const { courseId, title, tags } = req.body;
  
  try {
    const group = await prisma.studyGroup.create({
      data: {
        courseId,
        title,
        tags,
        members: {
          create: { userId: dbUser!.id }
        }
      }
    });
    res.json(group);
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

router.post('/:id/join', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const { dbUser } = req;
  const id = req.params.id as string;
  
  try {
    await prisma.studyGroupMember.create({
      data: { studyGroupId: id, userId: dbUser!.id }
    });
    res.json({ success: true });
  } catch (error: any) {
    if (error.code === 'P2002') return res.json({ success: true }); // already joined
    res.status(500).json({ error: 'Database error' });
  }
});

router.get('/:id/messages', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const id = req.params.id as string;
  try {
    const messages = await prisma.message.findMany({
      where: { studyGroupId: id },
      include: { author: { select: { name: true, avatar: true } } },
      orderBy: { createdAt: 'asc' }
    });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

router.post('/:id/messages', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const { dbUser } = req;
  const id = req.params.id as string;
  const { body } = req.body;
  
  try {
    const message = await prisma.message.create({
      data: {
        studyGroupId: id,
        authorId: dbUser!.id,
        body
      },
      include: { author: { select: { name: true, avatar: true } } }
    });
    res.json(message);
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

router.get('/:id/notes', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const id = req.params.id as string;
  try {
    const group = await prisma.studyGroup.findUnique({ where: { id }, select: { notes: true } });
    res.json(group || { notes: '' });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

router.patch('/:id/notes', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const id = req.params.id as string;
  const { notes } = req.body;
  try {
    await prisma.studyGroup.update({ where: { id }, data: { notes } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

export default router;
