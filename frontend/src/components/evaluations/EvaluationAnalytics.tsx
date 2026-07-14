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
              {cat.score.toFixed(1)}
            </p>
            <p className="text-[10px] text-[#78716C]">out of 5.0</p>
          </div>
        ))}
      </div>

      {/* RADAR & OVERALL SCORE */}
      <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="md:w-1/3 space-y-4">
            <div>
              <h3 className="text-[16px] font-semibold text-[#1C1917]">
                Instructional Dimensions
              </h3>
              <p className="text-[13px] text-[#57534E] mt-1 leading-relaxed">
                Breakdown of instructional clarity, pace, materials, and student support.
              </p>
            </div>

            <div className="p-4 bg-[#F0FDFA] rounded-[8px] border border-[#0F766E]/20 space-y-1">
              <span className="text-[11px] font-medium text-[#0F766E] uppercase tracking-wider">
                Overall Course Rating
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-[32px] font-semibold text-[#0F766E] tabular-nums">
                  {data.overallAverage || "0.0"}
                </span>
                <span className="text-[13px] text-[#78716C]">/ 5.0</span>
              </div>
            </div>
          </div>

          <div className="md:w-2/3 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                <PolarGrid stroke="#E7E5E4" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: "#57534E", fontSize: 11, fontWeight: 500 }}
                />
                <PolarRadiusAxis angle={30} domain={[0, 5]} tick={false} axisLine={false} />
                <Radar
                  name="Score"
                  dataKey="score"
                  stroke="#0F766E"
                  fill="#0F766E"
                  fillOpacity={0.2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* COMMENTS / QUALITATIVE FEEDBACK */}
      {Array.isArray(data.comments) && data.comments.length > 0 && (
        <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-[#E7E5E4]">
            <MessageSquare size={16} strokeWidth={1.5} className="text-[#0F766E]" />
            <h3 className="text-[14px] font-semibold text-[#1C1917]">
              Anonymous Student Feedback
            </h3>
          </div>

          <div className="space-y-2.5">
            {data.comments.map((comment: string, i: number) => (
              <div
                key={i}
                className="p-3 bg-[#FAFAF9] rounded-[8px] border border-[#E7E5E4] text-[13px] text-[#57534E] leading-relaxed"
              >
                "{comment}"
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
