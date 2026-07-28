"use client";

import { useState, useEffect } from "react";
import ScheduleBlock from "./ScheduleBlock";
import { cn } from "@/lib/utils";
import { format, addDays, startOfWeek } from "date-fns";

interface WeekGridProps {
  schedules: any[];
  currentWeek: Date;
  viewMode?: "week" | "day";
  selectedDay?: number; // 0 = Mon, 6 = Sun
}

export default function WeekGrid({
  schedules,
  currentWeek,
  viewMode = "week",
  selectedDay = 0,
}: WeekGridProps) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  // 8:00 to 18:00 (10 hours)
  const hours = Array.from({ length: 11 }, (_, i) => i + 8); // 8 to 18
  const pixelsPerHour = 64;
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const startDate = startOfWeek(currentWeek, { weekStartsOn: 1 });

  // Current time position
  const currentHour = now.getHours();
  const currentMin = now.getMinutes();
  const isWithinTimeRange = currentHour >= 8 && currentHour <= 18;
  const nowTopPosition = isWithinTimeRange
    ? ((currentHour - 8) * 60 + currentMin) * (pixelsPerHour / 60)
    : null;

  const todayIndex = (now.getDay() + 6) % 7; // Mon = 0

  const activeDays = viewMode === "day" ? [days[selectedDay]] : days;
  const activeDayIndices = viewMode === "day" ? [selectedDay] : days.map((_, i) => i);

  return (
    <div className="bg-white rounded-[12px] border border-[#E7E5E4] shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col">
      {/* Sticky Header Row */}
      <div
        className={cn(
          "sticky top-0 z-20 grid border-b border-[#E7E5E4] bg-[#FAFAF9]",
          viewMode === "day"
            ? "grid-cols-[56px_1fr]"
            : "grid-cols-[56px_repeat(7,1fr)]"
        )}
      >
        <div className="p-2.5 border-r border-[#E7E5E4] text-[10px] text-[#78716C] font-medium flex items-center justify-center">
          GMT+3
        </div>

        {activeDayIndices.map((dayIdx) => {
          const date = addDays(startDate, dayIdx);
          const isToday =
            format(date, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd");

          return (
            <div
              key={dayIdx}
              className={cn(
                "p-2.5 flex items-center justify-center gap-2 border-r border-[#E7E5E4] last:border-r-0",
                isToday && "bg-[#F0FDFA]"
              )}
            >
              <span className="text-[11px] font-medium text-[#78716C] uppercase">
                {days[dayIdx]}
              </span>
              <span
                className={cn(
                  "w-6 h-6 flex items-center justify-center rounded-full text-[12px] font-semibold tabular-nums",
                  isToday
                    ? "bg-[#0F766E] text-white"
                    : "text-[#1C1917]"
                )}
              >
                {format(date, "d")}
              </span>
            </div>
          );
        })}
      </div>

