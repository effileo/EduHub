import React from "react";
import { cn } from "@/lib/utils";

interface PageBannerProps {
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export default function PageBanner({
  eyebrow,
  title,
  subtitle,
  action,
  className,
}: PageBannerProps) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#E7E5E4] mb-6",
        className
