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

export default router;
