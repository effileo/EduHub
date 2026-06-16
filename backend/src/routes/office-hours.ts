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
