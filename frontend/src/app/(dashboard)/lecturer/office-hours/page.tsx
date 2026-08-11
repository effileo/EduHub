"use client";

import { useState, useEffect } from "react";
import {
  Link as LinkIcon,
  Save,
  Loader2,
  CheckCircle2,
  ExternalLink,
  Users,
  Clock,
  Play,
  Check,
  User,
} from "lucide-react";
import QueueProvider, { useQueue } from "@/components/office-hours/QueueProvider";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import StatusBadge from "@/components/ui/StatusBadge";
import Avatar from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

export default function LecturerOfficeHoursPage() {
  return (
    <QueueProvider>
      <LecturerOfficeHours />
    </QueueProvider>
  );
}

function LecturerOfficeHours() {
  const { queue, refreshQueue } = useQueue();
  const [meetingLink, setMeetingLink] = useState("");
  const [isUpdatingLink, setIsUpdatingLink] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("eduhub_lecturer_meeting_link");
    if (saved) {
      setMeetingLink(saved);
    }
  }, []);

  const handleUpdateStatus = async (id: string, status: "ACTIVE" | "COMPLETED") => {
    const linkToUse =
      meetingLink ||
      (typeof window !== "undefined"
        ? localStorage.getItem("eduhub_lecturer_meeting_link") || ""
        : "");
    await fetch(`/api/office-hours/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, meetingLink: linkToUse }),
    });
    refreshQueue();
  };

  const handleSaveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetingLink.trim()) return;

    setIsUpdatingLink(true);
    const cleanLink = meetingLink.trim();
    localStorage.setItem("eduhub_lecturer_meeting_link", cleanLink);

    const activeEntry = queue.find((q) => q.status === "ACTIVE");
    if (activeEntry) {
      try {
        await fetch(`/api/office-hours/${activeEntry.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "ACTIVE", meetingLink: cleanLink }),
        });
        refreshQueue();
      } catch (err) {
        console.error(err);
      }
    }

    setIsUpdatingLink(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3500);
  };

  const activeEntry = queue.find((q) => q.status === "ACTIVE");
  const waitingEntries = queue.filter((q) => q.status === "WAITING");

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4 pb-2 border-b border-[#E7E5E4]">
        <PageHeader
          overline="SUPPORT"
          title="Office Hours Queue"
          description="Manage virtual 1:1 student office hours consultations and meeting links."
        />

        <div className="w-full lg:w-auto space-y-2">
          <form onSubmit={handleSaveLink} className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1 sm:w-80">
              <LinkIcon
                size={15}
                strokeWidth={1.5}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#78716C]"
              />
              <input
                type="url"
                value={meetingLink}
                onChange={(e) => {
                  setMeetingLink(e.target.value);
                  if (savedSuccess) setSavedSuccess(false);
                }}
                placeholder="https://meet.google.com/xyz-abcd-efg"
                required
                className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={isUpdatingLink}
                className={cn(
                  "px-3.5 py-1.5 text-[13px] font-medium rounded-[8px] transition-colors cursor-pointer inline-flex items-center gap-1.5 shrink-0",
                  savedSuccess
                    ? "bg-[#F0FDF4] text-[#15803D] border border-[#15803D]/30"
                    : "bg-[#0F766E] hover:bg-[#0D655E] text-white"
                )}
              >
                {isUpdatingLink ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : savedSuccess ? (
                  <Check size={14} strokeWidth={2} />
                ) : (
                  <Save size={14} strokeWidth={1.5} />
                )}
                <span>{savedSuccess ? "Link Saved" : "Save Link"}</span>
              </button>

              {meetingLink && (
                <a
                  href={meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-[#57534E] hover:text-[#1C1917] bg-white border border-[#E7E5E4] rounded-[8px] transition-colors cursor-pointer"
                  title="Test link in new tab"
                >
                  <ExternalLink size={14} strokeWidth={1.5} />
                </a>
              )}
            </div>
          </form>

          {savedSuccess && (
            <p className="text-[11px] text-[#15803D] font-medium">
              Meeting link saved. Students admitted to the room will receive this link.
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CURRENT ACTIVE CONSULTATION (5 COLS) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col justify-between min-h-[360px]">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4] mb-4">
                <h3 className="text-[14px] font-semibold text-[#1C1917]">
                  Current Session
                </h3>
                <StatusBadge
                  status={activeEntry ? "success" : "neutral"}
                  label={activeEntry ? "In Progress" : "No Active Call"}
                />
              </div>

              {activeEntry ? (
                <div className="space-y-4 text-center py-2">
                  <Avatar
                    name={activeEntry.student?.name || "Student"}
                    src={activeEntry.student?.avatar}
                    size="lg"
                    className="mx-auto"
                  />
                  <div>
                    <h4 className="text-[16px] font-semibold text-[#1C1917]">
                      {activeEntry.student?.name}
                    </h4>
                    <p className="text-[12px] text-[#78716C]">{activeEntry.courseId}</p>
                  </div>

                  <div className="p-3 bg-[#FAFAF9] rounded-[8px] border border-[#E7E5E4] text-left">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[#78716C] mb-1">
                      Inquiry Topic
                    </p>
                    <p className="text-[13px] text-[#1C1917] leading-relaxed">
                      "{activeEntry.topic}"
                    </p>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-[#78716C] space-y-2">
                  <User size={28} strokeWidth={1.5} className="mx-auto text-[#A8A29E]" />
                  <p className="text-[13px] font-medium text-[#1C1917]">No active student</p>
                  <p className="text-[12px]">
                    Admit a student from the waiting list to begin the session.
                  </p>
                </div>
              )}
            </div>

            {activeEntry && (
              <div className="pt-4 border-t border-[#E7E5E4]">
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(activeEntry.id, "COMPLETED")}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] rounded-[8px] transition-colors cursor-pointer"
                >
                  <CheckCircle2 size={15} strokeWidth={1.5} />
                  <span>Complete Consultation</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* WAITING QUEUE (7 COLS) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
              <div>
                <h3 className="text-[14px] font-semibold text-[#1C1917]">Waiting Queue</h3>
                <p className="text-[12px] text-[#78716C]">Students in line for assistance.</p>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-[999px] text-[11px] font-medium bg-[#FAFAF9] text-[#57534E] border border-[#E7E5E4] tabular-nums">
                {waitingEntries.length} waiting
              </span>
            </div>

            {waitingEntries.length === 0 ? (
              <div className="py-12 text-center text-[#78716C]">
                <Clock size={24} strokeWidth={1.5} className="mx-auto mb-2 text-[#A8A29E]" />
                <p className="text-[13px] font-medium text-[#1C1917]">Queue is empty</p>
                <p className="text-[12px]">No students are currently waiting in line.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {waitingEntries.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className="p-3 bg-white rounded-[8px] border border-[#E7E5E4] flex items-center justify-between gap-3 hover:border-[#0F766E]/40 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 text-[12px] font-semibold text-[#78716C] tabular-nums text-center">
                        #{idx + 1}
                      </span>
                      <Avatar
                        name={entry.student?.name || "Student"}
                        src={entry.student?.avatar}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-[13px] font-semibold text-[#1C1917] truncate">
                            {entry.student?.name}
                          </p>
                          <span className="text-[10px] text-[#78716C] bg-[#FAFAF9] border border-[#E7E5E4] px-1.5 py-0.2 rounded-[4px]">
                            {entry.courseId}
                          </span>
                        </div>
                        <p className="text-[12px] text-[#57534E] truncate max-w-sm">
                          {entry.topic}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(entry.id, "ACTIVE")}
                      disabled={!!activeEntry || !meetingLink}
                      title={!meetingLink ? "Please configure and save meeting link first" : "Admit student"}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#0F766E] hover:bg-[#F0FDFA] disabled:opacity-40 border border-[#0F766E]/20 rounded-[6px] transition-colors cursor-pointer shrink-0"
                    >
                      <Play size={12} strokeWidth={1.5} className="fill-current" />
                      <span>Admit</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
