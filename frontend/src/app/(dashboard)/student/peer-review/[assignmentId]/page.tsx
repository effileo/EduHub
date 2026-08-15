"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Send,
  Loader2,
  CheckCircle2,
  ShieldCheck,
  FileText,
  ExternalLink,
} from "lucide-react";
import RatingInput from "@/components/ui/RatingInput";
import StatusBadge from "@/components/ui/StatusBadge";
import { cn } from "@/lib/utils";

export default function PeerReviewFormPage({
  params,
}: {
  params: Promise<{ assignmentId: string }>;
}) {
  const { assignmentId } = use(params);
  const router = useRouter();

  const [reviews, setReviews] = useState<any[]>([]);
  const [activeReviewIdx, setActiveReviewIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Rubric state
  const [rubricScores, setRubricScores] = useState<Record<string, number>>({
    "Clarity of Thought": 3,
    "Technical Accuracy": 3,
    "Structure and Flow": 3,
  });
  const [feedback, setFeedback] = useState("");

  const fetchReviews = async () => {
    try {
      const res = await fetch(`/api/peer-reviews/${assignmentId}`);
      const data = res.ok ? await res.json() : [];
      setReviews(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [assignmentId]);

  const activeReview = reviews[activeReviewIdx];

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback.trim().length < 50 || !activeReview) return;
    setIsSubmitting(true);

    try {
      await fetch(`/api/peer-reviews/${assignmentId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          peerReviewAssignmentId: activeReview.id,
          rubricScores,
          feedback: feedback.trim(),
        }),
      });

      if (activeReviewIdx < reviews.length - 1) {
        setActiveReviewIdx((prev) => prev + 1);
        setFeedback("");
        setRubricScores({
          "Clarity of Thought": 3,
          "Technical Accuracy": 3,
          "Structure and Flow": 3,
        });
        await fetchReviews();
      } else {
        router.push("/student/peer-review");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center">
        <Loader2 size={24} className="animate-spin mx-auto text-[#0F766E] mb-2" />
        <p className="text-[13px] text-[#78716C]">Loading peer review tasks...</p>
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center">
        <p className="text-[14px] text-[#57534E]">No assigned submissions found for this review.</p>
        <Link
          href="/student/peer-review"
          className="inline-flex items-center gap-1.5 mt-4 text-[13px] text-[#0F766E] hover:underline"
        >
          <ArrowLeft size={14} /> Back to Peer Reviews
        </Link>
      </div>
    );
  }

  const isRequirementMet = feedback.trim().length >= 50;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      <div className="flex items-center justify-between pb-2 border-b border-[#E7E5E4]">
        <Link
          href="/student/peer-review"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#78716C] hover:text-[#1C1917] transition-colors"
        >
          <ArrowLeft size={16} strokeWidth={1.5} />
          <span>Back to Reviews</span>
        </Link>

        <div className="flex items-center gap-2">
          {reviews.map((r, idx) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setActiveReviewIdx(idx)}
              className={cn(
                "px-2.5 py-1 text-[12px] font-medium rounded-[6px] border transition-colors cursor-pointer",
                activeReviewIdx === idx
                  ? "bg-[#0F766E] text-white border-[#0F766E]"
                  : r.completed
                  ? "bg-[#F0FDF4] text-[#15803D] border-[#15803D]/20"
                  : "bg-white text-[#57534E] border-[#E7E5E4]"
              )}
            >
              Submission {idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Submission Information */}
      <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-medium text-[#78716C]">
              Submission {activeReviewIdx + 1} of {reviews.length}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#0F766E] bg-[#F0FDFA] px-2 py-0.5 rounded-[999px] border border-[#0F766E]/20">
              <ShieldCheck size={12} strokeWidth={1.5} />
              Anonymous Peer
            </span>
          </div>

          <StatusBadge
            status={activeReview?.completed ? "success" : "warning"}
            label={activeReview?.completed ? "Submitted" : "Pending Review"}
          />
        </div>

        <div className="p-4 bg-[#FAFAF9] rounded-[8px] border border-[#E7E5E4]">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <FileText size={16} strokeWidth={1.5} className="text-[#0F766E]" />
              <span className="text-[13px] font-medium text-[#1C1917]">Submitted Work</span>
            </div>
            {activeReview?.submission?.fileUrl && (
              <a
                href={activeReview.submission.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[12px] text-[#0F766E] hover:underline"
              >
                <span>Open attachment</span>
                <ExternalLink size={12} strokeWidth={1.5} />
              </a>
            )}
          </div>
          <p className="text-[13px] text-[#57534E] whitespace-pre-wrap leading-relaxed">
            {activeReview?.submission?.content || "No submission text provided."}
          </p>
        </div>
      </div>

      {/* Evaluation Rubric Form */}
      <form onSubmit={handleSubmitReview} className="space-y-5">
        <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-5">
          <div>
            <h2 className="text-[15px] font-semibold text-[#1C1917]">Rubric Criteria</h2>
            <p className="text-[12px] text-[#78716C]">
              Score each dimension from 1 (Needs improvement) to 5 (Outstanding).
            </p>
          </div>

          <div className="space-y-4 pt-2">
            {Object.keys(rubricScores).map((criterion) => (
              <div
                key={criterion}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-[#FAFAF9] rounded-[8px] border border-[#E7E5E4]"
              >
                <span className="text-[13px] font-medium text-[#1C1917]">{criterion}</span>
                <RatingInput
                  value={rubricScores[criterion]}
                  onChange={(val) =>
                    setRubricScores((prev) => ({ ...prev, [criterion]: val }))
                  }
                  max={5}
                />
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-2 border-t border-[#E7E5E4]">
            <div className="flex justify-between items-center">
              <label className="text-[13px] font-medium text-[#1C1917]">
                Written Feedback <span className="text-[#B91C1C]">*</span>
              </label>
              <span
                className={cn(
                  "text-[11px] tabular-nums",
                  isRequirementMet ? "text-[#15803D]" : "text-[#78716C]"
                )}
              >
                {feedback.trim().length} / 50 characters min
              </span>
            </div>
            <textarea
              rows={4}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Provide constructive feedback highlighting strengths and specific areas for refinement..."
              className="w-full p-3 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link
            href="/student/peer-review"
            className="px-3.5 py-2 text-[13px] font-medium text-[#57534E] hover:bg-[#F5F5F4] rounded-[8px] transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || !isRequirementMet}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-50 rounded-[8px] transition-colors cursor-pointer"
          >
            {isSubmitting ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Send size={15} strokeWidth={1.5} />
            )}
            <span>
              {activeReviewIdx < reviews.length - 1 ? "Submit & Next" : "Complete Review"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
