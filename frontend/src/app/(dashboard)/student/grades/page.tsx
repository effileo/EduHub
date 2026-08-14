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
