import express from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import prisma from '../lib/prisma';

const router = express.Router();

// GET /api/schedules — get timetable for enrolled courses (student) or taught courses (lecturer)
router.get('/', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const { dbUser } = req;

  try {
    let courseIds: string[] = [];

    if (dbUser!.role === 'STUDENT' || dbUser!.role === 'LECTURER') {
      const enrollments = await prisma.enrollment.findMany({
        where: { userId: dbUser!.id },
        select: { courseId: true },
      });
      courseIds = enrollments.map(e => e.courseId);
    }

    const where: any = courseIds.length > 0 ? { courseId: { in: courseIds } } : {};

    const schedules = await prisma.courseSchedule.findMany({
      where,
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
      include: {
        course: { select: { name: true, id: true } },
      },
    });

    res.json(schedules);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// GET /api/schedules/:courseId — schedules for a specific course
router.get('/:courseId', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const courseId = req.params.courseId as string;
  try {
    const schedules = await prisma.courseSchedule.findMany({
      where: { courseId },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
    res.json(schedules);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// POST /api/schedules — create schedule entry (admin/lecturer)
router.post('/', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  if (dbUser!.role === 'STUDENT') {
    res.status(403).json({ error: 'Unauthorized' });
    return;
  }

  const { courseId, dayOfWeek, startTime, endTime, room, isRecurring, startDate } = req.body;

  if (!courseId || dayOfWeek == null || !startTime || !endTime || !startDate) {
    res.status(400).json({ error: 'courseId, dayOfWeek, startTime, endTime and startDate are required' });
    return;
  }

