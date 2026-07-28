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

      {/* Grid Canvas */}
      <div className="overflow-x-auto relative">
        <div
          className={cn(
            "grid relative",
            viewMode === "day"
              ? "grid-cols-[56px_1fr] min-w-full"
              : "grid-cols-[56px_repeat(7,1fr)] min-w-[760px]"
          )}
          style={{ height: `${hours.length * pixelsPerHour}px` }}
        >
          {/* Time Legend Column */}
          <div className="border-r border-[#E7E5E4] bg-[#FAFAF9]/60 select-none">
            {hours.map((hour) => (
              <div
                key={hour}
                className="border-b border-[#E7E5E4] p-1.5 pr-2.5 text-right"
                style={{ height: `${pixelsPerHour}px` }}
              >
                <span className="text-[10px] font-medium text-[#78716C] tabular-nums">
                  {hour.toString().padStart(2, "0")}:00
                </span>
              </div>
            ))}
          </div>

          {/* Days Columns */}
          {activeDayIndices.map((dayIdx) => {
            const isToday =
              format(addDays(startDate, dayIdx), "yyyy-MM-dd") ===
              format(new Date(), "yyyy-MM-dd");

            const daySchedules = schedules.filter(
              (s) => s.dayOfWeek === (dayIdx + 1) % 7 || s.dayOfWeek === dayIdx
            );

            return (
              <div
                key={dayIdx}
                className={cn(
                  "relative border-r border-[#E7E5E4] last:border-r-0 h-full",
                  isToday && "bg-[#F0FDFA]/25"
                )}
              >
                {/* Horizontal hour lines */}
                {hours.map((hour) => (
                  <div
                    key={hour}
                    className="border-b border-[#E7E5E4] relative"
                    style={{ height: `${pixelsPerHour}px` }}
                  >
                    <div className="absolute top-1/2 inset-x-0 border-b border-dashed border-[#E7E5E4]/60" />
                  </div>
                ))}

                {/* Current Time Indicator line */}
                {isToday && nowTopPosition !== null && (
                  <div
                    className="absolute inset-x-0 z-20 pointer-events-none flex items-center"
                    style={{ top: `${nowTopPosition}px` }}
                  >
                    <div className="w-2 h-2 rounded-full bg-[#0F766E] -ml-1 ring-2 ring-white" />
                    <div className="flex-1 h-[1.5px] bg-[#0F766E]" />
                  </div>
                )}

                {/* Schedule Blocks */}
                {daySchedules.map((s) => (
                  <ScheduleBlock
                    key={s.id}
                    schedule={s}
                    startHour={8}
                    pixelsPerHour={pixelsPerHour}
                  />
                ))}

                {/* Empty day placeholder in day view */}
                {viewMode === "day" && daySchedules.length === 0 && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-[#78716C]">
                    <p className="text-[13px] font-medium text-[#1C1917]">No classes scheduled</p>
                    <p className="text-[12px] mt-0.5">Enjoy your open study day.</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
