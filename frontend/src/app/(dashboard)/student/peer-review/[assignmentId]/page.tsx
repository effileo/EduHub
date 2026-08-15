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
