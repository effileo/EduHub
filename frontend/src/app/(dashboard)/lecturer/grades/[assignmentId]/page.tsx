"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";
import {
  ArrowLeft,
  CheckCircle2,
  Save,
  ExternalLink,
  Loader2,
  Search,
  Download,
  Users,
  Paperclip,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import Avatar from "@/components/ui/Avatar";
import ProgressBar from "@/components/ui/ProgressBar";
import { cn } from "@/lib/utils";

export default function AssignmentGradingPage({
  params,
}: {
  params: Promise<{ assignmentId: string }>;
}) {
  const { assignmentId } = use(params);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [grades, setGrades] = useState<
    Record<
      string,
      { submissionId?: string; score: string; feedback: string; isSaved?: boolean }
    >
  >({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const fetchData = async () => {
    try {
      const res = await fetch(`/api/assignments/${assignmentId}`);
      const json = res.ok ? await res.json() : null;
      setData(json);

      if (json) {
        const initialGrades: any = {};
        const students =
          json.allStudents || json.submissions?.map((s: any) => s.student) || [];
        const subs = json.assignment?.submissions || json.submissions || [];
        students.forEach((student: any) => {
          if (!student) return;
          const sub = subs.find(
            (s: any) => s.studentId === student.id || s.student?.id === student.id
          );
          initialGrades[student.id] = {
            submissionId: sub?.id,
            score:
              sub?.score !== null && sub?.score !== undefined ? String(sub.score) : "",
            feedback: sub?.feedback || "",
            isSaved: true,
          };
        });
        setGrades(initialGrades);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [assignmentId]);

  const handleGradeChange = (
    studentId: string,
    field: "score" | "feedback",
    value: string
  ) => {
    setGrades((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], [field]: value, isSaved: false },
    }));
  };

  const handleSaveStudent = async (studentId: string) => {
    const studentGrade = grades[studentId];
    if (!studentGrade?.submissionId) return;

    try {
      const res = await fetch(`/api/assignments/${assignmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: studentGrade.submissionId,
          score: studentGrade.score,
          feedback: studentGrade.feedback,
        }),
      });

      if (res.ok) {
        setGrades((prev) => ({
          ...prev,
          [studentId]: { ...prev[studentId], isSaved: true },
        }));
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2500);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveAll = async () => {
    setIsSaving(true);
    const updates = Object.entries(grades)
      .filter(
        ([_, d]) =>
          !d.isSaved && d.submissionId && (d.score !== "" || d.feedback !== "")
      )
      .map(async ([studentId, d]) => {
        const res = await fetch(`/api/assignments/${assignmentId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            submissionId: d.submissionId,
            score: d.score,
            feedback: d.feedback,
          }),
        });
        if (res.ok) {
          setGrades((prev) => ({
            ...prev,
            [studentId]: { ...prev[studentId], isSaved: true },
          }));
        }
        return res;
      });

    try {
      await Promise.all(updates);
      setSaveSuccess(true);
      await fetchData();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="py-16 text-center">
        <Loader2 size={24} className="animate-spin mx-auto text-[#0F766E] mb-2" />
        <p className="text-[13px] text-[#78716C]">Loading submissions roster...</p>
      </div>
    );
  }

  const assignment = data.assignment || data;
  const allStudents = data.allStudents || [];
  const submissions = assignment.submissions || [];

  const scores = submissions
    .filter((s: any) => s.score != null)
    .map((s: any) => s.score);

  const binData = [
    { name: "0-20%", count: 0 },
    { name: "21-40%", count: 0 },
    { name: "41-60%", count: 0 },
    { name: "61-80%", count: 0 },
    { name: "81-100%", count: 0 },
  ];

  scores.forEach((score: number) => {
    const percent = (score / assignment.maxScore) * 100;
    if (percent <= 20) binData[0].count++;
    else if (percent <= 40) binData[1].count++;
    else if (percent <= 60) binData[2].count++;
    else if (percent <= 80) binData[3].count++;
    else binData[4].count++;
  });

  const avgScore =
    scores.length > 0
      ? (scores.reduce((a: any, b: any) => a + b, 0) / scores.length).toFixed(1)
      : null;

  const filteredStudents = allStudents.filter((s: any) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b border-[#E7E5E4]">
        <div>
          <Link
            href="/lecturer/grades"
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#78716C] hover:text-[#1C1917] transition-colors mb-2"
          >
            <ArrowLeft size={14} strokeWidth={1.5} />
            <span>All Assignments</span>
          </Link>
          <PageHeader
            overline={`COURSE: ${assignment.courseId}`}
            title={assignment.title}
            description={`Due ${new Date(assignment.dueDate).toLocaleDateString()} • Max score: ${assignment.maxScore} points`}
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {assignment.isPeerReviewed && (
            <Link
              href={`/lecturer/grades/${assignmentId}/peer-results`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#0F766E] bg-[#F0FDFA] border border-[#0F766E]/20 rounded-[8px] hover:bg-[#E6F8F5] transition-colors"
            >
              <Users size={14} strokeWidth={1.5} />
              <span>Peer Results</span>
            </Link>
          )}

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-50 rounded-[8px] transition-colors cursor-pointer"
          >
            {isSaving ? (
              <Loader2 size={14} className="animate-spin" />
            ) : saveSuccess ? (
              <CheckCircle2 size={14} strokeWidth={2} />
            ) : (
              <Save size={14} strokeWidth={1.5} />
            )}
            <span>{saveSuccess ? "Saved All" : "Save Grades"}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: METRICS & DISTRIBUTION (4 COLS) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-3">
            <h3 className="text-[13px] font-semibold text-[#1C1917]">
              Submission Progress
            </h3>

            <div className="space-y-2">
              <div className="flex justify-between text-[12px]">
                <span className="text-[#78716C]">Graded Submissions</span>
                <span className="font-semibold text-[#1C1917] tabular-nums">
                  {scores.length} / {submissions.length}
                </span>
              </div>
              <ProgressBar
                value={
                  submissions.length > 0 ? (scores.length / submissions.length) * 100 : 0
                }
                variant="brand"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E7E5E4]">
              <div className="p-2.5 bg-[#FAFAF9] rounded-[6px] border border-[#E7E5E4]">
                <p className="text-[11px] text-[#78716C]">Average Score</p>
                <p className="text-[18px] font-semibold text-[#1C1917] tabular-nums mt-0.5">
                  {avgScore !== null ? avgScore : "N/A"}
                </p>
              </div>
              <div className="p-2.5 bg-[#FAFAF9] rounded-[6px] border border-[#E7E5E4]">
                <p className="text-[11px] text-[#78716C]">Highest Score</p>
                <p className="text-[18px] font-semibold text-[#15803D] tabular-nums mt-0.5">
                  {scores.length > 0 ? Math.max(...scores) : "N/A"}
                </p>
              </div>
            </div>
          </div>

          {/* DISTRIBUTION CHART */}
          <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-3">
            <h3 className="text-[13px] font-semibold text-[#1C1917]">
              Score Distribution
            </h3>

            <div className="h-40 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={binData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="2 2" vertical={false} stroke="#E7E5E4" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#78716C", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#78716C", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload?.length) {
                        return (
                          <div className="bg-white p-2 rounded-[6px] border border-[#E7E5E4] text-[11px] shadow-sm">
                            <span className="font-semibold text-[#1C1917]">
                              {payload[0].value} students
                            </span>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="count" fill="#0F766E" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: STUDENTS TABLE (8 COLS) */}
        <div className="lg:col-span-8 space-y-3">
          <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-3">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-2 border-b border-[#E7E5E4]">
              <div>
                <h3 className="text-[14px] font-semibold text-[#1C1917]">
                  Enrolled Students ({allStudents.length})
                </h3>
              </div>

              <div className="relative w-full sm:w-60">
                <Search
                  size={14}
                  strokeWidth={1.5}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#78716C]"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter student..."
                  className="w-full pl-8 pr-3 py-1 text-[12px] bg-white border border-[#E7E5E4] rounded-[6px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>

            <div className="divide-y divide-[#E7E5E4]">
              {filteredStudents.map((student: any) => {
                const sub = submissions.find(
                  (s: any) => s.studentId === student.id || s.student?.id === student.id
                );
                const gradeState = grades[student.id] || { score: "", feedback: "" };
                const isSubmitted = !!sub;

                return (
                  <div key={student.id} className="py-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar name={student.name} src={student.avatar} size="sm" />
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#1C1917] truncate">
                            {student.name}
                          </p>
                          <p className="text-[11px] text-[#78716C] truncate">{student.email}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {isSubmitted ? (
                          <>
                            {sub.fileUrl && (
                              <a
                                href={sub.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-[#0F766E] hover:underline"
                              >
                                <span>Attachment</span>
                                <ExternalLink size={11} strokeWidth={1.5} />
                              </a>
                            )}
                            <StatusBadge status="success" label="Submitted" />
                          </>
                        ) : (
                          <StatusBadge status="neutral" label="Missing" />
                        )}
                      </div>
                    </div>

                    {isSubmitted && (
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                        <div className="w-full sm:w-28 space-y-0.5">
                          <label className="text-[10px] uppercase font-semibold text-[#78716C]">
                            Score / {assignment.maxScore}
                          </label>
                          <input
                            type="number"
                            min="0"
                            max={assignment.maxScore}
                            value={gradeState.score}
                            onChange={(e) =>
                              handleGradeChange(student.id, "score", e.target.value)
                            }
                            placeholder="Score"
                            className="w-full px-2.5 py-1 text-[12px] bg-white border border-[#E7E5E4] rounded-[6px] text-[#1C1917] focus:outline-none focus:border-[#0F766E] tabular-nums"
                          />
                        </div>

                        <div className="flex-1 space-y-0.5">
                          <label className="text-[10px] uppercase font-semibold text-[#78716C]">
                            Feedback notes
                          </label>
                          <input
                            type="text"
                            value={gradeState.feedback}
                            onChange={(e) =>
                              handleGradeChange(student.id, "feedback", e.target.value)
                            }
                            placeholder="Optional feedback..."
                            className="w-full px-2.5 py-1 text-[12px] bg-white border border-[#E7E5E4] rounded-[6px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E]"
                          />
                        </div>

                        <div className="self-end pt-3">
                          <button
                            type="button"
                            onClick={() => handleSaveStudent(student.id)}
                            className="px-2.5 py-1 text-[11px] font-medium text-[#0F766E] hover:bg-[#F0FDFA] border border-[#0F766E]/20 rounded-[6px] transition-colors cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
