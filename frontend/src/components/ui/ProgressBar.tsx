import React from "react";
import { cn } from "@/lib/utils";

export interface ProgressBarProps {
  value: number;
  max?: number;
  variant?: "brand" | "warning" | "danger" | "success" | "neutral";
  size?: "sm" | "md";
  className?: string;
  ariaLabel?: string;
}

export const ProgressBar = ({
  value,
  max = 100,
  variant = "brand",
  size = "sm",
  className,
  ariaLabel = "Progress indicator"
}: ProgressBarProps) => {
  const percentage = Math.min(100, Math.max(0, Math.round((value / max) * 100)));

  const variantStyles = {
    brand: "bg-[#0F766E]",
    success: "bg-[#15803D]",
    warning: "bg-[#B45309]",
    danger: "bg-[#B91C1C]",
    neutral: "bg-[#78716C]",
  };

  const heightStyles = {
    sm: "h-1.5",
    md: "h-2.5",
  };

  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={ariaLabel}
      className={cn("w-full bg-[#E7E5E4] rounded-full overflow-hidden", heightStyles[size], className)}
    >
      <div
        className={cn("h-full rounded-full transition-all duration-300 ease-out", variantStyles[variant])}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

export default ProgressBar;

