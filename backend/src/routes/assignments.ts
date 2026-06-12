import express from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import prisma from '../lib/prisma';

const router = express.Router();

// GET /api/assignments — list assignments for enrolled courses (student) or created (lecturer)
router.get('/', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const { dbUser } = req;
  try {
    if (dbUser!.role === 'STUDENT') {
      // Get enrolled course IDs
      const enrollments = await prisma.enrollment.findMany({
        where: { userId: dbUser!.id },
        select: { courseId: true },
      });
      const courseIds = enrollments.map(e => e.courseId);

      const assignments = await prisma.assignment.findMany({
        where: { courseId: { in: courseIds } },
        orderBy: { dueDate: 'asc' },
        include: {
          submissions: {
            where: { studentId: dbUser!.id },
            include: {
              peerReviewAssignments: {
                where: { reviewerId: dbUser!.id },
              },
            },
          },
        },
      });
      return res.json(assignments);
    }

    if (dbUser!.role === 'LECTURER') {
      const assignments = await prisma.assignment.findMany({
        where: { lecturerId: dbUser!.id },
        orderBy: { dueDate: 'asc' },
        include: {
          _count: { select: { submissions: true } },
          submissions: {
            select: { id: true, studentId: true, score: true, feedback: true },
          },
        },
      });
      return res.json(assignments);
    }

    // Admin — all
    const assignments = await prisma.assignment.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { submissions: true } } },
    });
    res.json(assignments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// GET /api/assignments/:id — single assignment detail
router.get('/:id', requireAuth, async (req: AuthenticatedRequest, res: express.Response) => {
  const { dbUser } = req;
  const id = req.params.id as string;
  try {
    const assignment = await prisma.assignment.findUnique({
      where: { id },
      include: {
        submissions: dbUser!.role === 'STUDENT'
          ? { where: { studentId: dbUser!.id } }
          : { include: { student: { select: { id: true, name: true, avatar: true, email: true } } } },
      },
    });
    if (!assignment) return res.status(404).json({ error: 'Not found' });

    if (dbUser!.role === 'STUDENT') {
      return res.json(assignment);
    }

    const enrollments = await prisma.enrollment.findMany({
      where: { courseId: assignment.courseId, role: 'STUDENT' },
      include: { user: { select: { id: true, name: true, email: true, avatar: true } } },
    });
    const allStudents = enrollments.map(e => e.user);

    res.json({
      ...assignment,
      assignment,
      allStudents,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// POST /api/assignments — create (lecturer only)
router.post('/', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  if (dbUser!.role !== 'LECTURER') {
    res.status(403).json({ error: 'Only lecturers can create assignments' });
    return;
  }

  const { courseId, title, description, dueDate, maxScore, weight, isPeerReviewed, reviewsRequired } = req.body;

  if (!courseId || !title || !dueDate || maxScore == null) {
    res.status(400).json({ error: 'Missing required fields' });
    return;
  }

  try {
    const assignment = await prisma.assignment.create({
      data: {
        courseId,
        lecturerId: dbUser!.id,
        title,
        description,
        dueDate: new Date(dueDate),
        maxScore: parseFloat(maxScore),
        weight: parseFloat(weight ?? 1),
        isPeerReviewed: Boolean(isPeerReviewed),
        reviewsRequired: parseInt(reviewsRequired ?? 2),
      },
    });

    // Notify all enrolled students
    try {
      const enrolledStudents = await prisma.enrollment.findMany({
        where: { courseId, role: 'STUDENT' },
        select: { userId: true },
      });
      if (enrolledStudents.length > 0) {
        await prisma.notification.createMany({
          data: enrolledStudents.map(s => ({
            userId: s.userId,
            type: 'ASSIGNMENT_DUE',
            title: `New Assignment: ${title}`,
            body: `A new assignment was posted for ${courseId}. Due on ${new Date(dueDate).toLocaleDateString()}.`,
            link: '/student/assignments',
          })),
        });
      }
    } catch (notifErr) {
      console.warn('Failed to send assignment notifications:', notifErr);
    }

    res.status(201).json(assignment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// PATCH /api/assignments/:id — update assignment or grade submission (lecturer only)
router.patch('/:id', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  if (dbUser!.role !== 'LECTURER') {
    res.status(403).json({ error: 'Unauthorized' });
    return;
  }
  const id = req.params.id as string;
  const { submissionId, score, feedback, title, description, dueDate, maxScore, weight } = req.body;

  try {
    if (submissionId) {
      const submission = await prisma.submission.update({
        where: { id: submissionId },
        data: {
          ...(score != null && score !== '' && { score: parseFloat(score) }),
          ...(feedback !== undefined && { feedback }),
          gradedAt: new Date(),
          gradedBy: dbUser!.id,
        },
        include: { assignment: true },
      });

      // Notify the student about their grade
      try {
        await prisma.notification.create({
          data: {
            userId: submission.studentId,
            type: 'GRADE_POSTED',
            title: `Grade Posted: ${submission.assignment.title}`,
            body: `Your assignment score: ${submission.score != null ? `${submission.score}/${submission.assignment.maxScore}` : 'Reviewed'}${feedback ? ` • Feedback: "${feedback.slice(0, 50)}"` : ''}`,
            link: '/student/grades',
          },
        });
      } catch (notifErr) {
        console.warn('Failed to send grade notification:', notifErr);
      }

      res.json(submission);
      return;
    }

    const assignment = await prisma.assignment.update({
      where: { id, lecturerId: dbUser!.id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(dueDate && { dueDate: new Date(dueDate) }),
        ...(maxScore != null && { maxScore: parseFloat(maxScore) }),
        ...(weight != null && { weight: parseFloat(weight) }),
      },
    });
    res.json(assignment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// DELETE /api/assignments/:id
router.delete('/:id', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  if (dbUser!.role !== 'LECTURER' && dbUser!.role !== 'ADMIN') {
    res.status(403).json({ error: 'Unauthorized' });
    return;
  }
  const id = req.params.id as string;
  try {
    await prisma.assignment.delete({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// POST /api/assignments/:id/submit — student submits
router.post('/:id/submit', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  if (dbUser!.role !== 'STUDENT') {
    res.status(403).json({ error: 'Only students can submit assignments' });
    return;
  }

  const assignmentId = req.params.id as string;
  const { fileUrl } = req.body;

  try {
    const assignment = await prisma.assignment.findUnique({ where: { id: assignmentId } });
    if (!assignment) {
      res.status(404).json({ error: 'Assignment not found' });
      return;
    }
    if (new Date() > assignment.dueDate) {
      res.status(400).json({ error: 'Submission deadline has passed' });
      return;
    }

    const submission = await prisma.submission.upsert({
      where: { assignmentId_studentId: { assignmentId, studentId: dbUser!.id } },
      create: { assignmentId, studentId: dbUser!.id, fileUrl },
      update: { fileUrl },
    });

    // If peer-reviewed, auto-assign reviewers
    if (assignment.isPeerReviewed) {
      const eligiblePeers = await prisma.enrollment.findMany({
        where: {
          courseId: assignment.courseId,
          userId: { not: dbUser!.id },
          user: { role: 'STUDENT' },
        },
        select: { userId: true },
        take: assignment.reviewsRequired,
      });

      for (const peer of eligiblePeers) {
        await prisma.peerReviewAssignment.upsert({
          where: { submissionId_reviewerId: { submissionId: submission.id, reviewerId: peer.userId } },
          create: { submissionId: submission.id, reviewerId: peer.userId },
          update: {},
        });
      }
    }

    // Notify the lecturer about the new submission
    try {
      if (assignment.lecturerId) {
        await prisma.notification.create({
          data: {
            userId: assignment.lecturerId,
            type: 'QUEUE_UPDATE',
            title: `New Submission: ${assignment.title}`,
            body: `${dbUser!.name} submitted work for ${assignment.title}.`,
            link: `/lecturer/grades/${assignment.id}`,
          },
        });
      }
    } catch (notifErr) {
      console.warn('Failed to send submission notification:', notifErr);
    }

    res.json(submission);
  } catch (error: any) {
    if (error.code === 'P2002') {
      res.status(400).json({ error: 'You have already submitted this assignment' });
      return;
    }
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// PATCH /api/assignments/:id/submissions/:submissionId/grade — lecturer grades
router.patch('/:id/submissions/:submissionId/grade', requireAuth, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { dbUser } = req;
  if (dbUser!.role !== 'LECTURER') {
    res.status(403).json({ error: 'Only lecturers can grade' });
    return;
  }

  const submissionId = req.params.submissionId as string;
  const { score, feedback } = req.body;

  if (score == null) {
    res.status(400).json({ error: 'Score is required' });
    return;
  }

  try {
    const submission = await prisma.submission.update({
      where: { id: submissionId },
      data: {
        score: parseFloat(score),
        feedback,
        gradedAt: new Date(),
        gradedBy: dbUser!.id,
      },
      include: { assignment: true },
    });

    // Notify the student about their grade
    try {
      await prisma.notification.create({
        data: {
          userId: submission.studentId,
          type: 'GRADE_POSTED',
          title: `Grade Posted: ${submission.assignment.title}`,
          body: `Your assignment score: ${submission.score != null ? `${submission.score}/${submission.assignment.maxScore}` : 'Reviewed'}${feedback ? ` • Feedback: "${feedback.slice(0, 50)}"` : ''}`,
          link: '/student/grades',
        },
      });
    } catch (notifErr) {
      console.warn('Failed to send grade notification:', notifErr);
    }

    res.json(submission);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

export default router;
