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
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="text-[12px] font-semibold text-[#0F766E] tabular-nums">
                      Position #{entry.position}
                    </span>
                    <p className="text-[10px] text-[#78716C] tabular-nums">
                      ~{entry.position * 10} min wait
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleReschedule(entry.id)}
                      className="p-1 text-[#78716C] hover:text-[#1C1917] rounded-[4px] hover:bg-white"
                      title="Bump to end of queue"
                    >
                      <RotateCcw size={14} />
                    </button>
                    <button
                      onClick={() => handleCancel(entry.id)}
                      className="p-1 text-[#78716C] hover:text-[#B91C1C] rounded-[4px] hover:bg-white"
                      title="Leave queue"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Available Faculty List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between pb-1">
          <h2 className="text-[15px] font-semibold text-[#1C1917]">
            Available Faculty Instructors
          </h2>
          <span className="text-[12px] text-[#78716C] tabular-nums">
            {lecturers.length} instructors listed
          </span>
        </div>

        {lecturers.length === 0 ? (
          <EmptyState
            title="No instructors found"
            description="Faculty office hours schedule will appear once instructors publish availability."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {lecturers.map((lecturer) => {
              const inThisQueue = waitingEntries.some((q) => q.lecturerId === lecturer.id);
              return (
                <Card
                  key={lecturer.id}
                  className="p-4 flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <Avatar
                      name={lecturer.name}
                      avatar={lecturer.avatar}
                      size="md"
                      role="LECTURER"
                    />
                    <div className="min-w-0">
                      <h3 className="text-[14px] font-semibold text-[#1C1917] truncate">
                        {lecturer.name}
                      </h3>
                      <p className="text-[12px] text-[#57534E] truncate">
                        {lecturer.email}
                      </p>
                      <span className="inline-block text-[11px] text-[#78716C] mt-0.5">
                        Academic Faculty
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#E7E5E4] flex items-center justify-between">
                    <span className="text-[11px] text-[#78716C]">
                      Virtual Office
                    </span>

                    {inThisQueue ? (
                      <span className="text-[11px] font-semibold text-[#0F766E]">
                        In Queue
                      </span>
                    ) : (
                      <button
                        onClick={() => setSelectedLecturer(lecturer)}
                        className="btn-primary h-7 px-2.5 text-xs"
                      >
                        Join Queue
                      </button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Join Queue Modal */}
      {selectedLecturer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#0F1412]/30 backdrop-blur-[2px]"
            onClick={() => !isJoining && setSelectedLecturer(null)}
          />

          <div className="relative w-full max-w-md bg-white rounded-[12px] border border-[#E7E5E4] p-6 shadow-[0_16px_36px_rgba(0,0,0,0.12)] z-10 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-[16px] font-semibold text-[#1C1917] mb-1">
              Join Office Hours Queue
            </h3>
            <p className="text-[12px] text-[#57534E] mb-4">
              Instructor: {selectedLecturer.name}
            </p>

            <form onSubmit={handleJoin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[12px] font-semibold text-[#1C1917]">
                  What would you like to discuss?
                </label>
                <textarea
                  required
                  rows={3}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Question regarding Lab 3 binary search tree complexity..."
                  className="w-full p-2.5 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E7E5E4]">
                <button
                  type="button"
                  onClick={() => setSelectedLecturer(null)}
                  disabled={isJoining}
                  className="btn-secondary h-8 px-3 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isJoining || !topic.trim()}
                  className="btn-primary h-8 px-3 text-xs"
                >
                  {isJoining ? "Joining..." : "Enter Queue"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
