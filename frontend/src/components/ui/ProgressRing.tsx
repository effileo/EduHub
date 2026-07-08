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
