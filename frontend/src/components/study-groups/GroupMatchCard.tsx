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
                className="inline-flex items-center gap-1 text-[11px] text-[#57534E] bg-[#FAFAF9] border border-[#E7E5E4] px-2 py-0.5 rounded-[6px]"
              >
                <Tag size={10} strokeWidth={1.5} className="text-[#78716C]" />
                {tag}
              </span>
            ))
          ) : (
            <span className="text-[12px] text-[#78716C]">No tags specified</span>
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-[#E7E5E4] flex items-center justify-end">
        {group.isMember ? (
          <Link
            href={`/student/study-groups/${group.id}`}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[#1C1917] bg-[#FAFAF9] hover:bg-[#F5F5F4] border border-[#E7E5E4] rounded-[8px] transition-colors"
          >
            <span>Open Workspace</span>
            <ArrowRight size={14} strokeWidth={1.5} />
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => onJoin && onJoin(group.id)}
            disabled={isJoining}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-50 rounded-[8px] transition-colors cursor-pointer"
          >
            {isJoining ? "Joining..." : "Join Group"}
          </button>
        )}
      </div>
    </div>
  );
}
