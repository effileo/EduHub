"use client";

import { useState, useEffect } from "react";
import { CheckCircle2, AlertTriangle, AlertCircle, Clock, Calendar } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import OtpInput from "@/components/ui/OtpInput";
import ProgressRing from "@/components/ui/ProgressRing";
import ProgressBar from "@/components/ui/ProgressBar";
import StatusBadge from "@/components/ui/StatusBadge";
import DataTable from "@/components/ui/DataTable";
import Tabs from "@/components/ui/Tabs";
import { cn } from "@/lib/utils";

interface AttendanceStat {
  id: string;
  course: string;
  total: number;
  attended: number;
}

interface AttendanceRecord {
  id: string;
  date: string;
  course: string;
  sessionType: string;
  status: "PRESENT" | "LATE" | "ABSENT";
}

const DEFAULT_STATS: AttendanceStat[] = [
  { id: "CS101", course: "CS101: Data Structures", total: 10, attended: 9 },
  { id: "MATH205", course: "MATH205: Linear Algebra", total: 8, attended: 7 },
  { id: "CS301", course: "CS301: Operating Systems", total: 10, attended: 6 },
  { id: "ENG102", course: "ENG102: Technical Writing", total: 8, attended: 7 },
];

export default function StudentAttendancePage() {
  const [stats, setStats] = useState<AttendanceStat[]>(DEFAULT_STATS);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const totalPossible = stats.reduce((acc, s) => acc + s.total, 0) || 1;
  const totalAttended = stats.reduce((acc, s) => acc + s.attended, 0);
  const overallPercentage = Math.round((totalAttended / totalPossible) * 100);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/lab-sessions/my-attendance");
      if (res.ok) {
        const data = await res.json();
        if (data.stats && data.stats.length > 0) {
          setStats(data.stats);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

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
        fetchStats();
        setTimeout(() => {
          setSuccess(false);
          setCode("");
        }, 3000);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Invalid or expired session code");
      }
    } catch {
      setError("Connection failed. Please check network and try again.");
    } finally {
      setLoading(false);
    }
  };

  // Mocked/Derived history records from attended stats
  const historyRecords: AttendanceRecord[] = stats.flatMap((s, idx) => {
    const list: AttendanceRecord[] = [];
    for (let i = 0; i < s.attended; i++) {
      list.push({
        id: `${s.id}-${i}`,
        date: `2026-11-${String(18 - i * 2).padStart(2, "0")}`,
        course: s.course,
        sessionType: "Lab & Seminar",
        status: i === 0 ? "PRESENT" : i === 2 ? "LATE" : "PRESENT",
      });
    }
    return list;
  }).sort((a, b) => b.date.localeCompare(a.date));

  const filteredHistory = historyRecords.filter((rec) => {
    if (statusFilter === "ALL") return true;
    return rec.status === statusFilter;
  });

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        overline="ACADEMIC PRESENCE"
        title="Attendance & Check-in"
        description="Verify lab attendance with the session code provided by your faculty."
      />

      {/* Single Centered Check-in Card with 4-Digit OTP Input */}
      <Card className="max-w-md mx-auto text-center p-6 space-y-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div>
          <h2 className="text-[16px] font-semibold text-[#1C1917]">
            Check in to Current Lab Session
          </h2>
          <p className="text-[12px] text-[#57534E] mt-0.5">
            Enter the 4-digit numeric code displayed by your lecturer
          </p>
        </div>

        {success ? (
          <div className="p-4 bg-[#F0FDF4] border border-[#BBF7D0] rounded-[8px] space-y-1">
            <div className="w-8 h-8 rounded-full bg-[#15803D] text-white flex items-center justify-center mx-auto">
              <CheckCircle2 size={18} strokeWidth={2} />
            </div>
            <p className="text-[13px] font-semibold text-[#15803D]">
              Attendance Verified
            </p>
            <p className="text-[11px] text-[#15803D]">
              Your check-in has been recorded in the attendance ledger.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <OtpInput
              value={code}
              onChange={setCode}
              onComplete={handleAttend}
              disabled={loading}
              error={!!error}
              autoFocus
            />

            {error && (
              <div className="flex items-center justify-center gap-1.5 text-[12px] text-[#B91C1C]">
                <AlertCircle size={14} />
                <span>{error}</span>
              </div>
            )}

            <button
              onClick={() => handleAttend(code)}
              disabled={loading || code.trim().length < 4}
              className="btn-primary w-full h-9 text-[13px] font-medium"
            >
              {loading ? "Verifying code..." : "Submit Attendance"}
            </button>
