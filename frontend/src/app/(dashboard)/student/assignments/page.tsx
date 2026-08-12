"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  FileText,
  ExternalLink,
  Paperclip,
  Upload,
  X,
  AlertCircle,
  UserCheck
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Tabs from "@/components/ui/Tabs";
import StatusBadge from "@/components/ui/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";
import { parseAssignmentAttachment } from "@/lib/assignments";
import { cn } from "@/lib/utils";

export default function StudentAssignmentsPage() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");

  // Submission Modal State
  const [submittingAssignment, setSubmittingAssignment] = useState<any | null>(null);
  const [submissionUrl, setSubmissionUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [viewingSubmission, setViewingSubmission] = useState<any | null>(null);

  const fetchAssignments = () => {
    fetch("/api/assignments")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setAssignments(Array.isArray(data) ? data : []))
      .catch((err) => {
        console.error(err);
        setAssignments([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const handleSubmitWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submittingAssignment || !submissionUrl.trim()) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch(`/api/assignments/${submittingAssignment.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileUrl: submissionUrl.trim() }),
      });

      if (res.ok) {
        setSubmittingAssignment(null);
        setSubmissionUrl("");
        fetchAssignments();
      } else {
        const data = await res.json().catch(() => ({}));
        setSubmitError(data.error || "Failed to submit assignment.");
      }
    } catch (err: any) {
      setSubmitError(err.message || "Network error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-10 bg-[#E7E5E4]/50 rounded-[8px] w-1/3" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-[#E7E5E4]/50 rounded-[12px]" />
          ))}
        </div>
      </div>
    );
  }

  const safeAssignments = Array.isArray(assignments) ? assignments : [];
  const filteredAssignments = safeAssignments.filter((a) => {
    const sub = a.submissions?.[0];
    if (filter === "PENDING") return !sub;
    if (filter === "SUBMITTED") return !!sub && sub.score == null;
    if (filter === "GRADED") return !!sub && sub.score != null;
    return true;
  });

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <PageHeader
          overline="ACADEMIC DELIVERABLES"
          title="Assignments"
          description="Review requirements, access instructor reference material, and submit deliverables."
          className="mb-0 border-b-0 pb-0"
        />

        <Tabs
          tabs={[
            { id: "ALL", label: "All" },
            { id: "PENDING", label: "Pending" },
            { id: "SUBMITTED", label: "Submitted" },
            { id: "GRADED", label: "Graded" },
          ]}
          activeTab={filter}
          onChange={setFilter}
          variant="segmented"
        />
      </div>

      <div className="space-y-3">
        {filteredAssignments.length === 0 ? (
          <EmptyState
            title="No deliverables found"
            description={
              filter === "ALL"
                ? "No course assignments have been published yet."
                : `No assignments matching the "${filter.toLowerCase()}" filter.`
            }
          />
        ) : (
          filteredAssignments.map((a) => {
            const sub = a.submissions?.[0];
            const isGraded = sub && sub.score != null;
            const diffHours = (new Date(a.dueDate).getTime() - Date.now()) / (1000 * 60 * 60);
            const isDueSoon = diffHours <= 36 && diffHours > 0 && !sub;
            const { cleanDescription, attachment } =
              parseAssignmentAttachment(a.description);
            const attachmentUrl = attachment?.url;
            const attachmentName = attachment?.name;

            return (
              <Card key={a.id} className="p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-[12px] font-semibold text-[#0F766E]">
                        {a.courseId}
                      </span>
                      <span className="text-[#E7E5E4]">•</span>
                      <h3 className="text-[14px] font-semibold text-[#1C1917]">
                        {a.title}
                      </h3>
                      <StatusBadge
                        variant={
                          isGraded
                            ? "success"
                            : sub
                            ? "brand"
                            : isDueSoon
                            ? "warning"
                            : "neutral"
                        }
                        size="sm"
                      >
                        {isGraded
                          ? "Graded"
                          : sub
                          ? "Submitted"
                          : isDueSoon
                          ? "Due Soon"
                          : "Pending"}
                      </StatusBadge>
                      {a.isPeerReviewed && (
                        <StatusBadge variant="neutral" size="sm">
                          <UserCheck size={11} className="mr-1" /> Peer Review
                        </StatusBadge>
                      )}
                    </div>
