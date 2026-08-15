import React, { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getUserOrRedirect } from "@/lib/auth";
import {
  TrendingUp,
  CalendarCheck,
  ClipboardList,
  Users,
  Clock,
  ArrowRight,
  AlertTriangle,
  FileText,
  Star,
  CheckCircle,
  MessageSquare
} from "lucide-react";
import TodayStrip from "@/components/dashboard/TodayStrip";
import Card from "@/components/ui/Card";
import StatTile from "@/components/ui/StatTile";
import ProgressBar from "@/components/ui/ProgressBar";
import StatusBadge from "@/components/ui/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

async function StudentHomeContent() {
  const { dbUser } = await getUserOrRedirect();

  if (dbUser.role === "LECTURER") {
    redirect("/lecturer");
  } else if (dbUser.role === "ADMIN") {
    redirect("/overview");
  }

  // --- DATA FETCHING (PRESERVED EXACTLY) ---
  const enrollments = await prisma.enrollment.findMany({
    where: { userId: dbUser.id },
    include: { course: true },
  });

  const courseIds = enrollments.map((e) => e.courseId);

  // Active Lab Sessions & All Records
  const allSessions = await prisma.labSession.findMany({
    where: { courseId: { in: courseIds } },
  });

  const activeLabSession = await prisma.labSession.findFirst({
    where: {
      courseId: { in: courseIds },
      active: true,
      expiresAt: { gt: new Date() },
    },
  });

  const myAttendances = await prisma.attendance.findMany({
    where: {
      studentId: dbUser.id,
      labSessionId: { in: allSessions.map((s) => s.id) },
    },
    include: {
      student: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  const overallAttendance =
    allSessions.length > 0
      ? Math.round((myAttendances.length / allSessions.length) * 100)
      : 100;

  // Real GPA calculation
  const gradedSubmissions = await prisma.submission.findMany({
    where: {
      studentId: dbUser.id,
      score: { not: null },
    },
    include: { assignment: true },
    orderBy: { gradedAt: "desc" },
  });

  let calculatedGpa = dbUser.gpa;
  if (gradedSubmissions.length > 0) {
    let totalWeightedScore = 0;
    let totalWeight = 0;
    for (const sub of gradedSubmissions) {
      if (sub.score != null && sub.assignment.maxScore > 0) {
        const weight = sub.assignment.weight || 1;
        const gradePoint = (sub.score / sub.assignment.maxScore) * 4.0;
        totalWeightedScore += gradePoint * weight;
        totalWeight += weight;
      }
    }
    if (totalWeight > 0) {
      calculatedGpa = Math.round((totalWeightedScore / totalWeight) * 100) / 100;
    }
  }

  // Pending & Upcoming Deadlines
  const upcomingAssignments = await prisma.assignment.findMany({
    where: {
      courseId: { in: courseIds },
      dueDate: { gt: new Date() },
    },
    include: {
      course: true,
      submissions: { where: { studentId: dbUser.id } },
    },
    orderBy: { dueDate: "asc" },
    take: 6,
  });

  const pendingAssignments = upcomingAssignments.filter(
    (a) => !a.submissions.length || a.submissions[0].score == null
  );

  // Schedules for Today Strip
  const todayDayOfWeek = (new Date().getDay() + 6) % 7; // Mon = 0
  const schedules = await prisma.courseSchedule.findMany({
    where: { courseId: { in: courseIds } },
    orderBy: { startTime: "asc" },
  });

  const todayClasses = schedules.filter((s) => s.dayOfWeek === todayDayOfWeek);
  const nextClass = todayClasses[0]
    ? {
        course: `${todayClasses[0].courseId}: ${enrollments.find((e) => e.courseId === todayClasses[0].courseId)?.course?.name || "Lecture"}`,
        room: todayClasses[0].room || "Academic Hall",
        startTime: todayClasses[0].startTime,
        endTime: todayClasses[0].endTime,
      }
    : null;

  // Study Groups
  const studyGroups = await prisma.studyGroup.findMany({
    where: { members: { some: { userId: dbUser.id } } },
    include: { _count: { select: { members: true } } },
    take: 4,
  });

  // Office Hour Queue
  const queueEntry = await prisma.officeHourQueue.findFirst({
    where: { studentId: dbUser.id, status: "WAITING" },
    include: { lecturer: true },
    orderBy: { createdAt: "asc" },
  });

  // Per-course Attendance Gauges
  const courseGauges = enrollments.map((e) => {
    const courseSessions = allSessions.filter((s) => s.courseId === e.courseId);
    const courseAttendances = myAttendances.filter((a) =>
      courseSessions.some((cs) => cs.id === a.labSessionId)
    );
    const rate =
      courseSessions.length > 0
        ? Math.round((courseAttendances.length / courseSessions.length) * 100)
        : 100;
    return {
      id: e.courseId,
      name: e.course?.name || e.courseId,
      code: e.courseId,
      total: courseSessions.length,
      attended: courseAttendances.length,
      pct: rate,
      isRisk: rate < 75,
    };
  });

  // Sort at-risk courses first
  courseGauges.sort((a, b) => (b.isRisk ? 1 : 0) - (a.isRisk ? 1 : 0));
  const atRiskCourses = courseGauges.filter((c) => c.isRisk);

  // Merged Upcoming Items
  const upcomingItems: {
    id: string;
    type: "assignment" | "office-hour" | "class";
    title: string;
    subtext: string;
    dateLabel: string;
    isUrgent: boolean;
  }[] = [];

  if (queueEntry) {
    upcomingItems.push({
      id: queueEntry.id,
      type: "office-hour",
      title: `Office Hours: ${queueEntry.lecturer.name}`,
      subtext: `Position #${queueEntry.position} in waiting line`,
      dateLabel: "Today",
      isUrgent: true,
    });
  }

  pendingAssignments.slice(0, 4).forEach((a) => {
    const diffHours = (new Date(a.dueDate).getTime() - Date.now()) / (1000 * 60 * 60);
    const isDueSoon = diffHours <= 36 && diffHours > 0;
    const formattedDate = new Date(a.dueDate).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

    upcomingItems.push({
      id: a.id,
      type: "assignment",
      title: a.title,
      subtext: a.course?.name || a.courseId,
      dateLabel: isDueSoon ? "Due soon" : `Due ${formattedDate}`,
      isUrgent: isDueSoon,
    });
  });

  // Context sentence generated from real data
  const classCountText =
    todayClasses.length === 0
      ? "No classes scheduled today"
      : `${todayClasses.length} ${todayClasses.length === 1 ? "class" : "classes"} today`;

  const assignmentCountText =
    pendingAssignments.length === 0
      ? "no pending assignments"
      : `${pendingAssignments.length} ${pendingAssignments.length === 1 ? "assignment" : "assignments"} due`;

  const contextLine = `${classCountText}, ${assignmentCountText}.`;

  const firstName = dbUser.name.split(" ")[0];
  const formattedToday = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-6">
      {/* Compact Greeting Row (No oversized gradient banner) */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 pb-2 border-b border-[#E7E5E4]">
        <div>
          <h1 className="text-[28px] font-semibold text-[#1C1917] tracking-normal leading-tight">
            Good morning, {firstName}
          </h1>
          <p className="text-[13px] text-[#57534E] mt-0.5">
            {contextLine}
          </p>
        </div>
        <span className="text-[12px] font-medium text-[#78716C] tabular-nums">
          {formattedToday}
        </span>
      </div>

      {/* Row 1: "Today" Strip (Full width 12 cols) */}
      <TodayStrip
        nextClass={nextClass}
        activeSession={
          activeLabSession
            ? {
                id: activeLabSession.id,
                courseId: activeLabSession.courseId,
                code: activeLabSession.code,
              }
            : null
        }
      />

      {/* Actionable Context Alert (only shown when actionable, e.g. attendance below threshold) */}
      {atRiskCourses.length > 0 && (
        <div className="p-3.5 bg-[#FFFBEB] border border-[#FDE68A] rounded-[8px] flex items-start gap-3">
          <AlertTriangle size={16} className="text-[#B45309] shrink-0 mt-0.5" strokeWidth={1.5} />
          <div className="text-[13px] text-[#B45309]">
            <span className="font-semibold">Attendance alert: </span>
            {atRiskCourses.map((c) => (
              <span key={c.id}>
                {c.code} is at {c.pct}%. Attend the next 2 sessions to recover standing.{" "}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Row 2: Four compact KPI tiles (3 cols each) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile
          label="Cumulative GPA"
          value={calculatedGpa != null ? calculatedGpa.toFixed(2) : null}
          emptyText="Awaiting grades"
          delta={
            gradedSubmissions.length > 0
              ? `${gradedSubmissions.length} graded task(s)`
              : undefined
          }
          icon={TrendingUp}
        />

        <StatTile
          label="Overall Attendance"
          value={`${overallAttendance}%`}
          progress={overallAttendance}
          progressVariant={overallAttendance >= 75 ? "brand" : "warning"}
          icon={CalendarCheck}
        />

        <StatTile
          label="Pending Assignments"
          value={pendingAssignments.length}
          emptyText="All completed"
          delta={
            pendingAssignments.length === 0
              ? "All caught up"
              : `${pendingAssignments.length} due soon`
          }
          deltaType={pendingAssignments.length > 0 ? "neutral" : "positive"}
          icon={ClipboardList}
        />

        <StatTile
          label="Active Study Pods"
          value={studyGroups.length}
          emptyText="No groups joined"
          delta={
            studyGroups.length > 0
              ? `${studyGroups.length} connected`
              : undefined
          }
          icon={Users}
        />
      </div>

      {/* Row 3: Left 8 cols (Attendance by Course) | Right 4 cols (Upcoming) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Attendance by Course (8 cols) */}
        <Card className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
            <div>
              <h2 className="text-[15px] font-semibold text-[#1C1917]">
                Attendance by Course
              </h2>
              <p className="text-[12px] text-[#78716C]">
                Monitored against the 75% institutional requirement
              </p>
            </div>
            <Link
              href="/student/attendance"
              className="text-[12px] font-medium text-[#0F766E] hover:underline"
            >
              View history →
            </Link>
          </div>

          {courseGauges.length === 0 ? (
            <EmptyState
              title="No courses enrolled"
              description="Enroll in courses to track attendance sessions."
            />
          ) : (
            <div className="space-y-3.5">
              {courseGauges.map((course) => (
                <div
                  key={course.id}
                  className={cn(
                    "p-3 rounded-[8px] border transition-colors",
                    course.isRisk
                      ? "bg-[#FEF2F2]/40 border-[#FECACA]"
                      : "bg-[#FAFAF9] border-[#E7E5E4]"
                  )}
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-semibold text-[#1C1917] truncate">
                          {course.code}
                        </span>
                        <span className="text-[12px] text-[#57534E] truncate hidden sm:inline">
                          {course.name}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="text-[13px] font-semibold text-[#1C1917] tabular-nums">
                        {course.pct}%
                      </span>
                      <StatusBadge
                        variant={course.isRisk ? "danger" : "brand"}
                        size="sm"
                      >
                        {course.isRisk ? "At risk" : "On track"}
                      </StatusBadge>
                    </div>
                  </div>

                  <ProgressBar
                    value={course.pct}
                    variant={course.isRisk ? "danger" : "brand"}
                    size="sm"
                  />

                  {course.isRisk && (
                    <p className="text-[11px] font-medium text-[#B91C1C] mt-2">
                      Attend the next 2 sessions to recover standing above 75%.
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Right: Upcoming (4 cols) */}
        <Card className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
            <div>
              <h2 className="text-[15px] font-semibold text-[#1C1917]">
                Upcoming
              </h2>
              <p className="text-[12px] text-[#78716C]">
                Deadlines and milestones
              </p>
            </div>
            <Link
              href="/student/assignments"
              className="text-[12px] font-medium text-[#0F766E] hover:underline"
            >
              All →
            </Link>
          </div>

          {upcomingItems.length === 0 ? (
            <EmptyState
              title="Nothing due soon"
              description="No immediate assignments or office hour sessions."
              className="p-6"
            />
          ) : (
            <ul className="space-y-2.5">
              {upcomingItems.map((item) => (
                <li
                  key={item.id}
                  className={cn(
                    "p-3 rounded-[8px] border transition-colors flex items-start gap-2.5",
                    item.isUrgent
                      ? "bg-[#FFFBEB] border-[#FDE68A]"
                      : "bg-[#FAFAF9] border-[#E7E5E4]"
                  )}
                >
                  <div className="pt-0.5 shrink-0 text-[#78716C]">
                    {item.type === "office-hour" ? (
                      <Clock size={15} strokeWidth={1.5} className="text-[#0F766E]" />
                    ) : (
                      <FileText size={15} strokeWidth={1.5} className="text-[#57534E]" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-[#1C1917] truncate leading-tight">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-[#78716C] mt-0.5 truncate">
                      {item.subtext}
                    </p>
                  </div>

                  <span
                    className={cn(
                      "text-[11px] font-medium shrink-0 tabular-nums px-2 py-0.5 rounded-full border",
                      item.isUrgent
                        ? "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]"
                        : "bg-white text-[#57534E] border-[#E7E5E4]"
                    )}
                  >
                    {item.dateLabel}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Row 4: Recent Activity Feed (8 cols) & Study Groups (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pb-6">
        {/* Recent Activity */}
        <Card className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
            <div>
              <h2 className="text-[15px] font-semibold text-[#1C1917]">
                Recent Academic Activity
              </h2>
              <p className="text-[12px] text-[#78716C]">
                Verified check-ins and graded submissions
              </p>
            </div>
          </div>

          {myAttendances.length === 0 && gradedSubmissions.length === 0 ? (
            <EmptyState
              title="No recent activity"
              description="Your activity log will populate as you attend sessions and submit work."
            />
          ) : (
            <ul className="divide-y divide-[#E7E5E4]">
              {myAttendances.slice(0, 3).map((a) => (
                <li key={a.id} className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle size={15} strokeWidth={1.5} className="text-[#15803D] shrink-0" />
                    <span className="text-[#1C1917] font-medium truncate">
                      Attended Lab Session
                    </span>
                  </div>
                  <span className="text-[11px] text-[#78716C] shrink-0 tabular-nums">
                    {new Date(a.createdAt).toLocaleDateString()}
                  </span>
                </li>
              ))}
              {gradedSubmissions.slice(0, 3).map((sub) => (
                <li key={sub.id} className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Star size={15} strokeWidth={1.5} className="text-[#0F766E] shrink-0" />
                    <span className="text-[#1C1917] font-medium truncate">
                      Grade posted: {sub.assignment.title} ({sub.score}/{sub.assignment.maxScore})
                    </span>
                  </div>
                  <span className="text-[11px] text-[#78716C] shrink-0 tabular-nums">
                    {sub.gradedAt ? new Date(sub.gradedAt).toLocaleDateString() : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Study Groups */}
        <Card className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
            <div>
              <h2 className="text-[15px] font-semibold text-[#1C1917]">
                Study Groups
              </h2>
              <p className="text-[12px] text-[#78716C]">
                Peer study pods
              </p>
            </div>
            <Link
              href="/student/study-groups"
              className="text-[12px] font-medium text-[#0F766E] hover:underline"
            >
              Find group →
            </Link>
          </div>

          {studyGroups.length === 0 ? (
            <EmptyState
              title="No study groups"
              description="Join a peer study group to collaborate on coursework."
              action={
                <Link href="/student/study-groups" className="btn-secondary h-8 px-3 text-xs">
                  Browse groups
                </Link>
              }
              className="p-6"
            />
          ) : (
            <ul className="space-y-2">
              {studyGroups.map((g) => (
                <li
                  key={g.id}
                  className="p-2.5 rounded-[8px] border border-[#E7E5E4] bg-[#FAFAF9] flex items-center justify-between"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-[13px] font-semibold text-[#1C1917] truncate leading-tight">
                      {g.title}
                    </p>
                    <p className="text-[11px] text-[#78716C] mt-0.5">
                      {enrollments.find((e) => e.courseId === g.courseId)?.course?.name || g.courseId || "General Study"}
                    </p>
                  </div>
                  <span className="text-[11px] text-[#78716C] tabular-nums shrink-0">
                    {g._count?.members || 1} {(g._count?.members || 1) === 1 ? "member" : "members"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function StudentDashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-10 bg-[#E7E5E4]/50 rounded-[8px] w-1/3" />
      <div className="h-20 bg-[#E7E5E4]/50 rounded-[12px] w-full" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 bg-[#E7E5E4]/50 rounded-[12px]" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 h-64 bg-[#E7E5E4]/50 rounded-[12px]" />
        <div className="lg:col-span-4 h-64 bg-[#E7E5E4]/50 rounded-[12px]" />
      </div>
    </div>
  );
}

export default async function StudentPage() {
  return (
    <Suspense fallback={<StudentDashboardSkeleton />}>
      <StudentHomeContent />
    </Suspense>
  );
}
