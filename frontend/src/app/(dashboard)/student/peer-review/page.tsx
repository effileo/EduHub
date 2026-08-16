"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ClipboardCheck,
  ArrowRight,
  Clock,
  CheckCircle2,
  Users,
  Target,
  ShieldCheck,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import ProgressBar from "@/components/ui/ProgressBar";
import StatusBadge from "@/components/ui/StatusBadge";
import { cn } from "@/lib/utils";

export default function StudentPeerReviewPage() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [peerReviews, setPeerReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/assignments").then((res) => (res.ok ? res.json() : [])).catch(() => []),
      fetch("/api/peer-reviews").then((res) => (res.ok ? res.json() : [])).catch(() => []),
    ])
      .then(([assignmentsData, reviewsData]) => {
        setAssignments(
          (Array.isArray(assignmentsData) ? assignmentsData : []).filter(
            (a: any) => a.isPeerReviewed
          )
        );
        setPeerReviews(Array.isArray(reviewsData) ? reviewsData : []);
      })
      .finally(() => setLoading(false));
  }, []);

  const activeReviews = assignments.filter((a) =>
    peerReviews.some((p) => p.submission?.assignmentId === a.id)
  );

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        overline="ACADEMIC"
        title="Peer Review"
        description="Provide double-blind peer feedback to fellow students using standard evaluation rubrics."
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-44 bg-white rounded-[12px] border border-[#E7E5E4] p-5 animate-pulse"
            />
          ))}
        </div>
      ) : activeReviews.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No pending reviews"
          description="You currently have no assigned peer submissions waiting for evaluation."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeReviews.map((a, i) => {
            const assignedForThis = peerReviews.filter(
              (p) => p.submission?.assignmentId === a.id
            );
            const completedCount = assignedForThis.filter((p) => p.completed).length;
            const totalRequired = Math.max(assignedForThis.length, a.reviewsRequired || 2);
            const isCompleted = completedCount >= totalRequired && totalRequired > 0;
            const progress = totalRequired > 0 ? (completedCount / totalRequired) * 100 : 0;

            return (
              <div
                key={a.id}
                className="bg-white rounded-[12px] border border-[#E7E5E4] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-[999px] text-[11px] font-medium bg-[#FAFAF9] text-[#57534E] border border-[#E7E5E4]">
                      {a.courseId}
                    </span>
                    <StatusBadge
                      status={isCompleted ? "success" : "warning"}
                      label={isCompleted ? "Completed" : "In Progress"}
                    />
                  </div>

                  <h3 className="text-[15px] font-semibold text-[#1C1917] mb-2 leading-snug">
                    {a.title}
                  </h3>

                  <div className="space-y-2 my-4">
                    <div className="flex justify-between items-center text-[12px]">
                      <span className="text-[#78716C]">Reviews completed</span>
                      <span className="font-medium text-[#1C1917] tabular-nums">
                        {completedCount} / {totalRequired}
                      </span>
                    </div>
                    <ProgressBar
                      value={progress}
                      variant={isCompleted ? "success" : "brand"}
                      size="sm"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E7E5E4] flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[12px] text-[#78716C]">
                    <ShieldCheck size={14} strokeWidth={1.5} className="text-[#0F766E]" />
                    <span>Double-blind review</span>
                  </div>

                  <Link
                    href={`/student/peer-review/${a.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-[#1C1917] bg-[#FAFAF9] hover:bg-[#F5F5F4] border border-[#E7E5E4] rounded-[8px] transition-colors"
                  >
                    <span>{isCompleted ? "View Feedback" : "Review Submissions"}</span>
                    <ArrowRight size={14} strokeWidth={1.5} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
