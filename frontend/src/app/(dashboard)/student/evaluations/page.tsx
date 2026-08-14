"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Lock, CheckCircle2, ChevronRight, FileText, ArrowRight } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import StatusBadge from "@/components/ui/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";
import EvaluationForm from "@/components/evaluations/EvaluationForm";
import { cn } from "@/lib/utils";

export default function StudentEvaluationsPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);

  const fetchCourses = async () => {
    try {
      const res = await fetch("/api/evaluations");
      if (res.ok) {
        const data = await res.json();
        setCourses(Array.isArray(data) ? data : []);
      } else {
        setCourses([]);
      }
    } catch (err) {
      console.error(err);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        overline="ACADEMIC FEEDBACK"
        title="Course Evaluations"
        description="Provide feedback to help faculty refine course structure, materials, and delivery."
      />

      {/* Slim Anonymity Notice */}
      <div className="p-3 px-4 bg-[#F0FDFA] border border-[#CCFBF1] rounded-[8px] flex items-center gap-2.5 text-[12px] text-[#0F766E]">
        <Lock size={15} strokeWidth={1.5} className="shrink-0" />
        <span>
          Responses are strictly anonymous. Feedback is aggregated and cannot be traced back to your student account.
        </span>
      </div>

      {activeCourseId ? (
        <div className="max-w-2xl mx-auto">
          <EvaluationForm
            courseId={activeCourseId}
            onComplete={() => {
              setActiveCourseId(null);
              fetchCourses();
            }}
            onCancel={() => setActiveCourseId(null)}
          />
        </div>
      ) : loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-[#E7E5E4]/50 rounded-[12px] animate-pulse" />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <EmptyState
          title="No evaluations open"
          description="There are currently no active course evaluation windows for your enrolled subjects."
        />
      ) : (
        <div className="space-y-3">
          {courses.map((course) => {
            const isSubmitted = course.status === "Submitted";
            const isClosed = course.status === "Closed";

            return (
              <Card
                key={course.id}
                className={cn(
                  "p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4",
                  isSubmitted && "bg-[#FAFAF9]"
                )}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-[14px] font-semibold text-[#1C1917]">
                      {course.courseId}
                    </span>
                    <StatusBadge
                      variant={
                        isSubmitted ? "success" : isClosed ? "neutral" : "brand"
                      }
                      size="sm"
                    >
                      {isSubmitted
                        ? "Submitted"
                        : isClosed
                        ? "Closed"
                        : "Not Started"}
                    </StatusBadge>
                  </div>
                  <p className="text-[12px] text-[#57534E]">
                    {course.courseName || "Academic Curriculum"} • Instructor: {course.lecturerName || "Department Faculty"}
                  </p>
                </div>

                <div className="shrink-0">
                  {isSubmitted ? (
                    <span className="text-[12px] font-medium text-[#15803D] flex items-center gap-1.5">
                      <CheckCircle2 size={15} strokeWidth={1.5} />
                      Completed
                    </span>
                  ) : isClosed ? (
                    <span className="text-[12px] text-[#78716C]">
                      Evaluation window closed
                    </span>
                  ) : (
                    <button
                      onClick={() => setActiveCourseId(course.courseId)}
                      className="btn-primary h-8 px-3 text-xs"
                    >
                      <span>Start Evaluation</span>
                      <ArrowRight size={13} />
                    </button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
