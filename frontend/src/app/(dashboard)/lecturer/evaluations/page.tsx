"use client";

import { useState, useEffect } from "react";
import EvaluationAnalytics from "@/components/evaluations/EvaluationAnalytics";
import { BarChart3, Loader2 } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";

export default function LecturerEvaluationsPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/lecturers/my-courses")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setCourses(list);
        if (list.length > 0) {
          handleSelectCourse(list[0].id);
        }
      })
      .catch(() => {
        // Fallback demo courses if route is unauthenticated in dev
        const fallback = [
          { id: "CS101", name: "Computer Science 101" },
          { id: "DS301", name: "Data Structures" },
        ];
        setCourses(fallback);
        handleSelectCourse("CS101");
      });
  }, []);

  const handleSelectCourse = async (courseId: string) => {
    setSelectedCourse(courseId);
    setLoading(true);
    try {
      const res = await fetch(`/api/evaluations/${courseId}/results`);
      const data = res.ok ? await res.json() : null;
      setAnalyticsData(data);
    } catch (err) {
      console.error(err);
      setAnalyticsData(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <PageHeader
        overline="ANALYTICS"
        title="Evaluation Reports"
        description="Inspect anonymous, aggregated student course ratings, instructional metrics, and comments."
      />

      {/* Course Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#E7E5E4]">
        {courses.map((course) => (
          <button
            key={course.id}
            type="button"
            onClick={() => handleSelectCourse(course.id)}
            className={cn(
              "px-3.5 py-1.5 rounded-[8px] text-[13px] font-medium transition-colors cursor-pointer shrink-0 border",
              selectedCourse === course.id
                ? "bg-white text-[#0F766E] border-[#0F766E]/40 shadow-xs"
                : "bg-white text-[#57534E] border-[#E7E5E4] hover:bg-[#FAFAF9]"
            )}
          >
            {course.id}
          </button>
        ))}
      </div>

      <div className="min-h-[360px]">
        {loading ? (
          <div className="py-20 text-center">
            <Loader2 size={24} className="animate-spin mx-auto text-[#0F766E] mb-2" />
            <p className="text-[13px] text-[#78716C]">Aggregating student evaluations...</p>
          </div>
        ) : !selectedCourse ? (
          <EmptyState
            icon={BarChart3}
            title="Select a course"
            description="Choose a module from the selector above to inspect student ratings."
          />
        ) : analyticsData ? (
          <EvaluationAnalytics data={analyticsData} courseId={selectedCourse} />
        ) : (
          <EmptyState
            icon={BarChart3}
            title="No evaluation responses"
            description={`No student evaluations have been submitted for ${selectedCourse} yet.`}
          />
        )}
      </div>
    </div>
  );
}
