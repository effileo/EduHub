"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Loader2,
  Clock,
  Download,
  Users,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { createClient } from "@/lib/supabase/client";
import StatusBadge from "@/components/ui/StatusBadge";
import Avatar from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

export default function LabSessionDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : Array.isArray(params.id) ? params.id[0] : "";
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchSession = async () => {
    if (!id) return;
    try {
      const res = await fetch(`/api/lab-sessions/${id}`);
      const data = res.ok ? await res.json() : null;
      setSession(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSession();
    const supabase = createClient();
    const channel = supabase
      .channel(`session-${id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "Attendance",
        },
        () => {
          fetchSession();
        }
      )
      .subscribe();

    const interval = setInterval(fetchSession, 8000);
    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, [id]);

  if (loading && !session) {
    return (
      <div className="py-16 text-center">
        <Loader2 size={24} className="animate-spin mx-auto text-[#0F766E] mb-2" />
        <p className="text-[13px] text-[#78716C]">Loading session details...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="py-16 text-center">
        <p className="text-[14px] text-[#57534E]">Lab session not found.</p>
        <Link
          href="/lecturer/attendance"
          className="inline-flex items-center gap-1.5 mt-4 text-[13px] text-[#0F766E] hover:underline"
        >
          <ArrowLeft size={14} /> Back to Sessions
        </Link>
      </div>
    );
  }

  const attendances = Array.isArray(session.attendances) ? session.attendances : [];
  const presentCount = attendances.filter((a: any) => a.status === "PRESENT").length;
  const lateCount = attendances.filter((a: any) => a.status === "LATE").length;

  return (
    <div className="space-y-6 pb-16">
      <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
        <Link
          href="/lecturer/attendance"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#78716C] hover:text-[#1C1917] transition-colors"
        >
          <ArrowLeft size={16} strokeWidth={1.5} />
          <span>Back to Lab Sessions</span>
        </Link>

        <a
          href={`/api/lab-sessions/export/${session.id}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#1C1917] bg-white hover:bg-[#F5F5F4] border border-[#E7E5E4] rounded-[8px] transition-colors"
        >
          <Download size={14} strokeWidth={1.5} />
          <span>Export CSV</span>
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: ACTIVE SESSION CODE & QR */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] text-center space-y-5">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-wider text-[#78716C]">
                Active Check-in Code
              </span>
              <h1 className="text-[44px] font-semibold text-[#1C1917] font-mono tracking-widest mt-1 tabular-nums">
                {session.code}
              </h1>
              <p className="text-[12px] text-[#78716C]">{session.courseId} Laboratory</p>
            </div>

            {session.qrCode && (
              <div className="p-4 bg-[#FAFAF9] rounded-[10px] border border-[#E7E5E4] inline-block mx-auto">
                <img
                  src={session.qrCode}
                  alt="Session QR Code"
                  className="w-44 h-44 object-contain mx-auto"
                />
              </div>
            )}

            <div className="flex items-center justify-center gap-2 pt-1">
              <StatusBadge
                status={session.active ? "success" : "neutral"}
                label={session.active ? "Session Open" : "Session Closed"}
              />
              {session.lateThreshold && (
                <span className="text-[11px] text-[#78716C] bg-[#FAFAF9] border border-[#E7E5E4] px-2 py-0.5 rounded-[999px]">
                  Late after {session.lateThreshold}m
                </span>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: ATTENDANCE ROSTER */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
              <div>
                <h3 className="text-[14px] font-semibold text-[#1C1917]">
                  Verified Attendees
                </h3>
                <p className="text-[12px] text-[#78716C]">Real-time student check-in feed.</p>
              </div>

              <div className="flex items-center gap-2 text-[12px] tabular-nums">
                <span className="text-[#15803D] font-medium">{presentCount} Present</span>
                <span>•</span>
                <span className="text-[#B45309] font-medium">{lateCount} Late</span>
              </div>
            </div>

            {attendances.length === 0 ? (
              <div className="py-12 text-center text-[#78716C]">
                <Users size={24} strokeWidth={1.5} className="mx-auto mb-2 text-[#A8A29E]" />
                <p className="text-[13px] font-medium text-[#1C1917]">No check-ins yet</p>
                <p className="text-[12px]">Students will appear here as they enter the code or scan the QR.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#E7E5E4] -mx-5 px-5">
                {attendances.map((record: any) => {
                  const studentName = record.student?.name || "Student";
                  const isLate = record.status === "LATE";

                  return (
                    <div
                      key={record.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5">
                        <Avatar
                          name={studentName}
                          src={record.student?.avatar}
                          size="sm"
                        />
                        <div>
                          <p className="text-[13px] font-semibold text-[#1C1917]">
                            {studentName}
                          </p>
                          <p className="text-[11px] text-[#78716C] tabular-nums">
                            {record.student?.email}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-[11px] text-[#78716C] tabular-nums">
                          {record.createdAt
                            ? format(new Date(record.createdAt), "h:mm:ss a")
                            : ""}
                        </span>
                        <StatusBadge
                          status={isLate ? "warning" : "success"}
                          label={isLate ? "Late" : "Present"}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
