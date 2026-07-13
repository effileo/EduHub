"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Clock, MapPin, CheckCircle, Calendar, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import OtpInput from "@/components/ui/OtpInput";

export interface TodayStripProps {
  nextClass?: {
    course: string;
    room?: string | null;
    startTime: string;
    endTime: string;
  } | null;
  activeSession?: {
    id: string;
    courseId: string;
    code?: string;
  } | null;
}

export const TodayStrip = ({ nextClass, activeSession }: TodayStripProps) => {
  const [isCheckinModalOpen, setIsCheckinModalOpen] = useState(false);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAttend = async (codeToSubmit: string) => {
    if (codeToSubmit.length < 4) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/lab-sessions/attend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: codeToSubmit.trim() }),
      });
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          setIsCheckinModalOpen(false);
          setSuccess(false);
          setCode("");
          window.location.reload();
        }, 1500);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Invalid or expired session code");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="w-full bg-white border border-[#E7E5E4] rounded-[12px] p-4 sm:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: Next Class details */}
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-[8px] bg-[#F5F5F4] border border-[#E7E5E4] flex items-center justify-center text-[#57534E] shrink-0">
            <Calendar size={18} strokeWidth={1.5} />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-[#78716C]">
                Today
              </span>
              {nextClass && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] border border-[#CCFBF1]">
                  Next Class
                </span>
              )}
            </div>

            {nextClass ? (
              <div className="flex items-center gap-2.5 sm:gap-4 mt-0.5 flex-wrap">
                <span className="text-[14px] font-semibold text-[#1C1917] truncate">
                  {nextClass.course}
                </span>
                <span className="text-[12px] text-[#57534E] flex items-center gap-1 tabular-nums">
                  <Clock size={13} className="text-[#78716C]" />
                  {nextClass.startTime} – {nextClass.endTime}
                </span>
                {nextClass.room && (
                  <span className="text-[12px] text-[#57534E] flex items-center gap-1">
                    <MapPin size={13} className="text-[#78716C]" />
                    {nextClass.room}
                  </span>
                )}
              </div>
            ) : (
              <p className="text-[13px] text-[#57534E] mt-0.5">
                No classes scheduled for today. You are free to study or collaborate.
              </p>
            )}
