import React, { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface PageHeaderProps {
  title: string;
  overline?: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

export const PageHeader = ({
  title,
  overline,
  description,
  actions,
  className,
}: PageHeaderProps) => {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#E7E5E4] mb-6",
        className
      )}
    >
      <div className="space-y-1">
        {overline && (
          <p className="text-[12px] font-medium uppercase tracking-[0.05em] text-[#78716C]">
            {overline}
          </p>
        )}
        <h1 className="text-[28px] font-semibold text-[#1C1917] tracking-normal leading-tight">
          {title}
        </h1>
        {description && (
          <p className="text-[13px] text-[#57534E] leading-normal">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-2.5 shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
};

export default PageHeader;
