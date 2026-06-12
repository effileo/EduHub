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
