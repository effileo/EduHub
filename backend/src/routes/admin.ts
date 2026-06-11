import express from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import prisma from '../lib/prisma';

const router = express.Router();

// Middleware: admin only
function adminOnly(req: AuthenticatedRequest, res: express.Response, next: express.NextFunction): void {
  if (req.dbUser?.role !== 'ADMIN') {
    res.status(403).json({ error: 'Admin access required' });
    return;
  }
  next();
}

// ─── OVERVIEW / STATS ─────────────────────────────────────────────────────────

// GET /api/admin/stats — dashboard overview metrics
router.get('/stats', requireAuth, adminOnly, async (req: AuthenticatedRequest, res: express.Response) => {
  try {
    const [
      totalUsers,
      totalStudents,
      totalLecturers,
      totalCourses,
      totalEnrollments,
      totalAssignments,
      totalSubmissions,
      recentUsers,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.user.count({ where: { role: 'LECTURER' } }),
      prisma.course.count(),
      prisma.enrollment.count(),
      prisma.assignment.count(),
      prisma.submission.count(),
      prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { id: true, name: true, email: true, role: true, createdAt: true },
      }),
    ]);

    res.json({
      totalUsers,
      totalStudents,
      totalLecturers,
      totalCourses,
      totalEnrollments,
      totalAssignments,
      totalSubmissions,
      recentUsers,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// GET /api/admin/metrics — metrics formatted specifically for overview dashboard
router.get('/metrics', requireAuth, adminOnly, async (req: AuthenticatedRequest, res: express.Response) => {
  try {
    const userRoleCounts = await prisma.user.groupBy({
      by: ['role'],
      _count: { id: true },
    });

    const counts = { STUDENT: 0, LECTURER: 0, ADMIN: 0 };
    for (const item of userRoleCounts) {
      if (item.role in counts) {
        (counts as any)[item.role] = item._count.id;
      }
    }

    // Real campus-wide attendance rate
    const totalSessions = await prisma.labSession.count();
    const totalAttendances = await prisma.attendance.count({
      where: { status: { in: ['PRESENT', 'LATE'] } }
    });

    const sessionsWithCourses = await prisma.labSession.findMany({
      select: { id: true, courseId: true }
    });

    let totalPossibleAttendances = 0;
    if (sessionsWithCourses.length > 0) {
      const courseIds = [...new Set(sessionsWithCourses.map(s => s.courseId))];
      const courseEnrollmentCounts = await prisma.enrollment.groupBy({
        by: ['courseId'],
        where: { courseId: { in: courseIds } },
        _count: { id: true }
      });
      const enrollmentMap = new Map(courseEnrollmentCounts.map(c => [c.courseId, c._count.id]));
      for (const s of sessionsWithCourses) {
        totalPossibleAttendances += (enrollmentMap.get(s.courseId) || 0);
      }
    }

    const attendanceRate = totalPossibleAttendances > 0 
      ? Math.round((totalAttendances / totalPossibleAttendances) * 1000) / 10
      : (totalSessions > 0 ? 100 : 0);

    // Real mean evaluation score
    const evaluations = await prisma.evaluation.findMany({
      select: {
        contentScore: true,
        deliveryScore: true,
        paceScore: true,
        materialsScore: true,
        supportScore: true,
      }
    });

    let evaluationScore = 0;
    if (evaluations.length > 0) {
      const totalScoreSum = evaluations.reduce((acc, curr) => {
        return acc + (curr.contentScore + curr.deliveryScore + curr.paceScore + curr.materialsScore + curr.supportScore) / 5;
      }, 0);
      evaluationScore = Math.round((totalScoreSum / evaluations.length) * 10) / 10;
    }

    // Real top courses by enrollment
    const enrollmentsByCourse = await prisma.enrollment.groupBy({
      by: ['courseId'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 4,
    });

    const coursesInfo = await prisma.course.findMany({
      where: { id: { in: enrollmentsByCourse.map(e => e.courseId) } },
      select: { id: true, name: true }
    });
    const courseNameMap = new Map(coursesInfo.map(c => [c.id, c.name]));

    const topCourses = enrollmentsByCourse.map(c => ({
      courseId: c.courseId,
      courseName: courseNameMap.get(c.courseId) || c.courseId,
      _count: c._count.id
    }));

    // Real weekly active users per day (past 7 days)
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const activeMap: Record<string, { students: Set<string>, lecturers: Set<string> }> = {};
    for (let i = 0; i < 7; i++) {
      activeMap[dayNames[i]] = { students: new Set(), lecturers: new Set() };
    }

    const pastWeekDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentAttendances = await prisma.attendance.findMany({
      where: { createdAt: { gte: pastWeekDate } },
      select: { studentId: true, createdAt: true }
    });
    recentAttendances.forEach(a => {
      const day = dayNames[new Date(a.createdAt).getDay()];
      activeMap[day]?.students.add(a.studentId);
    });

    const recentSessions = await prisma.labSession.findMany({
      where: { createdAt: { gte: pastWeekDate } },
      select: { lecturerId: true, createdAt: true }
    });
    recentSessions.forEach(s => {
      const day = dayNames[new Date(s.createdAt).getDay()];
      activeMap[day]?.lecturers.add(s.lecturerId);
    });

    const recentAudits = await prisma.auditLog.findMany({
      where: { createdAt: { gte: pastWeekDate } },
      include: { actor: { select: { id: true, role: true } } }
    });
    recentAudits.forEach(a => {
      const day = dayNames[new Date(a.createdAt).getDay()];
      if (a.actor?.role === 'STUDENT') activeMap[day]?.students.add(a.actor.id);
      if (a.actor?.role === 'LECTURER') activeMap[day]?.lecturers.add(a.actor.id);
    });

    const orderedDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weeklyActiveUsers = orderedDays.map(day => ({
      day,
      students: activeMap[day].students.size,
      lecturers: activeMap[day].lecturers.size,
    }));

    res.json({
      counts,
      attendanceRate: Math.min(100, Math.max(0, attendanceRate)),
      evaluationScore,
      topCourses,
      weeklyActiveUsers,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// ─── USERS ────────────────────────────────────────────────────────────────────

// GET /api/admin/users — list all users with pagination & search
router.get('/users', requireAuth, adminOnly, async (req: AuthenticatedRequest, res: express.Response) => {
  const searchTerm = (req.query.search || req.query.query) as string | undefined;
  const role = req.query.role as string | undefined;
  const pageNum = parseInt((req.query.page as string) || '1');
  const limitNum = parseInt((req.query.limit as string) || '20');
  const offsetNum = req.query.offset ? parseInt(req.query.offset as string) : (pageNum - 1) * limitNum;

  try {
    const where: any = {};
    if (role && role !== 'ALL') where.role = role as any;
    if (searchTerm) {
      where.OR = [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { email: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limitNum,
        skip: offsetNum,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          gpa: true,
          avatar: true,
          createdAt: true,
          _count: { select: { enrollments: true, submissions: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    const pages = Math.max(1, Math.ceil(total / limitNum));

    res.json({ users, total, pages, page: pageNum });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// GET /api/admin/users/:id — single user detail
router.get('/users/:id', requireAuth, adminOnly, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const id = req.params.id as string;
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        enrollments: { include: { course: true } },
        _count: { select: { submissions: true, threads: true, replies: true } },
      },
    });
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// PATCH /api/admin/users — update user role/name by userId in body
router.patch('/users', requireAuth, adminOnly, async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { userId, name, role, gpa } = req.body;
  if (!userId) {
    res.status(400).json({ error: 'userId is required' });
    return;
  }

  try {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(name && { name }),
        ...(role && { role }),
        ...(gpa != null && { gpa: parseFloat(gpa) }),
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: req.dbUser!.id,
        action: 'UPDATE_USER',
        targetModel: 'User',
        targetId: userId,
        payload: { name, role, gpa },
      },
    });

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// PATCH /api/admin/users/:id — update user role, name, etc.
router.patch('/users/:id', requireAuth, adminOnly, async (req: AuthenticatedRequest, res: express.Response) => {
  const id = req.params.id as string;
  const { name, role, gpa } = req.body;

  try {
    const user = await prisma.user.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(role && { role }),
        ...(gpa != null && { gpa: parseFloat(gpa) }),
      },
