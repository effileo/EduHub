"use client";

import { useState, useEffect } from "react";
import WeekGrid from "@/components/timetable/WeekGrid";
import {
  Calendar,
  Download,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Loader2,
  BookOpen,
} from "lucide-react";
import { format, addDays, startOfWeek, subWeeks, addWeeks } from "date-fns";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Tabs from "@/components/ui/Tabs";
import EmptyState from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";

export default function StudentTimetablePage() {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [deadlines, setDeadlines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [viewMode, setViewMode] = useState<"week" | "day">("week");
  const [selectedDay, setSelectedDay] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [schedRes, assignRes] = await Promise.all([
          fetch("/api/schedules"),
          fetch("/api/assignments"),
        ]);
        const schedData = schedRes.ok ? await schedRes.json() : [];
        const assignData = assignRes.ok ? await assignRes.json() : [];
        setSchedules(Array.isArray(schedData) ? schedData : []);
        setDeadlines(Array.isArray(assignData) ? assignData : []);
      } catch (err) {
        console.error(err);
        setSchedules([]);
        setDeadlines([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const startDate = startOfWeek(currentWeek, { weekStartsOn: 1 });
  const endDate = addDays(startDate, 6);

  const handleExport = () => {
    window.location.href = "/api/schedules/export";
  };

  const todayIndex = (new Date().getDay() + 6) % 7; // Mon = 0
  const todayClasses = schedules
    .filter((s) => s.dayOfWeek === (new Date().getDay() + 6) % 7)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-[#E7E5E4]/50 rounded-[8px] w-1/3" />
        <div className="h-[480px] bg-[#E7E5E4]/50 rounded-[12px] w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        overline="ACADEMIC CALENDAR"
        title="Class Timetable"
        description="Weekly course lectures, lab schedules, and recurring academic sessions."
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              className="btn-secondary h-9 px-3 text-xs"
            >
              <Download size={14} strokeWidth={1.5} />
              <span>Export .ics</span>
            </button>
          </div>
        }
      />

      {/* Control Bar: Week Navigation + Day/Week Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-white border border-[#E7E5E4] rounded-[12px] shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentWeek((prev) => subWeeks(prev, 1))}
            className="w-8 h-8 flex items-center justify-center rounded-[6px] border border-[#E7E5E4] hover:bg-[#F5F5F4] text-[#57534E] transition-colors"
            aria-label="Previous week"
          >
            <ChevronLeft size={16} strokeWidth={1.5} />
          </button>

          <span className="text-[13px] font-semibold text-[#1C1917] px-2 tabular-nums">
            {format(startDate, "MMM d")} – {format(endDate, "MMM d, yyyy")}
          </span>

          <button
            onClick={() => setCurrentWeek((prev) => addWeeks(prev, 1))}
            className="w-8 h-8 flex items-center justify-center rounded-[6px] border border-[#E7E5E4] hover:bg-[#F5F5F4] text-[#57534E] transition-colors"
            aria-label="Next week"
          >
            <ChevronRight size={16} strokeWidth={1.5} />
          </button>

          <button
            onClick={() => {
              setCurrentWeek(new Date());
              setSelectedDay(todayIndex);
            }}
            className="btn-ghost h-8 px-2.5 text-xs text-[#0F766E]"
          >
            Today
          </button>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Tabs
            tabs={[
              { id: "week", label: "Week View" },
              { id: "day", label: "Day View" },
            ]}
            activeTab={viewMode}
            onChange={(id) => setViewMode(id as "week" | "day")}
            variant="segmented"
          />
        </div>
      </div>

      {/* Timetable Calendar Grid */}
      <WeekGrid
        schedules={schedules}
        currentWeek={currentWeek}
        viewMode={viewMode}
        selectedDay={selectedDay}
      />

      {/* Today's Lectures Summary */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between pb-2.5 border-b border-[#E7E5E4]">
          <h2 className="text-[14px] font-semibold text-[#1C1917]">
            Today's Scheduled Sessions
          </h2>
          <span className="text-[12px] text-[#78716C] tabular-nums">
            {todayClasses.length} class{todayClasses.length === 1 ? "" : "es"}
          </span>
        </div>

        {todayClasses.length === 0 ? (
          <p className="text-[13px] text-[#57534E] py-2">
            No lectures or lab sessions scheduled for today.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
            {todayClasses.map((s) => (
              <div
                key={s.id}
                className="p-3 rounded-[8px] border border-[#E7E5E4] bg-[#FAFAF9] flex items-start gap-3"
              >
                <div className="w-8 h-8 rounded-[6px] bg-white border border-[#E7E5E4] flex items-center justify-center text-[#0F766E] shrink-0">
                  <BookOpen size={16} strokeWidth={1.5} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[13px] font-semibold text-[#1C1917] truncate">
                      {s.courseId}
                    </span>
                    <span className="text-[11px] text-[#78716C] tabular-nums">
                      {s.startTime} – {s.endTime}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#57534E] truncate mt-0.5">
                    {s.course?.name || "Lecture Session"}
                  </p>
                  <p className="text-[11px] text-[#78716C] mt-1 flex items-center gap-1">
                    <MapPin size={12} />
                    <span>{s.room || "Room 101"}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
