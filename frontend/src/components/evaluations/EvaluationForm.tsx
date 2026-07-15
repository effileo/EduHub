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
