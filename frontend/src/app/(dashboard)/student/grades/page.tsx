"use client";

import { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  GraduationCap,
  Clock,
  TrendingUp,
  FileText,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Upload,
  CheckCircle2,
  AlertCircle,
  Inbox
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import StatTile from "@/components/ui/StatTile";
import StatusBadge from "@/components/ui/StatusBadge";
import DataTable from "@/components/ui/DataTable";
import EmptyState from "@/components/ui/EmptyState";
import { parseAssignmentAttachment } from "@/lib/assignments";
import { cn } from "@/lib/utils";

export default function StudentGradesPage() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [expandedCourses, setExpandedCourses] = useState<Record<string, boolean>>({});

  // Submission modal state
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null);
  const [fileUrl, setFileUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const fetchData = async () => {
    try {
      const userRes = await fetch("/api/auth/me");
      if (userRes.ok) {
        const userData = await userRes.json();
        setUser(userData);
      }

      const assignRes = await fetch("/api/assignments");
      const assignData = await assignRes.json();
      setAssignments(Array.isArray(assignData) ? assignData : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileUrl.trim()) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/assignments/${selectedAssignment.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileUrl: fileUrl.trim() }),
      });
      if (res.ok) {
        setSubmitSuccess(true);
        setTimeout(() => {
          setSelectedAssignment(null);
          setFileUrl("");
          setSubmitSuccess(false);
          fetchData();
        }, 1500);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleCourse = (courseId: string) => {
    setExpandedCourses((prev) => ({ ...prev, [courseId]: !prev[courseId] }));
  };

  const gradedAssignments = assignments.filter(
    (a) => a.submissions?.[0]?.score != null
  );
  const pendingAssignments = assignments.filter(
    (a) => !a.submissions?.length || a.submissions[0].score == null
  );

  const totalMaxScore = gradedAssignments.reduce((acc, a) => acc + (a.maxScore || 100), 0);
  const totalEarnedScore = gradedAssignments.reduce(
    (acc, a) => acc + (a.submissions?.[0]?.score || 0),
    0
  );
  const averageScore =
    totalMaxScore > 0 ? Math.round((totalEarnedScore / totalMaxScore) * 100) : null;

  // Real GPA calculation
  let calculatedGpa = user?.gpa ?? null;
  if (gradedAssignments.length > 0) {
    let totalWeighted = 0;
    let totalWeight = 0;
    for (const a of gradedAssignments) {
      const sub = a.submissions[0];
      if (sub?.score != null && a.maxScore > 0) {
        const weight = a.weight || 1;
        const gradePoint = (sub.score / a.maxScore) * 4.0;
        totalWeighted += gradePoint * weight;
        totalWeight += weight;
      }
    }
    if (totalWeight > 0) {
      calculatedGpa = Math.round((totalWeighted / totalWeight) * 100) / 100;
    }
  }

  // Trend data from real submissions
  const trendData = gradedAssignments.map((a) => {
    const sub = a.submissions[0];
    return {
      name: a.title,
      score: sub?.score ? Math.round((sub.score / a.maxScore) * 100) : 0,
      date: new Date(a.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    };
  });

  // Group by course for "By Course" breakdown
  const groupedByCourse = (assignments || []).reduce((acc: Record<string, any[]>, a: any) => {
    if (!acc[a.courseId]) acc[a.courseId] = [];
    acc[a.courseId].push(a);
    return acc;
  }, {} as Record<string, any[]>);

  const courseRows = Object.entries(groupedByCourse).map(([courseId, items]: [string, any[]]) => {
    const graded = items.filter((a) => a.submissions?.[0]?.score != null);
    const avg =
      graded.length > 0
        ? Math.round(
            (graded.reduce((acc, a) => acc + (a.submissions[0].score / a.maxScore), 0) /
              graded.length) *
              100
          )
        : null;

    return {
      id: courseId,
      courseId,
      courseName: items[0]?.course?.name || courseId,
      totalTasks: items.length,
      gradedTasks: graded.length,
      avgScore: avg,
      items,
    };
  });

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-[#E7E5E4]/50 rounded-[8px] w-1/3" />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-[#E7E5E4]/50 rounded-[12px]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        overline="ACADEMIC RECORDS"
        title="Grades & Performance"
        description="Comprehensive record of coursework scores, faculty feedback, and GPA calculations."
      />

      {/* KPI Row of 4 Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile
          label="Cumulative GPA"
          value={calculatedGpa != null ? calculatedGpa.toFixed(2) : null}
          emptyText="Awaiting grades"
          delta={
            gradedAssignments.length > 0
              ? `${gradedAssignments.length} graded item(s)`
              : undefined
          }
          icon={GraduationCap}
        />

        <StatTile
          label="Graded Submissions"
          value={gradedAssignments.length}
          emptyText="None graded yet"
          delta={`${gradedAssignments.length} of ${assignments.length} assignments`}
          icon={TrendingUp}
        />

        <StatTile
          label="Pending Items"
          value={pendingAssignments.length}
          emptyText="All submitted"
          delta={
            pendingAssignments.length === 0
              ? "All work completed"
              : `${pendingAssignments.length} awaiting evaluation`
          }
          icon={Clock}
        />

        <StatTile
          label="Average Score"
          value={averageScore != null ? `${averageScore}%` : null}
          emptyText="No grades yet"
          progress={averageScore ?? undefined}
          progressVariant={averageScore && averageScore >= 75 ? "brand" : "warning"}
          icon={TrendingUp}
        />
      </div>

      {/* Performance Progression Chart & Designed Empty State */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
          <div>
            <h2 className="text-[15px] font-semibold text-[#1C1917]">
              Performance Progression
            </h2>
            <p className="text-[12px] text-[#78716C]">
              Continuous percentage progression across graded deliverables
            </p>
          </div>

          {trendData.length > 1 && (
            <span className="text-[12px] font-medium text-[#0F766E] tabular-nums">
              {trendData.length} records mapped
            </span>
          )}
        </div>

        <div className="h-[220px] w-full">
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F766E" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#0F766E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E7E5E4" />
                <XAxis dataKey="name" hide />
                <YAxis
                  tick={{ fill: "#78716C", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white p-2.5 rounded-[8px] border border-[#E7E5E4] shadow-md text-xs">
                          <p className="font-semibold text-[#1C1917]">{payload[0].payload.name}</p>
                          <p className="text-[#0F766E] font-bold tabular-nums text-sm mt-0.5">
                            {payload[0].value}%
                          </p>
                          <p className="text-[10px] text-[#78716C] mt-0.5">
                            {payload[0].payload.date}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#0F766E"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#scoreGradient)"
                  dot={{ r: 3, fill: "#0F766E", strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: "#0F766E" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            /* Designed Minimalist SVG Empty State (No emoji, no fake trend) */
            <div className="h-full flex flex-col items-center justify-center p-6 text-center border border-dashed border-[#E7E5E4] rounded-[8px] bg-[#FAFAF9]">
              <div className="w-10 h-10 rounded-[8px] bg-white border border-[#E7E5E4] flex items-center justify-center text-[#78716C] mb-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M3 3v18h18" />
                  <path d="M7 16l4-4 4 4 6-6" />
                </svg>
              </div>
              <h3 className="text-[14px] font-semibold text-[#1C1917]">No grades yet</h3>
              <p className="text-[12px] text-[#57534E] max-w-sm mt-0.5 leading-normal">
                Your performance progression chart will update as your assignments and lab reports are graded.
              </p>
            </div>
          )}
        </div>
      </Card>

      {/* "By Course" Sortable Table */}
      <Card className="space-y-4">
        <div className="pb-3 border-b border-[#E7E5E4]">
          <h2 className="text-[15px] font-semibold text-[#1C1917]">
            Course Summary
          </h2>
          <p className="text-[12px] text-[#78716C]">
            Detailed assignment status and scores grouped by enrolled subject
          </p>
        </div>

        <DataTable
          columns={[
            {
              key: "courseId",
              header: "Course Code",
              sortable: true,
              render: (r) => (
                <span className="text-[13px] font-semibold text-[#1C1917]">
                  {r.courseId}
                </span>
              ),
            },
            {
              key: "courseName",
              header: "Subject Title",
              sortable: true,
              render: (r) => (
                <span className="text-[13px] text-[#57534E]">
                  {r.courseName}
                </span>
              ),
            },
            {
              key: "gradedTasks",
              header: "Graded / Total",
              align: "center",
              sortable: true,
              render: (r) => (
                <span className="text-[12px] font-medium text-[#57534E] tabular-nums">
                  {r.gradedTasks} of {r.totalTasks}
                </span>
              ),
            },
            {
              key: "avgScore",
              header: "Average Score",
              align: "right",
              sortable: true,
              render: (r) => (
                <div className="flex items-center justify-end gap-2">
                  <span className="text-[13px] font-semibold text-[#1C1917] tabular-nums">
                    {r.avgScore != null ? `${r.avgScore}%` : "-"}
                  </span>
                  <StatusBadge
                    variant={r.avgScore == null ? "neutral" : r.avgScore >= 75 ? "success" : "warning"}
                    size="sm"
                  >
                    {r.avgScore == null ? "Pending" : r.avgScore >= 75 ? "Good" : "Needs Review"}
                  </StatusBadge>
                </div>
              ),
            },
          ]}
          data={courseRows}
          keyExtractor={(r) => r.courseId}
          emptyTitle="No courses recorded"
          emptyDescription="You are not currently enrolled in any academic courses."
        />
      </Card>

      {/* Detailed Coursework Accordion / Breakdown */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[15px] font-semibold text-[#1C1917]">
            Individual Assignments & Feedback
          </h2>
          <span className="text-[12px] text-[#78716C] tabular-nums">
            {assignments.length} total tasks
          </span>
        </div>

        {assignments.length === 0 ? (
          <EmptyState
            title="No coursework posted"
            description="Your instructors have not published any assignments yet."
          />
        ) : (
          <div className="space-y-3">
            {assignments.map((assignment) => {
              const sub = assignment.submissions?.[0];
              const isGraded = sub?.score != null;
              const { cleanDescription, attachment } =
                parseAssignmentAttachment(assignment.description);
              const attachmentUrl = attachment?.url;
              const attachmentName = attachment?.name;

              return (
                <Card key={assignment.id} className="p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[12px] font-medium text-[#78716C]">
                          {assignment.courseId}
                        </span>
                        <span className="text-[#E7E5E4]">•</span>
                        <h3 className="text-[14px] font-semibold text-[#1C1917]">
                          {assignment.title}
                        </h3>
                        <StatusBadge
                          variant={isGraded ? "success" : sub ? "brand" : "neutral"}
                          size="sm"
                        >
                          {isGraded ? "Graded" : sub ? "Submitted" : "Pending Submission"}
                        </StatusBadge>
                      </div>

                      {cleanDescription && (
                        <p className="text-[13px] text-[#57534E] mt-1 line-clamp-2">
                          {cleanDescription}
                        </p>
                      )}

                      {/* Reference Attachment badge */}
                      {attachmentUrl && (
                        <div className="mt-2">
                          <a
                            href={attachmentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] text-[11px] font-medium bg-[#F0FDFA] text-[#0F766E] border border-[#CCFBF1] hover:underline"
                          >
                            <span>Reference: {attachmentName}</span>
                            <ExternalLink size={11} />
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-1 shrink-0 pt-1">
                      {isGraded ? (
                        <span className="text-[16px] font-semibold text-[#0F766E] tabular-nums">
                          {sub.score} / {assignment.maxScore}
                        </span>
                      ) : (
                        <span className="text-[12px] text-[#78716C] tabular-nums">
                          Due: {new Date(assignment.dueDate).toLocaleDateString()}
                        </span>
                      )}

                      {!sub && (
                        <button
                          onClick={() => setSelectedAssignment(assignment)}
                          className="btn-primary h-7 px-2.5 text-xs mt-1"
                        >
                          <Upload size={12} strokeWidth={1.5} />
                          <span>Submit Work</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Feedback line if graded */}
                  {sub?.feedback && (
                    <div className="p-2.5 bg-[#F5F5F4] border border-[#E7E5E4] rounded-[6px] text-[12px] text-[#57534E]">
                      <span className="font-semibold text-[#1C1917]">Faculty feedback: </span>
                      {sub.feedback}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Submission Modal */}
      {selectedAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#0F1412]/30 backdrop-blur-[2px]"
            onClick={() => !isSubmitting && setSelectedAssignment(null)}
          />

          <div className="relative w-full max-w-md bg-white rounded-[12px] border border-[#E7E5E4] p-6 shadow-[0_16px_36px_rgba(0,0,0,0.12)] z-10 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-[16px] font-semibold text-[#1C1917] mb-1">
              Submit Assignment
            </h3>
            <p className="text-[12px] text-[#57534E] mb-4">
              {selectedAssignment.title} ({selectedAssignment.courseId})
            </p>

            {submitSuccess ? (
              <div className="p-4 bg-[#F0FDF4] border border-[#BBF7D0] rounded-[8px] flex items-center gap-2 text-[13px] text-[#15803D]">
                <CheckCircle2 size={16} />
                <span>Assignment submitted successfully!</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[12px] font-semibold text-[#1C1917]">
                    Work URL / Repository Link / Document
                  </label>
                  <input
                    type="url"
                    required
                    value={fileUrl}
                    onChange={(e) => setFileUrl(e.target.value)}
                    placeholder="https://github.com/... or https://docs.google.com/..."
                    className="w-full h-9 px-3 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E7E5E4]">
                  <button
                    type="button"
                    onClick={() => setSelectedAssignment(null)}
                    disabled={isSubmitting}
                    className="btn-secondary h-8 px-3 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !fileUrl.trim()}
                    className="btn-primary h-8 px-3 text-xs"
                  >
                    {isSubmitting ? "Submitting..." : "Confirm Submission"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
