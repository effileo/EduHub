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
      where: {
        reviewerId: dbUser!.id,
        submission: { assignmentId: id },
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

    if (assignmentReviews.length > 0) {
      res.json(assignmentReviews);
      return;
    }

    // 2. Check if ID is a PeerReviewAssignment primary key
    const reviewAssignment = await prisma.peerReviewAssignment.findUnique({
      where: { id },
      include: {
        submission: {
          include: {
            assignment: true,
            student: { select: { name: true } },
          },
        },
        review: true,
      },
    });

    if (reviewAssignment) {
      if (dbUser!.role === 'STUDENT' && reviewAssignment.reviewerId !== dbUser!.id) {
        res.status(403).json({ error: 'Forbidden' });
        return;
      }
      res.json([reviewAssignment]);
      return;
    }

    res.json([]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// Shared handler for submitting a peer review
async function handleReviewSubmit(req: AuthenticatedRequest, res: express.Response): Promise<void> {
  const { dbUser } = req;
  if (dbUser!.role !== 'STUDENT') {
    res.status(403).json({ error: 'Students only' });
    return;
  }

  const reviewAssignmentId = (req.body.peerReviewAssignmentId || req.params.reviewAssignmentId || req.params.id) as string;
  const { rubricScores, feedback } = req.body;

  if (!rubricScores || !feedback) {
    res.status(400).json({ error: 'rubricScores and feedback are required' });
    return;
  }

  try {
    const pra = await prisma.peerReviewAssignment.findUnique({
      where: { id: reviewAssignmentId, reviewerId: dbUser!.id },
    });

    if (!pra) {
      res.status(404).json({ error: 'Review assignment not found or not assigned to you' });
      return;
    }

    if (pra.completed) {
      res.status(400).json({ error: 'Review already submitted' });
      return;
    }

    const review = await prisma.peerReview.create({
      data: {
        assignmentId: reviewAssignmentId,
        rubricScores,
        feedback,
      },
    });

    await prisma.peerReviewAssignment.update({
      where: { id: reviewAssignmentId },
      data: { completed: true },
    });

    // Check if all required reviews for this submission are done; if so, aggregate score
    const submission = await prisma.submission.findUnique({
      where: { id: pra.submissionId },
      include: {
        assignment: true,
        peerReviewAssignments: { include: { review: true } },
      },
    });

    if (submission) {
      const completedReviews = submission.peerReviewAssignments.filter(p => p.completed && p.review);
      if (completedReviews.length >= submission.assignment.reviewsRequired) {
        const allScores: number[] = completedReviews.flatMap(p => {
          const scores = p.review?.rubricScores as Record<string, number> | null;
          return scores ? Object.values(scores) : [];
        });
        if (allScores.length > 0) {
          const avg = allScores.reduce((a, b) => a + b, 0) / allScores.length;
          const normalised = (avg / 5) * submission.assignment.maxScore;
          await prisma.submission.update({
            where: { id: pra.submissionId },
            data: { score: Math.round(normalised * 10) / 10 },
          });
        }
      }
    }

    res.json(review);
  } catch (error: any) {
    if (error.code === 'P2002') {
      res.status(400).json({ error: 'You have already submitted this review' });
      return;
    }
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
}

router.post('/:reviewAssignmentId/submit', requireAuth, handleReviewSubmit);
router.post('/:id', requireAuth, handleReviewSubmit);

export default router;
