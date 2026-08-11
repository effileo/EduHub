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
