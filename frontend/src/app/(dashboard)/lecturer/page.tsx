import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { getUserOrRedirect } from "@/lib/auth";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { format } from "date-fns";
import {
  Users,
  BookOpen,
  ClipboardList,
  Clock,
  CheckCircle,
  Star,
  ArrowRight,
  Radio,
  FileText,
  MessageSquare,
} from "lucide-react";
import StatTile from "@/components/ui/StatTile";
import StatusBadge from "@/components/ui/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";
import Avatar from "@/components/ui/Avatar";
import { SkeletonStatCard } from "@/components/ui/Skeleton";

async function LecturerHomeContent() {
  const { dbUser } = await getUserOrRedirect();

  if (dbUser.role !== "LECTURER" && dbUser.role !== "ADMIN") {
    redirect("/student");
  }

  // Active Lab Session
  const activeSession = await prisma.labSession.findFirst({
    where: { lecturerId: dbUser.id, active: true },
    include: {
      _count: { select: { attendances: true } },
    },
  });

  // Office Hours Queue Waiting
  const queueItems = await prisma.officeHourQueue.findMany({
    where: { lecturerId: dbUser.id, status: "WAITING" },
    include: { student: true },
    orderBy: { createdAt: "asc" },
  });

  // Lecturer Courses with counts
  const lecturerCourses = await prisma.enrollment.findMany({
    where: { userId: dbUser.id, role: "LECTURER" },
    include: {
      course: {
        include: {
          _count: {
            select: {
              enrollments: true,
              resources: true,
              assignments: true,
              threads: true,
            },
          },
        },
      },
    },
  });

  const lecturerCourseIds = lecturerCourses.map((c) => c.courseId);

  // Evaluations
  const evaluations = await prisma.evaluation.findMany({
    where: lecturerCourseIds.length > 0 ? { courseId: { in: lecturerCourseIds } } : {},
    take: 10,
    orderBy: { createdAt: "desc" },
  });

  const avgScoreNum =
    evaluations.length > 0
      ? evaluations.reduce(
          (acc, curr) =>
            acc +
            (curr.contentScore +
              curr.deliveryScore +
              curr.paceScore +
              curr.materialsScore +
              curr.supportScore) /
              5,
          0
        ) / evaluations.length
      : null;

  // Assignments & Pending Submissions
  const assignments = await prisma.assignment.findMany({
    where: { lecturerId: dbUser.id },
    include: {
      _count: { select: { submissions: true } },
    },
    orderBy: { dueDate: "asc" },
  });

  const pendingGradingCount = await prisma.submission.count({
    where: {
      assignmentId: { in: assignments.map((a) => a.id) },
      score: null,
    },
  });

  const firstName = dbUser.name.split(" ")[0];
  const todayFormatted = format(new Date(), "EEEE, MMMM d");

  // Dynamic context line
  const contextParts: string[] = [];
  if (activeSession) {
    contextParts.push(`Lab session active for ${activeSession.courseId}`);
  }
  if (pendingGradingCount > 0) {
    contextParts.push(`${pendingGradingCount} submissions awaiting grading`);
  } else {
    contextParts.push("Grading is up to date");
  }
  if (queueItems.length > 0) {
    contextParts.push(`${queueItems.length} student${queueItems.length === 1 ? "" : "s"} waiting in queue`);
  }
  const contextSentence = contextParts.join(", ") + ".";

  return (
    <div className="space-y-6 pb-12">
      {/* GREETING ROW */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2 border-b border-[#E7E5E4]">
        <div>
          <h1 className="text-[28px] font-semibold text-[#1C1917] tracking-normal">
            Good morning, {firstName}
          </h1>
          <p className="text-[13px] text-[#57534E] mt-0.5">{contextSentence}</p>
        </div>
        <span className="text-[12px] font-medium text-[#78716C] tabular-nums">
          {todayFormatted}
        </span>
      </div>

      {/* ROW 1: ACTIVE SESSION STRIP */}
      <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-[8px] flex items-center justify-center shrink-0 ${
              activeSession
                ? "bg-[#F0FDF4] text-[#15803D] border border-[#15803D]/20"
                : "bg-[#FAFAF9] text-[#78716C] border border-[#E7E5E4]"
            }`}
          >
            <Radio
              size={18}
              strokeWidth={1.5}
              className={activeSession ? "animate-pulse" : ""}
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-semibold text-[#1C1917]">
                {activeSession
                  ? `Active Lab Session: ${activeSession.courseId}`
                  : "No Active Lab Session"}
              </span>
              <StatusBadge
                status={activeSession ? "success" : "neutral"}
                label={activeSession ? "Live Broadcast" : "Standby"}
              />
            </div>
            <p className="text-[12px] text-[#78716C]">
              {activeSession
                ? `${activeSession._count?.attendances || 0} student check-ins verified • OTP: ${activeSession.code}`
                : "Launch a live session with a 4-digit OTP or QR code to take laboratory attendance."}
            </p>
          </div>
        </div>

        <Link
          href="/lecturer/attendance"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] rounded-[8px] transition-colors cursor-pointer shrink-0"
        >
          <span>{activeSession ? "Manage Session" : "Open Attendance"}</span>
          <ArrowRight size={14} strokeWidth={1.5} />
        </Link>
      </div>

      {/* ROW 2: 4 COMPACT KPI TILES */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile
          label="Active Modules"
          value={lecturerCourses.length}
          trend={
            lecturerCourses.length > 0
              ? `${lecturerCourses.length} course${lecturerCourses.length === 1 ? "" : "s"} assigned`
              : undefined
          }
          emptyText="No courses assigned"
        />

        <StatTile
          label="Pending Grading"
          value={pendingGradingCount}
          trend={
            pendingGradingCount > 0
              ? `${pendingGradingCount} submissions awaiting review`
              : undefined
          }
          emptyText="All submissions graded"
        />

        <StatTile
          label="Office Hours Queue"
