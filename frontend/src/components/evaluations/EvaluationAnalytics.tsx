"use client";

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { ShieldCheck, MessageSquare } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";
import { cn } from "@/lib/utils";

interface EvaluationAnalyticsProps {
  data: any;
  courseId: string;
}

export default function EvaluationAnalytics({
  data,
  courseId,
}: EvaluationAnalyticsProps) {
  if (data.protected) {
    return (
      <div className="bg-white rounded-[12px] border border-[#E7E5E4] min-h-[360px] flex flex-col items-center justify-center text-center p-8 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="max-w-md space-y-4">
          <div className="w-12 h-12 bg-[#FFFBEB] text-[#B45309] border border-[#B45309]/20 rounded-[8px] flex items-center justify-center mx-auto">
            <ShieldCheck size={24} strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="text-[18px] font-semibold text-[#1C1917]">
              Anonymity Shield Active
            </h3>
            <p className="text-[13px] text-[#57534E] mt-1.5 leading-relaxed">
              To preserve student privacy, evaluation analytics are only released once a minimum threshold of{" "}
              <strong className="text-[#1C1917]">5 responses</strong> is recorded.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 bg-[#FAFAF9] px-3 py-1.5 rounded-[999px] border border-[#E7E5E4] text-[12px]">
            <span className="text-[#78716C]">Current Submissions:</span>
            <span className="font-semibold text-[#1C1917] tabular-nums">
              {data.count} / 5
            </span>
          </div>
        </div>
      </div>
    );
  }

  const radarData = [
    { subject: "Content", score: data.averages?.Content || 0, fullMark: 5 },
    { subject: "Delivery", score: data.averages?.Delivery || 0, fullMark: 5 },
    { subject: "Pace", score: data.averages?.Pace || 0, fullMark: 5 },
    { subject: "Materials", score: data.averages?.Materials || 0, fullMark: 5 },
    { subject: "Support", score: data.averages?.Support || 0, fullMark: 5 },
  ];

  const barData = Object.entries(data.distribution || {}).map(([score, count]) => ({
    name: `${score} Stars`,
    count: count as number,
  }));

  return (
    <div className="space-y-6">
      {/* 5 CATEGORY METRIC CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {radarData.map((cat) => (
          <div
            key={cat.subject}
            className="p-4 bg-white rounded-[12px] border border-[#E7E5E4] shadow-[0_1px_2px_rgba(0,0,0,0.04)] text-center space-y-1"
          >
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#78716C]">
              {cat.subject}
            </p>
            <p className="text-[22px] font-semibold text-[#1C1917] tabular-nums">
