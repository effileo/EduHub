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
