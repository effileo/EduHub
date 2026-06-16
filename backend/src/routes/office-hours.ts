import express from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import prisma from '../lib/prisma';

const router = express.Router();

// Get the queue relevant to the user
router.get('/', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const { dbUser } = req;
  
  try {
    const whereClause: any = dbUser.role === 'LECTURER' 
      ? { lecturerId: dbUser.id, status: { in: ['WAITING', 'ACTIVE'] } }
      : { studentId: dbUser.id, status: { in: ['WAITING', 'ACTIVE'] } };

    const queue = await prisma.officeHourQueue.findMany({
      where: whereClause,
      include: {
        student: { select: { id: true, name: true, email: true, avatar: true } },
        lecturer: { select: { id: true, name: true, email: true, avatar: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    if (dbUser.role === 'STUDENT') {
      const enrichedQueue = await Promise.all(queue.map(async (entry) => {
        if (entry.status === 'ACTIVE') {
          return { ...entry, currentPosition: 0, estimatedWaitMin: 0 };
        }
        const aheadCount = await prisma.officeHourQueue.count({
          where: {
            lecturerId: entry.lecturerId,
            status: 'WAITING',
            createdAt: { lt: entry.createdAt }
          }
        });
        const currentPos = aheadCount + 1;
        const estimatedWaitMin = currentPos * 10;
        return { ...entry, currentPosition: currentPos, estimatedWaitMin };
      }));
      res.json(enrichedQueue);
      return;
    }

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

    // Notify lecturer that a student joined the queue
    try {
      await prisma.notification.create({
        data: {
          userId: lecturerId,
          type: 'QUEUE_UPDATE',
          title: 'Office Hours: Student Joined Queue',
          body: `${dbUser.name || 'A student'} joined your office hours queue (${topic || 'General Discussion'}).`,
          link: '/lecturer/office-hours',
        },
      });
    } catch (notifErr) {
      console.warn('Failed to send queue notification to lecturer:', notifErr);
    }

    res.json(entry);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// Update queue status (Lecturer/Student)
router.patch('/:id', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  const id = req.params.id as string;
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

    // Notify student when admitted to active session
    if (status === 'ACTIVE' && entry.status !== 'ACTIVE') {
      try {
        await prisma.notification.create({
          data: {
            userId: entry.studentId,
            type: 'QUEUE_UPDATE',
            title: "Office Hours: You're Up Next!",
            body: meetingLink 
              ? `Your lecturer is ready. Join meeting: ${meetingLink}`
              : `Your lecturer has admitted you to the office hours session.`,
            link: meetingLink || '/student/office-hours',
          },
        });
      } catch (notifErr) {
        console.warn('Failed to send queue admit notification to student:', notifErr);
      }
    }

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// Reschedule queue entry (Student)
router.post('/:id/reschedule', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  const id = req.params.id as string;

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
