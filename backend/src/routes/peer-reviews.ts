import express from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import prisma from '../lib/prisma';

const router = express.Router();

// GET /api/peer-reviews — list pending reviews for the authenticated student
router.get('/', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const { dbUser } = req;
  if (dbUser!.role !== 'STUDENT') {
    return res.status(403).json({ error: 'Students only' });
  }

  try {
    const reviews = await prisma.peerReviewAssignment.findMany({
      where: { reviewerId: dbUser!.id },
      include: {
        submission: {
          include: {
            assignment: { select: { title: true, courseId: true, dueDate: true, maxScore: true } },
          },
        },
        review: true,
      },
      orderBy: { createdAt: 'asc' },
    });
    res.json(reviews);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// GET /api/peer-reviews/assignment/:assignmentId — reviews for a specific assignment
router.get('/assignment/:assignmentId', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const { dbUser } = req;
  const assignmentId = req.params.assignmentId as string;

  try {
    const reviews = await prisma.peerReviewAssignment.findMany({
      where: {
        reviewerId: dbUser!.id,
        submission: { assignmentId },
      },
      include: {
        submission: {
          include: {
            assignment: { select: { id: true, title: true, courseId: true, dueDate: true, maxScore: true } },
          },
        },
        review: true,
      },
    });
    res.json(reviews);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// GET /api/peer-reviews/:assignmentId/results — lecturer sees aggregated peer reviews for the assignment
router.get('/:assignmentId/results', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  if (dbUser!.role === 'STUDENT') {
    res.status(403).json({ error: 'Lecturers and admins only' });
    return;
  }
  const assignmentId = req.params.assignmentId as string;

  try {
    const submissions = await prisma.submission.findMany({
      where: { assignmentId },
      include: {
        student: { select: { id: true, name: true, avatar: true } },
        peerReviewAssignments: {
          include: { review: true },
        },
      },
    });

    const results = submissions.map(sub => {
      const completedReviews = sub.peerReviewAssignments.filter(p => p.completed && p.review);
      const allScores: number[] = completedReviews.flatMap(p => {
        const scores = p.review?.rubricScores as Record<string, number> | null;
        return scores ? Object.values(scores) : [];
      });
      const avgScore = allScores.length > 0 
        ? Math.round((allScores.reduce((a, b) => a + b, 0) / allScores.length) * 10) / 10 
        : 0;

      return {
        student: sub.student,
        avgScore,
        count: completedReviews.length,
        outliers: 0,
        autoExcluded: false,
        reviews: completedReviews.map(c => c.review),
      };
    });

    res.json(results);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// GET /api/peer-reviews/results/:submissionId — lecturer sees aggregated peer reviews for a single submission
router.get('/results/:submissionId', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  if (dbUser!.role === 'STUDENT') {
    res.status(403).json({ error: 'Lecturers and admins only' });
    return;
  }
  const submissionId = req.params.submissionId as string;

  try {
    const praList = await prisma.peerReviewAssignment.findMany({
      where: { submissionId },
      include: { review: true },
    });
    res.json(praList);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// GET /api/peer-reviews/:id — polymorphic: returns assignment's peer reviews OR single review task
router.get('/:id', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  const id = req.params.id as string;

  try {
    // 1. Check if ID matches an assignment with peer review tasks for this student
    const assignmentReviews = await prisma.peerReviewAssignment.findMany({
