import React from "react";
import { cn } from "@/lib/utils";

export interface StatItem {
  value: string;
  label: string;
}

export interface StatChipProps {
  stats: StatItem[];
  className?: string;
}

export const StatChip = ({ stats, className }: StatChipProps) => {
  return (
    <div
      className={cn(
        "bg-white/94 backdrop-blur-xl border border-[#E3E7EE] rounded-[20px] p-4 sm:p-5 shadow-[0_16px_36px_rgba(18,128,107,0.08)] flex items-center justify-between gap-4 sm:gap-6",
        className
      )}
    >
      {stats.map((stat, idx) => (
        <React.Fragment key={stat.label}>
          {idx > 0 && <div className="w-px h-10 bg-[#E3E7EE] shrink-0" />}
          <div className="flex flex-col">
            <span className="font-[var(--font-heading)] font-extrabold text-2xl sm:text-3xl text-[#14171F] tracking-tight leading-none tabular-nums">
              {stat.value}
            </span>
            <span className="text-xs text-[#5E6573] font-medium mt-1 font-[var(--font-body)]">
              {stat.label}
            </span>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
};

export default StatChip;
