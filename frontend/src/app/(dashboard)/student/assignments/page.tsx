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

                    {cleanDescription && (
                      <p className="text-[13px] text-[#57534E] line-clamp-2 leading-relaxed">
                        {cleanDescription}
                      </p>
                    )}

                    {attachmentUrl && (
                      <div className="mt-2">
                        <a
                          href={attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] text-[11px] font-medium bg-[#F0FDFA] text-[#0F766E] border border-[#CCFBF1] hover:underline"
                        >
                          <Paperclip size={11} />
                          <span>Reference: {attachmentName}</span>
                          <ExternalLink size={11} />
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-1 shrink-0 pt-1">
                    <span
                      className={cn(
                        "text-[12px] tabular-nums font-medium",
                        isDueSoon ? "text-[#B45309]" : "text-[#78716C]"
                      )}
                    >
                      Due {new Date(a.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>

                    {isGraded ? (
                      <span className="text-[15px] font-semibold text-[#0F766E] tabular-nums mt-0.5">
                        {sub.score} / {a.maxScore}
                      </span>
                    ) : sub ? (
                      <button
                        onClick={() => setViewingSubmission({ assignment: a, submission: sub })}
                        className="btn-secondary h-7 px-2.5 text-xs mt-1"
                      >
                        View Submission
                      </button>
                    ) : (
                      <button
                        onClick={() => setSubmittingAssignment(a)}
                        className="btn-primary h-7 px-2.5 text-xs mt-1"
                      >
                        <Upload size={12} strokeWidth={1.5} />
                        <span>Submit Work</span>
                      </button>
                    )}
                  </div>
                </div>

                {sub?.feedback && (
                  <div className="p-2.5 bg-[#F5F5F4] border border-[#E7E5E4] rounded-[6px] text-[12px] text-[#57534E]">
                    <span className="font-semibold text-[#1C1917]">Faculty feedback: </span>
                    {sub.feedback}
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>

      {/* Submit Assignment Modal */}
      {submittingAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#0F1412]/30 backdrop-blur-[2px]"
            onClick={() => !isSubmitting && setSubmittingAssignment(null)}
          />

          <div className="relative w-full max-w-md bg-white rounded-[12px] border border-[#E7E5E4] p-6 shadow-[0_16px_36px_rgba(0,0,0,0.12)] z-10 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-[16px] font-semibold text-[#1C1917] mb-1">
              Submit Deliverable
            </h3>
            <p className="text-[12px] text-[#57534E] mb-4">
              {submittingAssignment.title} ({submittingAssignment.courseId})
            </p>

            {submitError && (
              <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-[8px] flex items-center gap-2 text-[12px] text-[#B91C1C] mb-4">
                <AlertCircle size={15} />
                <span>{submitError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitWork} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[12px] font-semibold text-[#1C1917]">
                  Work URL / Document / Repository
                </label>
                <input
                  type="url"
                  required
                  value={submissionUrl}
                  onChange={(e) => setSubmissionUrl(e.target.value)}
                  placeholder="https://github.com/... or https://docs.google.com/..."
                  className="w-full h-9 px-3 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E7E5E4]">
                <button
                  type="button"
                  onClick={() => setSubmittingAssignment(null)}
                  disabled={isSubmitting}
                  className="btn-secondary h-8 px-3 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !submissionUrl.trim()}
                  className="btn-primary h-8 px-3 text-xs"
                >
                  {isSubmitting ? "Submitting..." : "Submit Deliverable"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Submission Modal */}
      {viewingSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#0F1412]/30 backdrop-blur-[2px]"
            onClick={() => setViewingSubmission(null)}
          />

          <div className="relative w-full max-w-md bg-white rounded-[12px] border border-[#E7E5E4] p-6 shadow-[0_16px_36px_rgba(0,0,0,0.12)] z-10 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-[16px] font-semibold text-[#1C1917] mb-1">
              Submission Details
            </h3>
            <p className="text-[12px] text-[#57534E] mb-4">
              {viewingSubmission.assignment.title}
            </p>

            <div className="space-y-3">
              <div className="p-3 bg-[#FAFAF9] border border-[#E7E5E4] rounded-[8px] space-y-1">
                <span className="text-[11px] font-medium text-[#78716C] uppercase">
                  Submitted Link
                </span>
                <a
                  href={viewingSubmission.submission.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[13px] font-medium text-[#0F766E] hover:underline flex items-center gap-1.5 break-all"
                >
                  <span>{viewingSubmission.submission.fileUrl}</span>
                  <ExternalLink size={13} className="shrink-0" />
                </a>
              </div>

              <div className="flex items-center justify-between text-[12px] text-[#78716C]">
                <span>Submitted at:</span>
                <span className="tabular-nums">
                  {new Date(viewingSubmission.submission.createdAt).toLocaleString()}
                </span>
              </div>

              <div className="flex items-center justify-end pt-2 border-t border-[#E7E5E4]">
                <button
                  type="button"
                  onClick={() => setViewingSubmission(null)}
                  className="btn-secondary h-8 px-3 text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
