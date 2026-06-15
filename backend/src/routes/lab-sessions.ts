import express from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import prisma from '../lib/prisma';
import QRCode from 'qrcode';
import { addMinutes } from 'date-fns';

const router = express.Router();

router.post('/', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  
  if (!dbUser || dbUser.role !== 'LECTURER') {
    res.status(401).send('Unauthorized');
    return;
  }

  const { courseId, lateThreshold = 15 } = req.body;

  // Generate 4-digit numeric code (1000 - 9999) matching UI inputs
  const code = Math.floor(1000 + Math.random() * 9000).toString();
  const qrCodeDataUrl = await QRCode.toDataURL(code);
  const expiresAt = addMinutes(new Date(), 90);

  try {
    const labSession = await prisma.labSession.create({
      data: {
        code,
        courseId,
        lecturerId: dbUser.id,
        expiresAt,
        lateThreshold: parseInt(String(lateThreshold), 10) || 15,
        qrCode: qrCodeDataUrl,
      },
    });

    res.json(labSession);
  } catch (error) {
    console.error('Error creating lab session:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

router.get('/', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  
  if (!dbUser || dbUser.role !== 'LECTURER') {
    res.status(401).send('Unauthorized');
    return;
  }

  try {
    const labSessions = await prisma.labSession.findMany({
      where: { lecturerId: dbUser.id },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { attendances: true },
        },
      },
    });

    res.json(labSessions);
  } catch (error) {
    console.error('Error fetching lab sessions:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

router.get('/:id', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const id = req.params.id as string;

  try {
    const session = await prisma.labSession.findUnique({
      where: { id },
      include: {
        attendances: {
          include: {
            student: { select: { id: true, name: true, email: true, avatar: true } }
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!session) {
      res.status(404).json({ error: 'Session not found' });
      return;
    }

    res.json(session);
  } catch (error) {
    console.error('Error fetching session detail:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

router.patch('/:id', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  const id = req.params.id as string;
  const { active } = req.body;

  if (!dbUser || dbUser.role !== 'LECTURER') {
    res.status(401).send('Unauthorized');
    return;
  }

  try {
    const labSession = await prisma.labSession.update({
      where: { id, lecturerId: dbUser.id },
      data: { active },
    });
    res.json(labSession);
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

router.get('/my-attendance', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  try {
    const enrollments = await prisma.enrollment.findMany({
      where: { userId: dbUser.id },
      include: { course: true }
    });

    const courseIds = enrollments.map(e => e.courseId);
    const sessions = await prisma.labSession.findMany({
      where: { courseId: { in: courseIds } }
    });

    const attendances = await prisma.attendance.findMany({
      where: { 
        studentId: dbUser.id,
        labSessionId: { in: sessions.map(s => s.id) },
        status: { in: ['PRESENT', 'LATE'] }
      }
    });

    const stats = enrollments.map(e => {
      const courseSessions = sessions.filter(s => s.courseId === e.courseId);
      const attended = attendances.filter(a => courseSessions.some(cs => cs.id === a.labSessionId)).length;
      return {
        id: e.courseId,
        course: `${e.courseId} - ${e.course.name}`,
        total: courseSessions.length || 1,
        attended: attended
      };
    });

    res.json({ stats });
  } catch (error) {
    console.error('Error fetching attendance stats:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

router.post('/attend', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  const { code } = req.body;

  if (!dbUser || dbUser.role !== 'STUDENT') {
    res.status(401).send('Unauthorized');
    return;
  }

  try {
    const session = await prisma.labSession.findUnique({ where: { code } });
    if (!session || !session.active) {
      res.status(404).json({ error: 'Invalid or inactive session code' });
      return;
    }

    if (new Date() > session.expiresAt) {
      res.status(400).json({ error: 'Session code has expired' });
      return;
    }

    // Determine if student is late based on lateThreshold minutes
    const sessionStart = new Date(session.createdAt).getTime();
    const now = Date.now();
    const lateThresholdMs = (session.lateThreshold || 15) * 60 * 1000;
    const status = (now - sessionStart) > lateThresholdMs ? 'LATE' : 'PRESENT';

    const attendance = await prisma.attendance.create({
      data: {
        studentId: dbUser.id,
        labSessionId: session.id,
        status: status,
      },
    });

    res.json(attendance);
  } catch (error: any) {
    if (error.code === 'P2002') {
      res.status(400).json({ error: 'You are already checked into this session' });
      return;
    }
    res.status(500).json({ error: 'Database error' });
  }
});

export default router;
