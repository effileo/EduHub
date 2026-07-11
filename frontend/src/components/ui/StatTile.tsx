import React, { ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import ProgressBar from "./ProgressBar";

export interface StatTileProps {
  label: string;
  value: string | number | null | undefined;
  delta?: string;
  trend?: string;
  deltaType?: "positive" | "negative" | "neutral";
  progress?: number; // 0 to 100
  progressVariant?: "brand" | "warning" | "danger" | "success" | "neutral";
  icon?: LucideIcon;
  emptyText?: string;
  className?: string;
}

export const StatTile = ({
  label,
  value,
  delta,
  trend,
  deltaType = "neutral",
  progress,
  progressVariant = "brand",
  icon: Icon,
  emptyText = "No data yet",
  className,
}: StatTileProps) => {
  const displayDelta = delta || trend;
  const isZeroOrEmpty =
    value === null ||
    value === undefined ||
    value === "" ||
    (typeof value === "number" && value === 0 && !progress && !displayDelta);

  const deltaStyles = {
    positive: "text-[#15803D]",
    negative: "text-[#B91C1C]",
    neutral: "text-[#78716C]",
  };

  return (
    <div
      className={cn(
        "bg-white border border-[#E7E5E4] rounded-[12px] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col justify-between min-h-[104px]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-[12px] font-medium text-[#57534E] truncate">
          {label}
        </span>
        {Icon && (
          <Icon size={15} strokeWidth={1.5} className="text-[#78716C] shrink-0" />
        )}
      </div>

      <div className="my-auto">
        {isZeroOrEmpty && emptyText ? (
          <div className="flex items-baseline gap-2">
            <span className="text-[20px] font-semibold text-[#1C1917] tabular-nums">
              {value ?? "-"}
            </span>
            <span className="text-[11px] text-[#78716C]">
              {emptyText}
            </span>
          </div>
        ) : (
          <div className="text-[24px] font-semibold text-[#1C1917] tabular-nums leading-none tracking-tight">
            {value}
          </div>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 pt-1">
        {progress !== undefined ? (
          <div className="w-full">
            <ProgressBar value={progress} size="sm" variant={progressVariant} />
          </div>
        ) : displayDelta ? (
          <span className={cn("text-[11px] font-medium tabular-nums", deltaStyles[deltaType])}>
            {displayDelta}
          </span>
        ) : (
          <span className="text-[11px] text-[#78716C]">
            Active
          </span>
        )}
      </div>
    </div>
  );
};

export default StatTile;

