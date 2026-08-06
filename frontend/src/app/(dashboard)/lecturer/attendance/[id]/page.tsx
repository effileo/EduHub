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

