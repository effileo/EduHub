"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Plus,
  ChevronDown,
  Calendar,
  FileText,
  ArrowRight,
  Loader2,
  X,
  Paperclip,
  Link2,
  ExternalLink,
  FileUp,
  Trash2,
  AlertCircle,
  Clock,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";
import { parseAssignmentAttachment } from "@/lib/assignments";

export default function LecturerGradesOverview() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCourses, setExpandedCourses] = useState<Record<string, boolean>>({});

  // New Assignment Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [myCourses, setMyCourses] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [attachmentMode, setAttachmentMode] = useState<"link" | "file">("link");
  const [isUploadingFile, setIsUploadingFile] = useState(false);

  const [assignmentForm, setAssignmentForm] = useState({
    courseId: "",
    title: "",
    description: "",
    dueDate: "",
    maxScore: "100",
    weight: "15",
    attachmentUrl: "",
    attachmentName: "",
  });

  const fetchAssignments = () => {
    fetch("/api/assignments")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setAssignments(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAssignments();

    fetch("/api/lecturers/my-courses")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        const courses = Array.isArray(data) ? data : [];
        setMyCourses(courses);
        if (courses.length > 0) {
          setAssignmentForm((prev) => ({ ...prev, courseId: courses[0].id }));
        }
      })
      .catch(console.error);
  }, []);

  const toggleCourse = (courseId: string) => {
    setExpandedCourses((prev) => ({ ...prev, [courseId]: !prev[courseId] }));
  };

  const handleAttachmentFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingFile(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64Data = reader.result as string;
        const res = await fetch("/api/resources/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filename: file.name,
            contentType: file.type,
            base64: base64Data,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          setAssignmentForm((prev) => ({
            ...prev,
            attachmentUrl: data.url || data.path,
            attachmentName: file.name,
          }));
        } else {
          setFormError("Failed to upload attachment file.");
        }
        setIsUploadingFile(false);
      };
    } catch {
      setFormError("Error uploading attachment.");
      setIsUploadingFile(false);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!assignmentForm.courseId || !assignmentForm.title.trim() || !assignmentForm.dueDate) {
      setFormError("Please fill in all required fields (Course, Title, Due Date).");
      return;
    }

    setIsSubmitting(true);
    try {
      const finalDescription = assignmentForm.attachmentUrl.trim()
        ? `${assignmentForm.description.trim()}\n\nAttachment: [${
            assignmentForm.attachmentName.trim() || "Reference Material"
          }](${assignmentForm.attachmentUrl.trim()})`.trim()
        : assignmentForm.description.trim();

      const payload = {
        courseId: assignmentForm.courseId,
        title: assignmentForm.title.trim(),
        description: finalDescription,
        dueDate: assignmentForm.dueDate,
        maxScore: parseInt(assignmentForm.maxScore) || 100,
        weight: parseInt(assignmentForm.weight) || 15,
      };

      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setAssignmentForm({
          courseId: myCourses[0]?.id || "",
          title: "",
          description: "",
          dueDate: "",
          maxScore: "100",
          weight: "15",
          attachmentUrl: "",
          attachmentName: "",
        });
        fetchAssignments();
      } else {
        const errData = await res.json().catch(() => ({}));
        setFormError(errData.error || "Failed to create assignment.");
      }
    } catch (err: any) {
      setFormError(err.message || "Network error creating assignment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const grouped = assignments.reduce((acc, curr) => {
    if (!acc[curr.courseId]) acc[curr.courseId] = [];
    acc[curr.courseId].push(curr);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader
          overline="ACADEMIC"
          title="Grade Management"
          description="Create course assignments, inspect student submissions, and record marks."
        />

        <button
          type="button"
          onClick={() => {
            setIsModalOpen(true);
            setFormError(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] rounded-[8px] transition-colors cursor-pointer shrink-0"
        >
          <Plus size={16} strokeWidth={1.5} />
          <span>New Assignment</span>
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-32 bg-white rounded-[12px] border border-[#E7E5E4] animate-pulse"
            />
          ))}
        </div>
      ) : Object.keys(grouped).length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No assignments posted"
          description="Create your first assignment to establish deadlines and collect student work."
          actionLabel="Create Assignment"
          onAction={() => setIsModalOpen(true)}
        />
      ) : (
        <div className="space-y-4">
          {(Object.entries(grouped) as [string, any[]][]).map(([courseId, courseAssignments]) => {
            const isExpanded =
              expandedCourses[courseId] !== undefined ? expandedCourses[courseId] : true;

            return (
              <div
                key={courseId}
                className="bg-white rounded-[12px] border border-[#E7E5E4] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
              >
                <button
                  type="button"
                  onClick={() => toggleCourse(courseId)}
                  className="w-full flex items-center justify-between p-4 px-5 hover:bg-[#FAFAF9] transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] font-semibold text-[#0F766E] bg-[#F0FDFA] border border-[#0F766E]/20 px-2 py-0.5 rounded-[999px]">
                      {courseId}
                    </span>
                    <div>
                      <h3 className="text-[14px] font-semibold text-[#1C1917]">
                        {courseAssignments.length}{" "}
                        {courseAssignments.length === 1 ? "Assignment" : "Assignments"}
                      </h3>
                      <p className="text-[11px] text-[#78716C]">
                        {courseAssignments.filter((a) =>
                          (a.submissions || []).some((s: any) => s.score === null)
                        ).length}{" "}
                        with submissions waiting for review
                      </p>
                    </div>
                  </div>

                  <ChevronDown
                    size={16}
                    strokeWidth={1.5}
                    className={cn(
                      "text-[#78716C] transition-transform duration-200",
                      isExpanded && "rotate-180"
                    )}
                  />
                </button>

                {isExpanded && (
                  <div className="p-4 pt-1 border-t border-[#E7E5E4] bg-[#FAFAF9]">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-3">
                      {courseAssignments.map((assignment) => {
                        const subCount =
                          assignment._count?.submissions ||
                          (assignment.submissions || []).length;
                        const gradedSubs = (assignment.submissions || []).filter(
                          (s: any) => s.score != null
                        );
                        const avgScore =
                          gradedSubs.length > 0
                            ? Math.round(
                                gradedSubs.reduce((acc: number, curr: any) => acc + curr.score, 0) /
                                  gradedSubs.length
                              )
                            : null;
                        const parsed = parseAssignmentAttachment(assignment.description);

                        return (
                          <div
                            key={assignment.id}
                            className="p-4 bg-white rounded-[12px] border border-[#E7E5E4] shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col justify-between"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#78716C] bg-[#FAFAF9] border border-[#E7E5E4] px-1.5 py-0.5 rounded-[4px] tabular-nums">
                                  Max {assignment.maxScore} pts
                                </span>
