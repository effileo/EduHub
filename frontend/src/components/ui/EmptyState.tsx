import React, { ReactNode } from "react";
import { LucideIcon, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  } | ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState = ({
  icon: Icon = Inbox,
  title,
  description,
  action,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) => {
  const resolvedAction =
    action || (actionLabel && onAction ? { label: actionLabel, onClick: onAction } : undefined);

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center p-8 border border-dashed border-[#E7E5E4] rounded-[12px] bg-[#FAFAF9]",
        className
      )}
    >
      <div className="w-10 h-10 rounded-[8px] bg-white border border-[#E7E5E4] flex items-center justify-center text-[#78716C] mb-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <Icon size={20} strokeWidth={1.5} />
      </div>
      <h3 className="text-[14px] font-semibold text-[#1C1917] mb-1">
        {title}
      </h3>
      {description && (
        <p className="text-[13px] text-[#57534E] max-w-sm mb-4 leading-normal">
          {description}
        </p>
      )}
      {resolvedAction && (
        <div className="mt-1">
          {React.isValidElement(resolvedAction) ? (
            resolvedAction
          ) : typeof resolvedAction === "object" && "label" in resolvedAction ? (
            <button
              onClick={resolvedAction.onClick}
              className="btn-secondary h-8 px-3 text-xs"
            >
              {resolvedAction.label}
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
