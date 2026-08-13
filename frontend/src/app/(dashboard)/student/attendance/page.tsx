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
          </div>
        )}
      </Card>

      {/* Two-Column Overview Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Overall Presence Ring (4 cols) */}
        <Card className="lg:col-span-4 flex flex-col items-center justify-center text-center p-6 space-y-4">
          <ProgressRing
            percentage={overallPercentage}
            size={96}
            strokeWidth={8}
            variant={overallPercentage >= 75 ? "brand" : "warning"}
          />

          <div className="space-y-1">
            <h3 className="text-[14px] font-semibold text-[#1C1917]">
              Cumulative Presence
            </h3>
            <p className="text-[12px] text-[#57534E]">
              {totalAttended} of {totalPossible} verified sessions attended
            </p>
            <p className="text-[11px] text-[#78716C] pt-1">
              Minimum 75% required for examination eligibility
            </p>
          </div>
        </Card>

        {/* Right: Per-Course Progress List (8 cols) */}
        <Card className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
            <div>
              <h3 className="text-[14px] font-semibold text-[#1C1917]">
                Course Attendance Breakdown
              </h3>
              <p className="text-[12px] text-[#78716C]">
                Current standing across enrolled subjects
              </p>
            </div>
            <span className="text-[11px] font-medium text-[#78716C] tabular-nums">
              {stats.length} Subjects Tracked
            </span>
          </div>

          <div className="space-y-3">
            {stats.map((s) => {
              const rate = Math.round((s.attended / s.total) * 100);
              const isAtRisk = rate < 75;
              return (
                <div
                  key={s.id}
                  className="p-3 bg-[#FAFAF9] border border-[#E7E5E4] rounded-[8px] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-[#1C1917] truncate">
                      {s.course}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[12px] font-medium text-[#57534E] tabular-nums">
                        {s.attended}/{s.total} ({rate}%)
                      </span>
                      <StatusBadge
                        variant={isAtRisk ? "danger" : "brand"}
                        size="sm"
                      >
                        {isAtRisk ? "At Risk" : "On Track"}
                      </StatusBadge>
                    </div>
                  </div>

                  <ProgressBar
                    value={rate}
                    variant={isAtRisk ? "danger" : "brand"}
                    size="sm"
                  />

                  {isAtRisk && (
                    <p className="text-[11px] text-[#B91C1C] font-medium">
                      Attendance is below the 75% threshold. Please attend upcoming labs.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Attendance History Table with Filters */}
      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E7E5E4]">
          <div>
            <h3 className="text-[14px] font-semibold text-[#1C1917]">
              Session History
            </h3>
            <p className="text-[12px] text-[#78716C]">
              Past recorded lab attendances
            </p>
          </div>

          <Tabs
            tabs={[
              { id: "ALL", label: "All Records" },
              { id: "PRESENT", label: "Present" },
              { id: "LATE", label: "Late" },
            ]}
            activeTab={statusFilter}
            onChange={setStatusFilter}
            variant="segmented"
          />
        </div>

        <DataTable
          columns={[
            {
              key: "date",
              header: "Date",
              sortable: true,
              render: (r) => (
                <span className="text-[12px] font-medium text-[#1C1917] tabular-nums">
                  {r.date}
                </span>
              ),
            },
            {
              key: "course",
              header: "Course",
              sortable: true,
              render: (r) => (
                <span className="text-[13px] font-semibold text-[#1C1917]">
                  {r.course}
                </span>
              ),
            },
            {
              key: "sessionType",
              header: "Session Type",
              render: (r) => (
                <span className="text-[12px] text-[#57534E]">
                  {r.sessionType}
                </span>
              ),
            },
            {
              key: "status",
              header: "Status",
              align: "right",
              render: (r) => (
                <StatusBadge
                  variant={
                    r.status === "PRESENT"
                      ? "success"
                      : r.status === "LATE"
                      ? "warning"
                      : "danger"
                  }
                  size="sm"
                >
                  {r.status === "PRESENT" ? "Present" : r.status === "LATE" ? "Late" : "Absent"}
                </StatusBadge>
              ),
            },
          ]}
          data={filteredHistory}
          keyExtractor={(r) => r.id}
          emptyTitle="No attendance records"
          emptyDescription="No recorded sessions matching the selected filter."
        />
      </Card>
    </div>
  );
}
