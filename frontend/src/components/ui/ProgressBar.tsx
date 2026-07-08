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
