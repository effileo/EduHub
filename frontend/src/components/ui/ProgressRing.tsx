import React from "react";
import { cn } from "@/lib/utils";

export interface ProgressRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  variant?: "brand" | "success" | "warning" | "danger";
  label?: string;
  showText?: boolean;
  className?: string;
}

export const ProgressRing = ({
  percentage,
  size = 72,
  strokeWidth = 6,
  variant = "brand",
  label,
  showText = true,
  className
}: ProgressRingProps) => {
  const clamped = Math.min(100, Math.max(0, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const strokeColors = {
    brand: "#0F766E",
    success: "#15803D",
    warning: "#B45309",
    danger: "#B91C1C",
  };

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#E7E5E4"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColors[variant]}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      {showText && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[15px] font-semibold text-[#1C1917] tabular-nums leading-none">
            {clamped}%
          </span>
          {label && (
            <span className="text-[10px] text-[#78716C] mt-0.5 leading-none font-medium">
              {label}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default ProgressRing;

