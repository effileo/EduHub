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
                  className={cn(
                    "w-10 h-10 rounded-[8px] flex items-center justify-center font-mono text-[16px] font-semibold tabular-nums border",
                    session.active
                      ? "bg-[#F0FDFA] text-[#0F766E] border-[#0F766E]/20"
                      : "bg-[#FAFAF9] text-[#78716C] border-[#E7E5E4]"
                  )}
                >
                  {session.code}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-[14px] font-semibold text-[#1C1917]">
                      {session.courseId}
                    </h3>
                    <StatusBadge
                      status={session.active ? "success" : "neutral"}
                      label={session.active ? "Active" : "Closed"}
                    />
                  </div>
                  <p className="text-[12px] text-[#78716C] tabular-nums">
                    Created {format(new Date(session.createdAt), "MMM d, h:mm a")}
                  </p>
                </div>
              </div>

              {/* Center: Metadata */}
              <div className="flex items-center gap-6 text-[12px] text-[#78716C]">
                <div>
                  <span className="text-[#57534E] font-medium tabular-nums">
                    {session._count?.attendances || 0}
                  </span>{" "}
                  students checked in
                </div>
                {session.lateThreshold && (
                  <div>
                    Late after:{" "}
                    <span className="text-[#57534E] font-medium tabular-nums">
                      {session.lateThreshold}m
                    </span>
                  </div>
                )}
              </div>

              {/* Right: Actions */}
              <div className="flex items-center gap-2 self-end md:self-center">
                <Link
                  href={`/lecturer/attendance/${session.id}`}
                  className="px-3 py-1.5 text-[12px] font-medium text-[#1C1917] bg-[#FAFAF9] hover:bg-[#F5F5F4] border border-[#E7E5E4] rounded-[8px] transition-colors"
                >
                  View QR & Roster
                </Link>

                <a
                  href={`/api/lab-sessions/export/${session.id}`}
                  className="p-1.5 text-[#57534E] hover:text-[#1C1917] bg-[#FAFAF9] hover:bg-[#F5F5F4] border border-[#E7E5E4] rounded-[8px] transition-colors"
                  title="Export CSV"
                >
                  <Download size={15} strokeWidth={1.5} />
                </a>

                {session.active && (
                  <button
                    type="button"
                    onClick={() => toggleSession(session.id, session.active)}
                    className="px-3 py-1.5 text-[12px] font-medium text-[#B91C1C] hover:bg-[#FEF2F2] border border-[#B91C1C]/20 rounded-[8px] transition-colors cursor-pointer"
                  >
                    Close Session
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE SESSION MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/40 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-[12px] p-6 shadow-lg border border-[#E7E5E4] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
              <div>
                <h3 className="text-[16px] font-semibold text-[#1C1917]">Start Lab Session</h3>
                <p className="text-[12px] text-[#78716C]">
                  Generate a real-time check-in code and QR scanner.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-[6px] text-[#78716C] hover:bg-[#F5F5F4] transition-colors cursor-pointer"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleCreateSession} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">
                  Course Code <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value.toUpperCase())}
                  placeholder="e.g. CS101"
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">
                  Late Threshold (minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  value={lateThreshold}
                  onChange={(e) => setLateThreshold(parseInt(e.target.value) || 15)}
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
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
                  disabled={creating}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-50 rounded-[8px] transition-colors cursor-pointer"
                >
                  {creating && <Loader2 size={13} className="animate-spin" />}
                  <span>Start Session</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
