import React from "react";
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastVariant = "success" | "error" | "warning" | "info";

export interface ToastProps {
  title?: string;
  message: string;
  variant?: ToastVariant;
  onClose?: () => void;
  className?: string;
}

export const Toast = ({
  title,
  message,
  variant = "info",
  onClose,
  className,
}: ToastProps) => {
  const icons = {
    success: <CheckCircle2 size={16} className="text-[#15803D] shrink-0" strokeWidth={1.5} />,
    error: <AlertCircle size={16} className="text-[#B91C1C] shrink-0" strokeWidth={1.5} />,
    warning: <AlertTriangle size={16} className="text-[#B45309] shrink-0" strokeWidth={1.5} />,
    info: <Info size={16} className="text-[#0F766E] shrink-0" strokeWidth={1.5} />,
  };

  const borderStyles = {
    success: "border-[#BBF7D0]",
    error: "border-[#FECACA]",
    warning: "border-[#FDE68A]",
    info: "border-[#E7E5E4]",
  };

  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-2.5 p-3.5 bg-white border rounded-[8px] shadow-[0_4px_12px_rgba(0,0,0,0.08)] max-w-sm text-[13px]",
        borderStyles[variant],
        className
      )}
    >
      <div className="pt-0.5">{icons[variant]}</div>
      <div className="flex-1 min-w-0">
        {title && <p className="font-semibold text-[#1C1917] mb-0.5">{title}</p>}
        <p className="text-[#57534E] leading-normal">{message}</p>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-[#78716C] hover:text-[#1C1917] p-0.5 rounded-[4px] transition-colors"
          aria-label="Close notification"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
};

export default Toast;

