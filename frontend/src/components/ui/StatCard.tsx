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
