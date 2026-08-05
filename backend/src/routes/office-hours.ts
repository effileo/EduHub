import express from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import prisma from '../lib/prisma';

const router = express.Router();

// Get the queue relevant to the user
router.get('/', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const { dbUser } = req;
  
  try {
    const whereClause = dbUser.role === 'LECTURER' 
      ? { lecturerId: dbUser.id, status: { in: ['WAITING', 'ACTIVE'] } }
      : { studentId: dbUser.id, status: { in: ['WAITING', 'ACTIVE'] } };

    const queue = await prisma.officeHourQueue.findMany({
      where: whereClause,
      orderBy: { createdAt: 'asc' },
      include: {
        student: { select: { name: true, avatar: true } },
        lecturer: { select: { name: true, avatar: true } },
      }
    });
    
    // For lecturers, they need the full waiting queue
    res.json(queue);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// Join the queue (Student)
router.post('/', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  const { lecturerId, topic } = req.body;

  if (dbUser.role !== 'STUDENT') {
    res.status(403).json({ error: 'Only students can join the queue' });
    return;
  }

  try {
    const count = await prisma.officeHourQueue.count({
      where: { lecturerId, status: 'WAITING' }
    });

    const entry = await prisma.officeHourQueue.create({
      data: {
        studentId: dbUser.id,
        lecturerId,
        topic,
        status: 'WAITING',
        position: count + 1,
      }
    });

    res.json(entry);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// Update queue status (Lecturer/Student)
router.patch('/:id', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  const { id } = req.params;
  const { status, meetingLink } = req.body;

  try {
    const entry = await prisma.officeHourQueue.findUnique({ where: { id } });
    if (!entry) {
      res.status(404).json({ error: 'Not found' });
      return;
    }

    if (dbUser.role === 'STUDENT' && entry.studentId !== dbUser.id) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    
    if (dbUser.role === 'LECTURER' && entry.lecturerId !== dbUser.id) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    const updated = await prisma.officeHourQueue.update({
      where: { id },
      data: { status, meetingLink },
    });

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// Reschedule queue entry (Student)
router.post('/:id/reschedule', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  const { id } = req.params;

  if (dbUser.role !== 'STUDENT') {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  try {
    const entry = await prisma.officeHourQueue.findUnique({ where: { id, studentId: dbUser.id } });
    if (!entry || entry.status !== 'WAITING') {
      res.status(400).json({ error: 'Can only reschedule waiting entries' });
      return;
    }

    const count = await prisma.officeHourQueue.count({
      where: { lecturerId: entry.lecturerId, status: 'WAITING' }
    });

    const updated = await prisma.officeHourQueue.update({
      where: { id },
      data: { position: count + 1, createdAt: new Date() }, // bump to end of queue
    });

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

export default router;
