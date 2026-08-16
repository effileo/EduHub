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
