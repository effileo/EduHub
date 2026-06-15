import express from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import prisma from '../lib/prisma';
import crypto from 'crypto';

const router = express.Router();

router.get('/', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const { dbUser } = req;
  try {
    let courses;
    const lecturerEnrollments = await prisma.enrollment.findMany({
      where: { role: 'LECTURER' },
      include: { user: { select: { name: true } } }
    });
    const instructorMap = new Map(lecturerEnrollments.map(le => [le.courseId, le.user.name]));

    if (dbUser && dbUser.role === 'STUDENT') {
      const enrollments = await prisma.enrollment.findMany({
        where: { userId: dbUser.id },
        include: { course: true }
      });
      courses = enrollments.map(e => ({
        id: e.courseId,
        courseId: e.courseId,
        code: e.courseId,
        title: e.course.name,
        name: e.course.name,
        instructor: instructorMap.get(e.courseId) || 'Department Faculty',
        status: 'Open',
        dueDate: 'Nov 15, 2026'
      }));
    } else {
      const allCourses = await prisma.course.findMany();
      courses = allCourses.map(c => ({
        id: c.id,
        courseId: c.id,
        code: c.id,
        title: c.name,
        name: c.name,
        instructor: instructorMap.get(c.id) || 'Department Faculty',
        status: 'Open',
        dueDate: 'Nov 15, 2026'
      }));
    }
    res.json(courses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

router.post('/', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const { courseId, contentScore, deliveryScore, paceScore, materialsScore, supportScore, feedback } = req.body;
  
  try {
    // Generate an anonymous token based on time + random
    const submissionToken = crypto.randomBytes(16).toString('hex');
    
    // Simple mock sentiment analysis for prototype based on scores
    const avgScore = (contentScore + deliveryScore + paceScore + materialsScore + supportScore) / 5;
    let sentiment = 'Neutral';
    if (avgScore >= 4) sentiment = 'Positive';
    else if (avgScore <= 2.5) sentiment = 'Negative';

    const evaluation = await prisma.evaluation.create({
      data: {
        courseId,
        submissionToken,
        contentScore,
        deliveryScore,
        paceScore,
        materialsScore,
        supportScore,
        feedback: feedback || null,
        sentiment,
      }
    });

