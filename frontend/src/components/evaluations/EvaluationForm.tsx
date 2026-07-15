"use client";

import { useState } from "react";
import { ShieldCheck, Send, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import RatingInput from "@/components/ui/RatingInput";
import ProgressBar from "@/components/ui/ProgressBar";
import Card from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface EvaluationFormProps {
  courseId: string;
  onComplete: () => void;
  onCancel: () => void;
}

export default function EvaluationForm({ courseId, onComplete, onCancel }: EvaluationFormProps) {
  const [scores, setScores] = useState<Record<string, number>>({
    contentScore: 0,
    deliveryScore: 0,
    paceScore: 0,
    materialsScore: 0,
    supportScore: 0,
  });
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const categories = [
    { key: "contentScore", label: "Course Content", desc: "Relevance, clarity, and depth of the academic curriculum" },
    { key: "deliveryScore", label: "Instruction Delivery", desc: "Teaching effectiveness and student engagement" },
    { key: "paceScore", label: "Course Pace", desc: "Workload distribution and lecture progression speed" },
    { key: "materialsScore", label: "Learning Materials", desc: "Quality and usefulness of lecture slides, labs, and readings" },
    { key: "supportScore", label: "Faculty Support", desc: "Instructor responsiveness and availability during office hours" },
  ];

  const answeredCount = Object.values(scores).filter((score) => score > 0).length;
  const progressPct = Math.round((answeredCount / categories.length) * 100);
  const isFormComplete = answeredCount === categories.length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormComplete) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/evaluations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, ...scores, feedback }),
      });

      if (res.ok) {
        onComplete();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to submit evaluation");
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="p-0 overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.06)] border-[#E7E5E4]">
      {/* Sticky Progress Header */}
      <div className="sticky top-0 z-20 bg-white border-b border-[#E7E5E4] p-4 px-6">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div>
            <h2 className="text-[16px] font-semibold text-[#1C1917]">
              Course Evaluation: {courseId}
            </h2>
            <p className="text-[12px] text-[#78716C]">
              {answeredCount} of {categories.length} criteria rated
            </p>
          </div>

          <span className="text-[12px] font-semibold text-[#0F766E] tabular-nums">
            {progressPct}%
          </span>
        </div>
        <ProgressBar value={progressPct} size="sm" variant="brand" />
      </div>

      {/* Slim Anonymity Notice */}
      <div className="p-3 px-6 bg-[#F0FDFA] border-b border-[#CCFBF1] flex items-center gap-2.5 text-[12px] text-[#0F766E]">
        <ShieldCheck size={16} strokeWidth={1.5} className="shrink-0" />
        <span>
          Anonymous submission: Your user identity is never tied to these ratings or comments.
        </span>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {error && (
          <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-[8px] flex items-center gap-2 text-[12px] text-[#B91C1C]">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        {/* Rating Categories */}
        <div className="space-y-4">
          {categories.map((cat, idx) => (
            <div
              key={cat.key}
              className="p-4 bg-[#FAFAF9] border border-[#E7E5E4] rounded-[8px] space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-medium text-[#78716C] uppercase tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="text-[13px] font-semibold text-[#1C1917]">
                      {cat.label}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#57534E] mt-0.5">
                    {cat.desc}
                  </p>
                </div>

                {scores[cat.key] > 0 && (
                  <span className="text-[12px] font-medium text-[#0F766E] tabular-nums">
                    Score: {scores[cat.key]}/5
                  </span>
                )}
              </div>

              <RatingInput
                value={scores[cat.key]}
                onChange={(score) =>
                  setScores((prev) => ({ ...prev, [cat.key]: score }))
                }
                type="segmented"
                minLabel="1: Needs improvement"
                maxLabel="5: Outstanding"
              />
            </div>
          ))}
        </div>

        {/* Optional Comments */}
        <div className="space-y-1.5 pt-2 border-t border-[#E7E5E4]">
          <label className="text-[13px] font-semibold text-[#1C1917]">
            Written Feedback (Optional)
          </label>
          <p className="text-[12px] text-[#78716C]">
            Provide constructive comments or suggestions for the faculty instructor.
          </p>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            rows={3}
            placeholder="Share specific aspects that went well or areas that could be improved..."
            className="w-full p-3 text-[13px] rounded-[8px] border border-[#E7E5E4] bg-white outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 transition-all placeholder:text-[#78716C]"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E7E5E4]">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="btn-secondary h-9 px-4 text-xs"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!isFormComplete || isSubmitting}
            className="btn-primary h-9 px-4 text-xs"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Send size={14} strokeWidth={1.5} />
                <span>Submit Evaluation</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Card>
  );
}
