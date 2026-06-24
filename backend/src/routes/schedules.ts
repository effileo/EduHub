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

  try {
    const schedule = await prisma.courseSchedule.create({
      data: {
        courseId,
        dayOfWeek: parseInt(dayOfWeek),
        startTime,
        endTime,
        room,
        isRecurring: isRecurring ?? true,
        startDate: new Date(startDate),
      },
      include: { course: { select: { name: true, id: true } } },
    });
    res.status(201).json(schedule);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// PATCH /api/schedules/:id — update a schedule entry (admin/lecturer)
router.patch('/:id', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  if (dbUser!.role === 'STUDENT') {
    res.status(403).json({ error: 'Unauthorized' });
    return;
  }

  const id = req.params.id as string;
  const { dayOfWeek, startTime, endTime, room, isRecurring, startDate } = req.body;

  try {
    const schedule = await prisma.courseSchedule.update({
      where: { id },
      data: {
        ...(dayOfWeek != null && { dayOfWeek: parseInt(dayOfWeek) }),
        ...(startTime && { startTime }),
        ...(endTime && { endTime }),
        ...(room !== undefined && { room }),
        ...(isRecurring !== undefined && { isRecurring }),
        ...(startDate && { startDate: new Date(startDate) }),
      },
    });
    res.json(schedule);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// DELETE /api/schedules/:id — remove a schedule entry (admin/lecturer)
router.delete('/:id', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  if (dbUser!.role === 'STUDENT') {
    res.status(403).json({ error: 'Unauthorized' });
    return;
  }
  const id = req.params.id as string;
  try {
    await prisma.courseSchedule.delete({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

export default router;
