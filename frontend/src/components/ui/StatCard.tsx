import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import CountUp from "./CountUp";

export interface StatCardProps {
  icon?: any;
  label: string;
  value: string | number;
  trend?: string;
  trendIsPositive?: boolean;
  accentColor?: string;
  accentType?: "teal" | "coral" | "dark";
  className?: string;
}

export const StatCard = ({
  icon: Icon,
  label,
  value,
  trend,
  trendIsPositive = true,
  className,
}: StatCardProps) => {
  return (
    <div
      className={cn(
        "bg-white border border-[#E7E5E4] rounded-[12px] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col justify-between",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-[12px] font-medium text-[#57534E]">
          {label}
        </span>
        {Icon && typeof Icon === "function" && (
          <Icon size={16} strokeWidth={1.5} className="text-[#78716C]" />
        )}
      </div>

      <div className="text-[26px] font-semibold text-[#1C1917] tabular-nums leading-none tracking-tight">
        <CountUp value={value} />
      </div>

      {trend && (
        <div className="mt-2 text-[11px] font-medium">
          <span
            className={cn(
              trendIsPositive ? "text-[#15803D]" : "text-[#B91C1C]"
            )}
          >
            {trend}
          </span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
