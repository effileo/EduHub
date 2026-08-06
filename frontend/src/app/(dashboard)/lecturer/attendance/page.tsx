"use client";

import { useState, useEffect } from "react";
import { Plus, Download, Radio, Loader2, X, Clock, ArrowRight } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import StatusBadge from "@/components/ui/StatusBadge";
import Tabs from "@/components/ui/Tabs";
import { cn } from "@/lib/utils";

export default function LecturerAttendancePage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter, setFilter] = useState<string>("ALL");

  // Modal states
  const [courseName, setCourseName] = useState("");
  const [lateThreshold, setLateThreshold] = useState(15);
  const [creating, setCreating] = useState(false);

  const fetchSessions = async () => {
    try {
      const res = await fetch("/api/lab-sessions");
      const data = res.ok ? await res.json() : [];
      setSessions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setSessions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseName.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/lab-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: courseName.trim(), lateThreshold }),
      });
      if (res.ok) {
        setIsModalOpen(false);
        setCourseName("");
        await fetchSessions();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  const toggleSession = async (id: string, currentActive: boolean) => {
    try {
      await fetch(`/api/lab-sessions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !currentActive }),
      });
      await fetchSessions();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredSessions = sessions.filter((s) => {
    if (filter === "ALL") return true;
    if (filter === "ACTIVE") return s.active;
    if (filter === "CLOSED") return !s.active;
    return true;
  });

  const filterTabs = [
    { id: "ALL", label: "All Sessions", count: sessions.length },
    { id: "ACTIVE", label: "Live Now", count: sessions.filter((s) => s.active).length },
    { id: "CLOSED", label: "Completed", count: sessions.filter((s) => !s.active).length },
  ];

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader
          overline="MANAGE"
          title="Lab Attendance"
          description="Broadcast OTP check-in codes, display QR scanners, and export attendance records."
        />

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] rounded-[8px] transition-colors cursor-pointer shrink-0"
        >
          <Plus size={16} strokeWidth={1.5} />
          <span>New Lab Session</span>
        </button>
      </div>

      <div className="pt-2 border-t border-[#E7E5E4]">
        <Tabs
          tabs={filterTabs}
          activeTab={filter}
          onChange={setFilter}
          variant="underline"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 bg-white rounded-[12px] border border-[#E7E5E4] animate-pulse"
            />
          ))}
        </div>
      ) : filteredSessions.length === 0 ? (
        <EmptyState
          icon={Radio}
          title="No lab sessions"
          description="No sessions match the selected filter. Start a new session to begin taking student check-ins."
          actionLabel="Start a Session"
          onAction={() => setIsModalOpen(true)}
        />
      ) : (
        <div className="space-y-3">
          {filteredSessions.map((session) => (
            <div
              key={session.id}
              className={cn(
                "p-4 rounded-[12px] border transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4",
                session.active
                  ? "bg-white border-[#0F766E]/40"
                  : "bg-white border-[#E7E5E4]"
              )}
            >
              {/* Left: Code & Course */}
              <div className="flex items-center gap-3">
                <div
