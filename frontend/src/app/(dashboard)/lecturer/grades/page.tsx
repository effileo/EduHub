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
                                <span className="text-[11px] text-[#78716C] tabular-nums flex items-center gap-1">
                                  <Calendar size={11} strokeWidth={1.5} />
                                  {new Date(assignment.dueDate).toLocaleDateString()}
                                </span>
                              </div>

                              <h4 className="text-[14px] font-semibold text-[#1C1917] mb-1.5 leading-snug">
                                {assignment.title}
                              </h4>
                              <p className="text-[12px] text-[#57534E] line-clamp-2 leading-relaxed mb-3">
                                {parsed.cleanDescription || "No description provided."}
                              </p>

                              {parsed.attachment && (
                                <div className="mb-3">
                                  <a
                                    href={parsed.attachment.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 text-[11px] text-[#0F766E] bg-[#F0FDFA] border border-[#0F766E]/20 px-2 py-0.5 rounded-[6px] hover:underline"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <Paperclip size={11} strokeWidth={1.5} />
                                    <span className="truncate max-w-[160px]">
                                      {parsed.attachment.name}
                                    </span>
                                    <ExternalLink size={10} strokeWidth={1.5} />
                                  </a>
                                </div>
                              )}
                            </div>

                            <div className="pt-3 border-t border-[#E7E5E4] flex items-center justify-between text-[12px]">
                              <span className="text-[#78716C] tabular-nums">
                                <strong className="text-[#1C1917]">{subCount}</strong> submissions
                                {avgScore !== null && (
                                  <span className="ml-1.5 text-[#15803D]">Avg: {avgScore}</span>
                                )}
                              </span>

                              <Link
                                href={`/lecturer/grades/${assignment.id}`}
                                className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0F766E] hover:underline"
                              >
                                <span>Grade</span>
                                <ArrowRight size={13} strokeWidth={1.5} />
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* NEW ASSIGNMENT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/40 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-lg rounded-[12px] p-6 shadow-lg border border-[#E7E5E4] space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
              <div>
                <h3 className="text-[16px] font-semibold text-[#1C1917]">New Assignment</h3>
                <p className="text-[12px] text-[#78716C]">
                  Configure assignment prompt, due date, and attachments.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-[6px] text-[#78716C] hover:bg-[#F5F5F4] transition-colors cursor-pointer"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-[#FEF2F2] border border-[#B91C1C]/20 rounded-[8px] text-[#B91C1C] text-[12px] flex items-center gap-2">
                <AlertCircle size={14} className="shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateAssignment} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">Course</label>
                <select
                  value={assignmentForm.courseId}
                  onChange={(e) =>
                    setAssignmentForm({ ...assignmentForm, courseId: e.target.value })
                  }
                  required
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                >
                  {myCourses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id}: {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">Assignment Title</label>
                <input
                  type="text"
                  required
                  value={assignmentForm.title}
                  onChange={(e) =>
                    setAssignmentForm({ ...assignmentForm, title: e.target.value })
                  }
                  placeholder="e.g. Assignment 1: Tree Traversal and Balancing"
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">
                  Description / Prompt
                </label>
                <textarea
                  rows={3}
                  value={assignmentForm.description}
                  onChange={(e) =>
                    setAssignmentForm({ ...assignmentForm, description: e.target.value })
                  }
                  placeholder="Provide instructions, rubric expectations, or submission guidelines..."
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                />
              </div>

              {/* ATTACHMENT SECTION (LINK OR FILE) */}
              <div className="space-y-2 pt-2 border-t border-[#E7E5E4]">
                <div className="flex items-center justify-between">
                  <label className="text-[12px] font-medium text-[#57534E] flex items-center gap-1.5">
                    <Paperclip size={13} strokeWidth={1.5} className="text-[#0F766E]" />
                    <span>Attachment / Reference (Optional)</span>
                  </label>
                  <div className="flex bg-[#FAFAF9] p-0.5 rounded-[6px] border border-[#E7E5E4]">
                    <button
                      type="button"
                      onClick={() => setAttachmentMode("link")}
                      className={cn(
                        "px-2 py-0.5 text-[11px] font-medium rounded-[4px] transition-colors cursor-pointer",
                        attachmentMode === "link"
                          ? "bg-white text-[#0F766E] shadow-xs"
                          : "text-[#78716C]"
                      )}
                    >
                      Web Link
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttachmentMode("file")}
                      className={cn(
                        "px-2 py-0.5 text-[11px] font-medium rounded-[4px] transition-colors cursor-pointer",
                        attachmentMode === "file"
                          ? "bg-white text-[#0F766E] shadow-xs"
                          : "text-[#78716C]"
                      )}
                    >
                      Upload File
                    </button>
                  </div>
                </div>

                {attachmentMode === "link" ? (
                  <div className="relative">
                    <Link2
                      size={15}
                      strokeWidth={1.5}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#78716C]"
                    />
                    <input
                      type="url"
                      value={assignmentForm.attachmentUrl}
                      onChange={(e) =>
                        setAssignmentForm({ ...assignmentForm, attachmentUrl: e.target.value })
                      }
                      placeholder="https://example.com/spec.pdf or repo URL"
                      className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                    />
                  </div>
                ) : (
                  <div>
                    {assignmentForm.attachmentUrl ? (
                      <div className="p-2.5 bg-[#FAFAF9] border border-[#E7E5E4] rounded-[8px] flex items-center justify-between">
                        <div className="flex items-center gap-2 truncate text-[12px]">
                          <FileText size={15} strokeWidth={1.5} className="text-[#0F766E] shrink-0" />
                          <span className="font-medium text-[#1C1917] truncate">
                            {assignmentForm.attachmentName || "Attached Document"}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setAssignmentForm({
                              ...assignmentForm,
                              attachmentUrl: "",
                              attachmentName: "",
                            })
                          }
                          className="text-[#B91C1C] p-1 rounded-[4px] hover:bg-[#FEF2F2] cursor-pointer"
                        >
                          <Trash2 size={13} strokeWidth={1.5} />
                        </button>
                      </div>
                    ) : (
                      <label className="border border-dashed border-[#E7E5E4] hover:border-[#0F766E] bg-[#FAFAF9] rounded-[8px] p-3 flex flex-col items-center justify-center cursor-pointer transition-colors text-center">
                        {isUploadingFile ? (
                          <div className="flex items-center gap-2 text-[12px] font-medium text-[#0F766E]">
                            <Loader2 size={14} className="animate-spin" />
                            <span>Uploading file...</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-[12px] text-[#57534E]">
                            <FileUp size={15} strokeWidth={1.5} className="text-[#0F766E]" />
                            <span>Choose PDF, slides or document to attach</span>
                          </div>
                        )}
                        <input
                          type="file"
                          className="hidden"
                          onChange={handleAttachmentFileSelect}
                        />
                      </label>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="text-[12px] font-medium text-[#57534E]">Due Date</label>
                  <input
                    type="date"
                    required
                    value={assignmentForm.dueDate}
                    onChange={(e) =>
                      setAssignmentForm({ ...assignmentForm, dueDate: e.target.value })
                    }
                    className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[12px] font-medium text-[#57534E]">Max Score</label>
                  <input
                    type="number"
                    min="1"
                    value={assignmentForm.maxScore}
                    onChange={(e) =>
                      setAssignmentForm({ ...assignmentForm, maxScore: e.target.value })
                    }
                    className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E7E5E4]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 text-[13px] font-medium text-[#57534E] hover:bg-[#F5F5F4] rounded-[8px] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-50 rounded-[8px] transition-colors cursor-pointer"
                >
                  {isSubmitting && <Loader2 size={13} className="animate-spin" />}
                  <span>Publish Assignment</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
