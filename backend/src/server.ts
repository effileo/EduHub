import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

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

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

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

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
