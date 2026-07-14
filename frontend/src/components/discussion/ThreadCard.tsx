import React from "react";
import Link from "next/link";
import { MessageSquare, Pin, CheckCircle2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import Avatar from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

interface ThreadCardProps {
  thread: any;
  courseId: string;
}

export default function ThreadCard({ thread, courseId }: ThreadCardProps) {
  return (
    <Link
      href={`/courses/${courseId}/discussion/${thread.id}`}
      className={cn(
        "block p-4 rounded-[12px] border transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        thread.isPinned
          ? "bg-[#F0FDFA] border-[#0F766E]/30 hover:border-[#0F766E]"
          : "bg-white border-[#E7E5E4] hover:border-[#0F766E]/40"
      )}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 flex-wrap">
          {thread.isPinned && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0F766E] bg-white border border-[#0F766E]/20 px-2 py-0.5 rounded-[999px]">
              <Pin size={11} strokeWidth={1.5} className="fill-current" />
              <span>Pinned</span>
            </span>
          )}
          {thread.isResolved && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#15803D] bg-[#F0FDF4] border border-[#15803D]/20 px-2 py-0.5 rounded-[999px]">
              <CheckCircle2 size={11} strokeWidth={1.5} />
              <span>Resolved</span>
