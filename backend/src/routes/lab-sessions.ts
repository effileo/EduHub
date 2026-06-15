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

