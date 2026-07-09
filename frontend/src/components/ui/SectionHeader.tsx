import React, { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SectionHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

export const SectionHeader = ({
  title,
  description,
  actions,
  className,
}: SectionHeaderProps) => {
  return (
    <div className={cn("flex items-center justify-between gap-3 mb-3", className)}>
      <div>
        <h2 className="text-[16px] font-semibold text-[#1C1917] tracking-normal">
          {title}
        </h2>
        {description && (
          <p className="text-[12px] text-[#78716C] mt-0.5">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="shrink-0">{actions}</div>}
    </div>
  );
};

export default SectionHeader;

