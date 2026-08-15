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
