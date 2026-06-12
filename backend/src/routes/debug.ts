import express from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import prisma from '../lib/prisma';

const router = express.Router();

// Only available in development
const isDev = process.env.NODE_ENV !== 'production';

// GET /api/debug/health — health check (public)
router.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', db: 'connected', timestamp: new Date().toISOString() });
  } catch (error) {
    res.status(500).json({ status: 'error', db: 'disconnected' });
  }
});

// GET /api/debug/me — returns authenticated user info (dev only)
router.get('/me', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  if (!isDev) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.json({ user: req.user, dbUser: req.dbUser });
});

// POST /api/debug/seed — seed test data (dev only)
router.post('/seed', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  if (!isDev) {
    res.status(404).json({ error: 'Not found' });
