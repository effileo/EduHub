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
