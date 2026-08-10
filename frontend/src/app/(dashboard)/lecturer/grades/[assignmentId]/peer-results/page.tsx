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
          emptyText="No reviews submitted"
        />

        <StatTile
          label="Outlier Flags"
          value={outlierCount}
          trend={outlierCount > 0 ? "Deviations > 1.5x IQR" : "Zero statistical anomalies"}
          emptyText="No anomalies detected"
        />
      </div>

      {/* RESULTS TABLE */}
      <div className="bg-white rounded-[12px] border border-[#E7E5E4] shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden space-y-3 p-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-2 border-b border-[#E7E5E4]">
          <h3 className="text-[14px] font-semibold text-[#1C1917]">
            Individual Student Summary
          </h3>

          <div className="relative w-full sm:w-60">
            <Search
              size={14}
              strokeWidth={1.5}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#78716C]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student..."
              className="w-full pl-8 pr-3 py-1 text-[12px] bg-white border border-[#E7E5E4] rounded-[6px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E7E5E4] text-[11px] font-medium text-[#78716C] uppercase tracking-wider">
                <th className="py-2.5 px-3">Student</th>
                <th className="py-2.5 px-3 text-center">Avg Peer Score</th>
                <th className="py-2.5 px-3 text-center">Reviews Completed</th>
                <th className="py-2.5 px-3 text-center">Outlier Flag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E5E4]">
              {filteredResults.map((res, idx) => (
                <tr
                  key={idx}
                  className={cn(
                    "hover:bg-[#FAFAF9] transition-colors",
                    res.outliers > 0 ? "bg-[#FFFBEB]/40" : ""
                  )}
                >
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={res.student?.name || "Student"} src={res.student?.avatar} size="sm" />
                      <div>
                        <p className="font-semibold text-[#1C1917]">{res.student?.name}</p>
                        <p className="text-[11px] text-[#78716C] font-mono">
                          ID: {res.student?.id?.slice(-6)?.toUpperCase()}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-3 text-center">
                    {res.avgScore !== null ? (
                      <span className="font-semibold text-[#1C1917] tabular-nums">
                        {res.avgScore} / 100
                      </span>
                    ) : (
                      <span className="text-[#78716C] italic text-[12px]">Pending</span>
                    )}
                  </td>

                  <td className="py-3 px-3 text-center tabular-nums text-[#57534E]">
                    {res.count} received
                  </td>

                  <td className="py-3 px-3 text-center">
                    {res.outliers > 0 ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B45309] bg-[#FFFBEB] border border-[#B45309]/20 px-2 py-0.5 rounded-[999px]">
                        <AlertCircle size={11} strokeWidth={1.5} />
                        {res.outliers} flagged
                      </span>
                    ) : (
                      <span className="text-[#15803D] text-[12px] font-medium">Normal</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-3 bg-[#FAFAF9] rounded-[6px] border border-[#E7E5E4] flex items-center gap-2 text-[12px] text-[#78716C]">
          <Info size={14} strokeWidth={1.5} className="shrink-0 text-[#0F766E]" />
          <span>
            Outliers are automatically flagged when a peer review score deviates significantly from the median.
          </span>
        </div>
      </div>
    </div>
  );
}
