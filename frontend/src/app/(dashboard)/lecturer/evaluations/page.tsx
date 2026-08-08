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
