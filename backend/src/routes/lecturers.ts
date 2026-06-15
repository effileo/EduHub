import express from 'express';
import { requireAuth } from '../middleware/auth';
import prisma from '../lib/prisma';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const lecturers = await prisma.user.findMany({
      where: { role: 'LECTURER' },
      select: {
        id: true,
        name: true,
        avatar: true,
      }
    });
    res.json(lecturers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

router.get('/my-courses', requireAuth, async (req: any, res) => {
  try {
    const enrollments = await prisma.enrollment.findMany({
      where: { userId: req.dbUser!.id, role: 'LECTURER' },
      include: { course: true }
    });
    res.json(enrollments.map(e => e.course));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

export default router;
