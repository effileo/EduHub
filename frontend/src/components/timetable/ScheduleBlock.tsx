"use client";

import React, { useState } from "react";
import { Clock, MapPin, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ScheduleTint {
  bg: string;
  text: string;
  border: string;
  badgeBg: string;
}

export const TINT_PALETTE: ScheduleTint[] = [
  { bg: "bg-[#F0FDFA]", text: "text-[#0F766E]", border: "border-l-[#0F766E]", badgeBg: "bg-[#CCFBF1]" },
  { bg: "bg-[#F0F9FF]", text: "text-[#0369A1]", border: "border-l-[#0284C7]", badgeBg: "bg-[#E0F2FE]" },
  { bg: "bg-[#EEF2FF]", text: "text-[#4338CA]", border: "border-l-[#4F46E5]", badgeBg: "bg-[#E0E7FF]" },
  { bg: "bg-[#FFFBEB]", text: "text-[#B45309]", border: "border-l-[#D97706]", badgeBg: "bg-[#FEF3C7]" },
  { bg: "bg-[#F0FDF4]", text: "text-[#15803D]", border: "border-l-[#16A34A]", badgeBg: "bg-[#DCFCE7]" },
  { bg: "bg-[#F8FAFC]", text: "text-[#334155]", border: "border-l-[#64748B]", badgeBg: "bg-[#F1F5F9]" },
];

export function getCourseTint(courseId: string): ScheduleTint {
  let hash = 0;
  for (let i = 0; i < courseId.length; i++) {
    hash = courseId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return TINT_PALETTE[Math.abs(hash) % TINT_PALETTE.length];
}

interface ScheduleBlockProps {
  schedule: any;
  startHour?: number;
  pixelsPerHour?: number;
}

export default function ScheduleBlock({
  schedule,
  startHour = 8,
  pixelsPerHour = 64,
}: ScheduleBlockProps) {
  const [isHovered, setIsHovered] = useState(false);

  const startH = parseInt(schedule.startTime.split(":")[0]);
  const startM = parseInt(schedule.startTime.split(":")[1]);
  const endH = parseInt(schedule.endTime.split(":")[0]);
  const endM = parseInt(schedule.endTime.split(":")[1]);

  const startTotalMin = (startH - startHour) * 60 + startM;
  const durationMin = (endH - startH) * 60 + (endM - startM);

  const pixelsPerMin = pixelsPerHour / 60;
  const top = Math.max(0, startTotalMin * pixelsPerMin);
  const height = Math.max(28, durationMin * pixelsPerMin);

  const tint = getCourseTint(schedule.courseId || "");

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "absolute inset-x-1 rounded-[6px] p-2 overflow-hidden transition-all duration-150 cursor-pointer z-10 border-l-[3px]",
        tint.bg,
        tint.border,
        isHovered && "ring-1 ring-[#E7E5E4] shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
      )}
      style={{
        top: `${top}px`,
        height: `${height}px`,
      }}
    >
      <div className="flex flex-col h-full justify-between">
        <div>
          <div className="flex items-center justify-between gap-1">
            <span className={cn("text-[11px] font-semibold truncate leading-tight", tint.text)}>
              {schedule.courseId}
            </span>
          </div>
          <p className="text-[10px] text-[#57534E] truncate mt-0.5">
            {schedule.course?.name || "Lecture"}
          </p>
        </div>

        <div className="text-[10px] text-[#78716C] flex items-center justify-between gap-1 tabular-nums pt-0.5 border-t border-black/[0.04]">
          <span>{schedule.startTime}</span>
          <span className="truncate">{schedule.room || "Room 101"}</span>
        </div>
      </div>
    </div>
  );
}
