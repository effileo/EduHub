"use client";

import { useState, useEffect } from "react";
import WeekGrid from "@/components/timetable/WeekGrid";
import {
  Download,
  Plus,
  X,
  AlertCircle,
  Trash2,
  Calendar,
  Loader2,
} from "lucide-react";
import { format, addDays, startOfWeek } from "date-fns";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";

const DAYS = [
  { label: "Monday", value: 1 },
  { label: "Tuesday", value: 2 },
  { label: "Wednesday", value: 3 },
  { label: "Thursday", value: 4 },
  { label: "Friday", value: 5 },
  { label: "Saturday", value: 6 },
  { label: "Sunday", value: 0 },
];

export default function LecturerTimetablePage() {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentWeek, setCurrentWeek] = useState(new Date());

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [slotToDelete, setSlotToDelete] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [form, setForm] = useState({
    courseId: "",
    dayOfWeek: 1,
    startTime: "09:00",
    endTime: "11:00",
    room: "Hall 101",
    isRecurring: true,
  });

  const fetchData = async () => {
    try {
      const [schedRes, coursesRes] = await Promise.all([
        fetch("/api/schedules"),
        fetch("/api/lecturers/my-courses"),
      ]);
      const schedData = schedRes.ok ? await schedRes.json() : [];
      const coursesData = coursesRes.ok ? await coursesRes.json() : [];

      setSchedules(Array.isArray(schedData) ? schedData : []);
      const safeCourses = Array.isArray(coursesData) ? coursesData : [];
      setCourses(safeCourses);

      if (safeCourses.length > 0 && !form.courseId) {
        setForm((prev) => ({ ...prev, courseId: safeCourses[0].id }));
      }
    } catch (err) {
      console.error("Error fetching schedules:", err);
      setSchedules([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleExport = () => {
    window.location.href = "/api/schedules/export";
  };

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.courseId || form.dayOfWeek == null || !form.startTime || !form.endTime) {
      setFormError("Please fill in all required fields.");
      return;
    }

    if (form.startTime >= form.endTime) {
      setFormError("End time must be after start time.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to add timetable slot.");
      }

      setIsModalOpen(false);
      await fetchData();
    } catch (err: any) {
      setFormError(err.message || "An error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSlot = async () => {
    if (!slotToDelete) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/schedules/${slotToDelete.id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to delete slot.");
      }
      setSlotToDelete(null);
      await fetchData();
    } catch (err: any) {
      alert(err.message || "Failed to remove slot.");
    } finally {
      setIsDeleting(false);
    }
  };

  const todayDay = new Date().getDay();
  const todayClasses = schedules.filter((s) => s.dayOfWeek === todayDay);

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader
          overline="OVERVIEW"
          title="Teaching Timetable"
          description="Manage lecture schedules, recurring teaching blocks, and calendar exports."
        />

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-[#1C1917] bg-white hover:bg-[#F5F5F4] border border-[#E7E5E4] rounded-[8px] transition-colors cursor-pointer"
          >
            <Download size={14} strokeWidth={1.5} />
            <span>Export .ics</span>
          </button>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] rounded-[8px] transition-colors cursor-pointer"
          >
            <Plus size={15} strokeWidth={1.5} />
            <span>Add Lecture Slot</span>
          </button>
        </div>
      </div>

      {/* TODAY'S SUMMARY STRIP */}
      <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-3 px-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 shrink-0 pr-4 border-r border-[#E7E5E4]">
          <span className="text-[11px] font-semibold text-[#78716C] uppercase tracking-wider">
            Today
          </span>
          <span className="text-[13px] font-semibold text-[#1C1917] tabular-nums">
            {format(new Date(), "HH:mm")}
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto flex-1 py-0.5">
          {todayClasses.length === 0 ? (
            <span className="text-[13px] text-[#78716C]">
              No teaching sessions scheduled for today.
            </span>
          ) : (
            todayClasses.map((s) => (
              <div
                key={s.id}
                className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[6px] bg-[#FAFAF9] border border-[#E7E5E4] text-[12px] text-[#1C1917] shrink-0"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E]" />
                <span className="font-semibold">{s.courseId}</span>
                <span className="text-[#57534E] tabular-nums">
                  {s.startTime} - {s.endTime}
                </span>
                {s.room && <span className="text-[#0F766E]">({s.room})</span>}
              </div>
            ))
          )}
        </div>

        {todayClasses.length > 0 && (
          <span className="inline-flex items-center px-2 py-0.5 rounded-[999px] text-[11px] font-medium bg-[#F0FDFA] text-[#0F766E] border border-[#0F766E]/20 shrink-0">
            {todayClasses.length} {todayClasses.length === 1 ? "class today" : "classes today"}
          </span>
        )}
      </div>

      {/* WEEKLY TIMETABLE GRID (8:00 to 18:00) */}
      <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
        <WeekGrid schedules={schedules} currentWeek={currentWeek} />
      </div>

      {/* SCHEDULED SESSIONS LIST & MANAGEMENT */}
      <div className="space-y-3">
        <div className="flex items-center justify-between pb-1">
          <h2 className="text-[14px] font-semibold text-[#1C1917]">
            Active Teaching Allocations
          </h2>
