"use client";

import { useState, useEffect, use } from "react";
import {
  ArrowLeft,
  Users,
  AlertCircle,
  TrendingUp,
  ShieldCheck,
  Loader2,
  Search,
  Download,
  Info,
} from "lucide-react";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import StatTile from "@/components/ui/StatTile";
import StatusBadge from "@/components/ui/StatusBadge";
import Avatar from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

export default function PeerReviewResultsPage({
  params,
}: {
  params: Promise<{ assignmentId: string }>;
}) {
  const { assignmentId } = use(params);

  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetch(`/api/peer-reviews/${assignmentId}/results`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setResults(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [assignmentId]);

  if (loading) {
    return (
      <div className="py-16 text-center">
        <Loader2 size={24} className="animate-spin mx-auto text-[#0F766E] mb-2" />
        <p className="text-[13px] text-[#78716C]">Analyzing peer evaluations...</p>
      </div>
    );
  }

  const completionRate =
    results.length > 0
      ? Math.round(
          (results.filter((r) => r.count > 0).length / results.length) * 100
        )
      : 0;

  const outlierCount = results.reduce((acc, curr) => acc + (curr.outliers || 0), 0);

  const filteredResults = results.filter((r) =>
    r.student?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b border-[#E7E5E4]">
        <div>
          <Link
            href="/lecturer/grades"
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#78716C] hover:text-[#1C1917] transition-colors mb-2"
          >
            <ArrowLeft size={14} strokeWidth={1.5} />
            <span>Back to Assignments</span>
          </Link>
          <PageHeader
            overline="ANALYTICS"
            title="Peer Review Distribution"
            description="Aggregated double-blind student evaluations, completion rates, and outlier detections."
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#1C1917] bg-white hover:bg-[#F5F5F4] border border-[#E7E5E4] rounded-[8px] transition-colors cursor-pointer"
          >
            <Download size={14} strokeWidth={1.5} />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* KPI TILES */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatTile
          label="Total Participants"
          value={results.length}
          trend={results.length > 0 ? "Assigned students" : undefined}
          emptyText="No assigned reviewers"
        />

        <StatTile
          label="Review Completion"
          value={results.length > 0 ? `${completionRate}%` : undefined}
          trend={completionRate >= 90 ? "Target met (90%+)" : "Pending completion"}
