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
          </div>
        </div>

        {/* Right: Check-in button */}
        <div className="flex items-center gap-2 shrink-0">
          {activeSession ? (
            <button
              onClick={() => setIsCheckinModalOpen(true)}
              className="btn-primary h-9 px-4 text-[13px] font-medium"
            >
              <CheckCircle size={15} strokeWidth={1.5} />
              <span>Check in</span>
            </button>
          ) : (
            <button
              disabled
              className="btn-secondary h-9 px-4 text-[13px] font-medium opacity-50 cursor-not-allowed bg-[#F5F5F4]"
              title="No lab attendance session is currently active"
            >
              <Clock size={14} strokeWidth={1.5} className="text-[#78716C]" />
              <span>No active session</span>
            </button>
          )}

          <Link
            href="/student/attendance"
            className="text-[12px] font-medium text-[#78716C] hover:text-[#0F766E] px-2 py-1 transition-colors"
          >
            Attendance records
          </Link>
        </div>
      </div>

      {/* Quick OTP Check-in Modal */}
      {isCheckinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#0F1412]/30 backdrop-blur-[2px]"
            onClick={() => !loading && setIsCheckinModalOpen(false)}
          />

          <div className="relative w-full max-w-sm bg-white rounded-[12px] border border-[#E7E5E4] p-6 shadow-[0_16px_36px_rgba(0,0,0,0.12)] z-10 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-[16px] font-semibold text-[#1C1917] mb-1">
              Lab Check-in
            </h3>
            <p className="text-[12px] text-[#57534E] mb-5">
              Enter the 4-digit session code provided by your lecturer.
            </p>

            <div className="space-y-4">
              <OtpInput
                value={code}
                onChange={setCode}
                onComplete={handleAttend}
                disabled={loading || success}
                autoFocus
              />

              {error && (
                <div className="flex items-center gap-1.5 text-[12px] text-[#B91C1C]">
                  <AlertCircle size={14} />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="flex items-center gap-1.5 text-[12px] text-[#15803D]">
                  <CheckCircle size={14} />
                  <span>Attendance confirmed!</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E7E5E4]">
                <button
                  type="button"
                  onClick={() => setIsCheckinModalOpen(false)}
                  disabled={loading}
                  className="btn-ghost h-8 px-3 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleAttend(code)}
                  disabled={code.length !== 4 || loading || success}
                  className="btn-primary h-8 px-3 text-xs"
                >
                  {loading ? "Checking in..." : "Submit Code"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TodayStrip;

