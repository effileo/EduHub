"use client";

import { useState, useEffect } from "react";
import { useQueue } from "@/components/office-hours/QueueProvider";
import { Video, Clock, X, RotateCcw, AlertCircle, Send, Loader2, User, ExternalLink } from "lucide-react";
import QueueProvider from "@/components/office-hours/QueueProvider";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import StatusBadge from "@/components/ui/StatusBadge";
import Avatar from "@/components/ui/Avatar";
import EmptyState from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";

export default function StudentOfficeHoursPage() {
  return (
    <QueueProvider>
      <StudentOfficeHours />
    </QueueProvider>
  );
}

function StudentOfficeHours() {
  const { queue, refreshQueue } = useQueue();
  const [lecturers, setLecturers] = useState<any[]>([]);
  const [selectedLecturer, setSelectedLecturer] = useState<any>(null);
  const [topic, setTopic] = useState("");
  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    fetch("/api/lecturers")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setLecturers(Array.isArray(data) ? data : []))
      .catch(() => setLecturers([]));
  }, []);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLecturer || !topic.trim()) return;

    setIsJoining(true);
    try {
      await fetch("/api/office-hours", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lecturerId: selectedLecturer.id, topic: topic.trim() }),
      });
      setSelectedLecturer(null);
      setTopic("");
      refreshQueue();
    } catch (err) {
      console.error(err);
    } finally {
      setIsJoining(false);
    }
  };

  const handleCancel = async (id: string) => {
    await fetch(`/api/office-hours/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" }),
    });
    refreshQueue();
  };

  const handleReschedule = async (id: string) => {
    await fetch(`/api/office-hours/${id}/reschedule`, { method: "POST" });
    refreshQueue();
  };

  const activeEntry = queue.find((q) => q.status === "ACTIVE");
  const waitingEntries = queue.filter((q) => q.status === "WAITING");

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        overline="ACADEMIC SUPPORT"
        title="Office Hours & Advising"
        description="Connect 1-on-1 with course instructors for concept clarification and project guidance."
      />

      {/* Active Session Notification (It's Your Turn) */}
      {activeEntry && (
        <Card className="border-[#CCFBF1] bg-[#F0FDFA] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Avatar
                name={activeEntry.lecturer.name}
                avatar={activeEntry.lecturer.avatar}
                size="md"
                role="LECTURER"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-[15px] font-semibold text-[#1C1917]">
                    It is your turn with {activeEntry.lecturer.name}
                  </h3>
                  <StatusBadge variant="success" size="sm">
                    Active Call
                  </StatusBadge>
                </div>
                <p className="text-[12px] text-[#57534E] mt-0.5">
                  Topic: "{activeEntry.topic}"
                </p>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-2">
              {activeEntry.meetingLink ? (
                <a
                  href={activeEntry.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary h-8 px-3 text-xs inline-flex items-center gap-1.5"
                >
                  <Video size={13} strokeWidth={1.5} />
                  <span>Join Meeting</span>
                  <ExternalLink size={11} />
                </a>
              ) : (
                <span className="text-[12px] text-[#78716C]">
                  Awaiting link from instructor...
                </span>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Active Waiting Queue */}
      {waitingEntries.length > 0 && (
        <Card className="space-y-3">
          <div className="flex items-center justify-between pb-2.5 border-b border-[#E7E5E4]">
            <h3 className="text-[14px] font-semibold text-[#1C1917]">
              Your Current Queue Position
            </h3>
            <span className="text-[12px] text-[#78716C] tabular-nums">
              {waitingEntries.length} in queue
            </span>
          </div>

          <div className="space-y-2">
            {waitingEntries.map((entry) => (
              <div
                key={entry.id}
                className="p-3 bg-[#FAFAF9] border border-[#E7E5E4] rounded-[8px] flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex items-center gap-3">
                  <Avatar
                    name={entry.lecturer.name}
                    avatar={entry.lecturer.avatar}
                    size="sm"
                    role="LECTURER"
                  />
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-[#1C1917] truncate">
                      {entry.lecturer.name}
                    </p>
                    <p className="text-[11px] text-[#57534E] truncate">
                      Topic: {entry.topic}
                    </p>
