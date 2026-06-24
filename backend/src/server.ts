import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

import adminRoutes from './routes/admin';
import aiAssistantRoutes from './routes/ai-assistant';
import assignmentsRoutes from './routes/assignments';
import authRoutes from './routes/auth';
import debugRoutes from './routes/debug';
import evaluationsRoutes from './routes/evaluations';
import labSessionsRoutes from './routes/lab-sessions';
import lecturersRoutes from './routes/lecturers';
import notificationsRoutes from './routes/notifications';
import officeHoursRoutes from './routes/office-hours';
import peerReviewsRoutes from './routes/peer-reviews';
import resourcesRoutes from './routes/resources';
import schedulesRoutes from './routes/schedules';
import studyGroupsRoutes from './routes/study-groups';
import threadsRoutes from './routes/threads';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Ensure public/uploads directory exists and serve it
const uploadsDir = path.join(__dirname, '../public/uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

app.use('/api/admin', adminRoutes);
app.use('/api/ai-assistant', aiAssistantRoutes);
app.use('/api/assignments', assignmentsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/debug', debugRoutes);
app.use('/api/evaluations', evaluationsRoutes);
app.use('/api/lab-sessions', labSessionsRoutes);
app.use('/api/lecturers', lecturersRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/office-hours', officeHoursRoutes);
app.use('/api/peer-reviews', peerReviewsRoutes);
app.use('/api/resources', resourcesRoutes);
app.use('/api/schedules', schedulesRoutes);
app.use('/api/study-groups', studyGroupsRoutes);
app.use('/api/threads', threadsRoutes);

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

const server = app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

// Keep process alive if socket pool goes idle
setInterval(() => {}, 1 << 30);
