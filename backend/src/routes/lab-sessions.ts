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

  const code = Math.random().toString(36).substring(2, 8).toUpperCase();
  const qrCodeDataUrl = await QRCode.toDataURL(code);
  const expiresAt = addMinutes(new Date(), 90);

  try {
    const labSession = await prisma.labSession.create({
      data: {
        code,
        courseId,
        lecturerId: dbUser.id,
        expiresAt,
        lateThreshold,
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

router.patch('/:id', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  const { id } = req.params;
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

    const attendance = await prisma.attendance.create({
      data: {
        studentId: dbUser.id,
        labSessionId: session.id,
        status: 'PRESENT',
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
