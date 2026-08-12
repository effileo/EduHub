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
          <span className="text-[12px] text-[#78716C] tabular-nums">
            {schedules.length} {schedules.length === 1 ? "session" : "sessions"} configured
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-20 bg-white rounded-[12px] border border-[#E7E5E4] animate-pulse"
              />
            ))}
          </div>
        ) : schedules.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No scheduled lectures"
            description="Create weekly teaching slots so students can see class times and rooms in their timetable."
            actionLabel="Add Lecture Slot"
            onAction={() => setIsModalOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {schedules.map((slot) => {
              const dayName =
                DAYS.find((d) => d.value === slot.dayOfWeek)?.label || `Day ${slot.dayOfWeek}`;
              return (
                <div
                  key={slot.id}
                  className="p-3.5 bg-white border border-[#E7E5E4] rounded-[12px] flex items-center justify-between shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-[#0F766E]/40 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold text-[#0F766E] bg-[#F0FDFA] border border-[#0F766E]/20 px-2 py-0.5 rounded-[999px]">
                        {slot.courseId}
                      </span>
                      <span className="text-[13px] font-semibold text-[#1C1917]">{dayName}</span>
                    </div>
                    <p className="text-[12px] text-[#78716C] flex items-center gap-1.5 tabular-nums">
                      <span>
                        {slot.startTime} - {slot.endTime}
                      </span>
                      <span>•</span>
                      <span>{slot.room || "Room Hall 101"}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSlotToDelete(slot)}
                    className="p-1.5 text-[#78716C] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-[6px] transition-colors cursor-pointer"
                    title="Remove slot"
                  >
                    <Trash2 size={14} strokeWidth={1.5} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ADD SLOT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/40 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-[12px] p-6 shadow-lg border border-[#E7E5E4] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
              <div>
                <h3 className="text-[16px] font-semibold text-[#1C1917]">Add Lecture Slot</h3>
                <p className="text-[12px] text-[#78716C]">Schedule a recurring teaching block.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-[6px] text-[#78716C] hover:bg-[#F5F5F4] transition-colors cursor-pointer"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-[#FEF2F2] border border-[#B91C1C]/20 rounded-[8px] text-[#B91C1C] text-[12px] flex items-center gap-2">
                <AlertCircle size={14} className="shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleAddSlot} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">Course</label>
                <select
                  value={form.courseId}
                  onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                  required
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                >
                  <option value="">Select Course</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id}: {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">Day of the Week</label>
                <select
                  value={form.dayOfWeek}
                  onChange={(e) => setForm({ ...form, dayOfWeek: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                >
                  {DAYS.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[12px] font-medium text-[#57534E]">Start Time</label>
                  <input
                    type="time"
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    required
                    className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[12px] font-medium text-[#57534E]">End Time</label>
                  <input
                    type="time"
                    value={form.endTime}
                    onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                    required
                    className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">Room / Location</label>
                <input
                  type="text"
                  value={form.room}
                  onChange={(e) => setForm({ ...form, room: e.target.value })}
                  placeholder="e.g. Hall 101, Lab B-2"
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E7E5E4]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 text-[13px] font-medium text-[#57534E] hover:bg-[#F5F5F4] rounded-[8px] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-50 rounded-[8px] transition-colors cursor-pointer"
                >
                  {isSubmitting && <Loader2 size={13} className="animate-spin" />}
                  <span>Save Slot</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {slotToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/40 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-sm rounded-[12px] p-5 shadow-lg border border-[#E7E5E4] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E7E5E4]">
              <h3 className="text-[15px] font-semibold text-[#1C1917]">Remove Slot</h3>
              <button
                type="button"
                onClick={() => setSlotToDelete(null)}
                className="p-1 rounded-[6px] text-[#78716C] hover:bg-[#F5F5F4] transition-colors cursor-pointer"
              >
                <X size={15} strokeWidth={1.5} />
              </button>
            </div>

            <p className="text-[13px] text-[#57534E] leading-relaxed">
              Remove the <strong className="text-[#1C1917]">{slotToDelete.courseId}</strong> teaching slot scheduled on{" "}
              {DAYS.find((d) => d.value === slotToDelete.dayOfWeek)?.label}?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E7E5E4]">
              <button
                type="button"
                onClick={() => setSlotToDelete(null)}
                className="px-3 py-1.5 text-[13px] font-medium text-[#57534E] hover:bg-[#F5F5F4] rounded-[8px] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteSlot}
                disabled={isDeleting}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-white bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-50 rounded-[8px] transition-colors cursor-pointer"
              >
                {isDeleting && <Loader2 size={13} className="animate-spin" />}
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
