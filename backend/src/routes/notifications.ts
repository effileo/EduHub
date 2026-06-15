import express from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import prisma from '../lib/prisma';

const router = express.Router();

// GET /api/notifications — get notifications for the current user
router.get('/', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const { dbUser } = req;
  const { unreadOnly, limit = '30', offset = '0' } = req.query;

  try {
    const where: any = { userId: dbUser!.id };
    if (unreadOnly === 'true') where.isRead = false;

    const [notifications, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: parseInt(limit as string),
        skip: parseInt(offset as string),
      }),
      prisma.notification.count({ where: { userId: dbUser!.id, isRead: false } }),
    ]);

    // Return flat array for backwards compatibility with existing frontend components
    // but also attach unreadCount as a header so newer components can use it
    res.setHeader('X-Unread-Count', String(unreadCount));
    res.json(notifications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// PATCH /api/notifications/:id/read — mark single notification as read
router.patch('/:id/read', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  const id = req.params.id as string;

  try {
    const notification = await prisma.notification.findUnique({ where: { id } });
    if (!notification || notification.userId !== dbUser!.id) {
      res.status(404).json({ error: 'Not found' });
      return;
    }

    const updated = await prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// PATCH /api/notifications — mark single notification as read (legacy body-based)
router.patch('/', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  const { id } = req.body;

  if (!id) {
    res.status(400).json({ error: 'id required' });
    return;
  }

  try {
    const notification = await prisma.notification.findUnique({ where: { id } });
    if (!notification || notification.userId !== dbUser!.id) {
      res.status(404).json({ error: 'Not found' });
      return;
    }

    const updated = await prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// PATCH /api/notifications/read-all — mark all as read
router.patch('/read-all', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const { dbUser } = req;
  try {
    await prisma.notification.updateMany({
      where: { userId: dbUser!.id, isRead: false },
      data: { isRead: true },
    });
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// POST /api/notifications/mark-all-read — mark all as read (legacy alias for frontend)
router.post('/mark-all-read', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
