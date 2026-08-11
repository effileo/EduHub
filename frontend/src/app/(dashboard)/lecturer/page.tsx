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
          value={queueItems.length}
          trend={
            queueItems.length > 0
              ? `${queueItems.length} student${queueItems.length === 1 ? "" : "s"} waiting`
              : undefined
          }
          emptyText="Queue currently empty"
        />

        <StatTile
          label="Faculty Evaluation"
          value={avgScoreNum !== null ? `${avgScoreNum.toFixed(1)} / 5.0` : undefined}
          trend={
            evaluations.length > 0
              ? `Based on ${evaluations.length} evaluation${evaluations.length === 1 ? "" : "s"}`
              : undefined
          }
          emptyText="No student ratings yet"
        />
      </div>

      {/* ROW 3: BENTO GRID (8 COLS COURSES, 4 COLS QUEUE & GRADING) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT: COURSES OVERVIEW (8 COLS) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between pb-1">
            <h2 className="text-[14px] font-semibold text-[#1C1917]">Teaching Modules</h2>
            <Link
              href="/lecturer/resources"
              className="text-[12px] font-medium text-[#0F766E] hover:underline"
            >
              Manage all materials
            </Link>
          </div>

          {lecturerCourses.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No courses assigned"
              description="You have not been assigned as an instructor to any academic modules."
            />
          ) : (
            <div className="space-y-3">
              {lecturerCourses.map(({ course }) => (
                <div
                  key={course.id}
                  className="bg-white rounded-[12px] border border-[#E7E5E4] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-[#0F766E]/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold text-[#0F766E] bg-[#F0FDFA] border border-[#0F766E]/20 px-2 py-0.5 rounded-[999px]">
                        {course.id}
                      </span>
                      <h3 className="text-[14px] font-semibold text-[#1C1917]">
                        {course.name}
                      </h3>
                    </div>
                    <div className="flex items-center gap-3 text-[12px] text-[#78716C] pt-1">
                      <span className="inline-flex items-center gap-1">
                        <Users size={12} strokeWidth={1.5} />
                        <span className="tabular-nums">
                          {course._count.enrollments} enrolled
                        </span>
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <FileText size={12} strokeWidth={1.5} />
                        <span className="tabular-nums">
                          {course._count.resources} materials
                        </span>
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <ClipboardList size={12} strokeWidth={1.5} />
                        <span className="tabular-nums">
                          {course._count.assignments} assignments
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <Link
                      href={`/courses/${course.id}/resources`}
                      className="px-3 py-1.5 text-[12px] font-medium text-[#1C1917] bg-[#FAFAF9] hover:bg-[#F5F5F4] border border-[#E7E5E4] rounded-[8px] transition-colors"
                    >
                      Materials
                    </Link>
                    <Link
                      href="/lecturer/grades"
                      className="px-3 py-1.5 text-[12px] font-medium text-[#0F766E] bg-[#F0FDFA] hover:bg-[#E6F8F5] border border-[#0F766E]/20 rounded-[8px] transition-colors"
                    >
                      Grading
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: OFFICE HOURS QUEUE & RECENT TASKS (4 COLS) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between pb-1">
            <h2 className="text-[14px] font-semibold text-[#1C1917]">Office Hours Queue</h2>
            <Link
              href="/lecturer/office-hours"
              className="text-[12px] font-medium text-[#0F766E] hover:underline"
            >
              Open room
            </Link>
          </div>

          <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-3">
            {queueItems.length === 0 ? (
              <div className="py-6 text-center text-[#78716C]">
                <Clock size={20} strokeWidth={1.5} className="mx-auto mb-1.5 text-[#A8A29E]" />
                <p className="text-[13px] font-medium text-[#1C1917]">Queue is empty</p>
                <p className="text-[12px]">No students waiting for consultation.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {queueItems.slice(0, 5).map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2.5 rounded-[8px] bg-[#FAFAF9] border border-[#E7E5E4]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[11px] font-semibold text-[#78716C] w-4 tabular-nums">
                        #{idx + 1}
                      </span>
                      <Avatar
                        name={item.student?.name || "Student"}
                        src={item.student?.avatar}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-[12px] font-semibold text-[#1C1917] truncate">
                          {item.student?.name}
                        </p>
                        <p className="text-[10px] text-[#78716C] truncate">{item.topic}</p>
                      </div>
                    </div>

                    <Link
                      href="/lecturer/office-hours"
                      className="px-2 py-1 text-[11px] font-medium text-[#0F766E] bg-white border border-[#0F766E]/20 rounded-[6px] hover:bg-[#F0FDFA] transition-colors shrink-0"
                    >
                      Admit
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Shortcuts */}
          <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-2">
            <h3 className="text-[13px] font-semibold text-[#1C1917] mb-2">Faculty Workflows</h3>

            <Link
              href="/lecturer/timetable"
              className="flex items-center justify-between p-2.5 rounded-[8px] bg-[#FAFAF9] hover:bg-[#F5F5F4] border border-[#E7E5E4] text-[12px] font-medium text-[#1C1917] transition-colors"
            >
              <span>Weekly Lecture Timetable</span>
              <ArrowRight size={13} strokeWidth={1.5} className="text-[#78716C]" />
            </Link>

            <Link
              href="/lecturer/evaluations"
              className="flex items-center justify-between p-2.5 rounded-[8px] bg-[#FAFAF9] hover:bg-[#F5F5F4] border border-[#E7E5E4] text-[12px] font-medium text-[#1C1917] transition-colors"
            >
              <span>Student Evaluation Analytics</span>
              <ArrowRight size={13} strokeWidth={1.5} className="text-[#78716C]" />
            </Link>

            <Link
              href="/lecturer/discussions"
              className="flex items-center justify-between p-2.5 rounded-[8px] bg-[#FAFAF9] hover:bg-[#F5F5F4] border border-[#E7E5E4] text-[12px] font-medium text-[#1C1917] transition-colors"
            >
              <span>Forum Moderation</span>
              <ArrowRight size={13} strokeWidth={1.5} className="text-[#78716C]" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LecturerHomePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-14 bg-white rounded-[12px] border border-[#E7E5E4] animate-pulse" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <SkeletonStatCard key={i} />
            ))}
          </div>
        </div>
      }
    >
      <LecturerHomeContent />
    </Suspense>
  );
}
