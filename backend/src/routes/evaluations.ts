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

    res.json({ success: true, evaluationId: evaluation.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

router.get('/:courseId/results', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const courseId = req.params.courseId as string;
  const { dbUser } = req;

  if (dbUser!.role !== 'LECTURER' && dbUser!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  try {
    const evaluations = await prisma.evaluation.findMany({
      where: { courseId },
    });

    const count = evaluations.length;
    // Set threshold to 1 for demo purposes, normally 5
    if (count < 1) {
      return res.json({ protected: true, count });
    }

    let sumContent = 0, sumDelivery = 0, sumPace = 0, sumMaterials = 0, sumSupport = 0;
    const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let pos = 0, neu = 0, neg = 0;
    const feedbacks: string[] = [];

    evaluations.forEach(e => {
      sumContent += e.contentScore;
      sumDelivery += e.deliveryScore;
      sumPace += e.paceScore;
      sumMaterials += e.materialsScore;
      sumSupport += e.supportScore;

      const avg = Math.round((e.contentScore + e.deliveryScore + e.paceScore + e.materialsScore + e.supportScore) / 5);
      distribution[avg] = (distribution[avg] || 0) + 1;

      if (e.sentiment === 'Positive') pos++;
      else if (e.sentiment === 'Negative') neg++;
      else neu++;

      if (e.feedback && e.feedback.trim() !== '') {
        feedbacks.push(e.feedback);
      }
    });

    const overallAverage = ((sumContent + sumDelivery + sumPace + sumMaterials + sumSupport) / (5 * count)).toFixed(1);

    res.json({
      protected: false,
      count,
      overallAverage,
      averages: {
        Content: sumContent / count,
        Delivery: sumDelivery / count,
        Pace: sumPace / count,
        Materials: sumMaterials / count,
        Support: sumSupport / count
      },
      distribution,
      sentiment: {
        Positive: Math.round((pos / count) * 100),
        Neutral: Math.round((neu / count) * 100),
        Negative: Math.round((neg / count) * 100),
      },
      feedback: feedbacks
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

export default router;
