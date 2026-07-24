import React from "react";
import Link from "next/link";
import { Users, Tag, ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface GroupMatchCardProps {
  group: any;
  onJoin?: (id: string) => void;
  isJoining?: boolean;
}

export default function GroupMatchCard({ group, onJoin, isJoining }: GroupMatchCardProps) {
  const memberCount = group._count?.members ?? (group.members?.length || 0);

  return (
    <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-[#0F766E]/40 transition-colors flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center px-2 py-0.5 rounded-[999px] text-[11px] font-medium bg-[#F0FDFA] text-[#0F766E] border border-[#0F766E]/20">
            {group.courseId}
          </span>
          <div className="inline-flex items-center gap-1 text-[12px] font-medium text-[#78716C] tabular-nums">
            <Users size={13} strokeWidth={1.5} />
            <span>{memberCount} {memberCount === 1 ? "member" : "members"}</span>
          </div>
        </div>

        <h3 className="text-[15px] font-semibold text-[#1C1917] mb-2 leading-snug">
          {group.title}
        </h3>

        <div className="flex flex-wrap gap-1.5 mb-5">
          {Array.isArray(group.tags) && group.tags.length > 0 ? (
            group.tags.map((tag: string, i: number) => (
              <span
                key={i}
