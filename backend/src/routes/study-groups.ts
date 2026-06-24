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
