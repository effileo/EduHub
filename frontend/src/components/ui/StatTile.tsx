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
