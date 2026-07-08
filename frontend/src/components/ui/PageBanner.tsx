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
      )}
    >
      <div className="space-y-1">
        {eyebrow && (
          <p className="text-[12px] font-medium uppercase tracking-[0.05em] text-[#78716C]">
            {eyebrow}
          </p>
        )}
        <div className="text-[28px] font-semibold text-[#1C1917] tracking-normal leading-tight">
          {title}
        </div>
        {subtitle && (
          <div className="text-[13px] text-[#57534E] leading-normal">
            {subtitle}
          </div>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
