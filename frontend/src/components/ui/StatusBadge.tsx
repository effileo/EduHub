import React, { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type StatusBadgeVariant =
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "brand";

export interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
  label?: ReactNode;
  variant?: StatusBadgeVariant;
  status?: StatusBadgeVariant | string;
  size?: "sm" | "md";
  dot?: boolean;
  icon?: ReactNode;
}

export const StatusBadge = ({
  children,
  label,
  variant,
  status,
  size = "sm",
  dot = true,
  icon,
  className,
  ...props
}: StatusBadgeProps) => {
  const rawVariant = (variant || status || "neutral").toString().toLowerCase();
  const safeVariant: StatusBadgeVariant =
    rawVariant === "success" || rawVariant === "warning" || rawVariant === "danger" || rawVariant === "brand"
      ? rawVariant
      : "neutral";

  const content = children ?? label;

  const variantStyles: Record<StatusBadgeVariant, { container: string; dot: string }> = {
    neutral: {
      container: "bg-[#F5F5F4] text-[#57534E] border-[#E7E5E4]",
      dot: "bg-[#78716C]",
    },
    success: {
      container: "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]",
      dot: "bg-[#15803D]",
    },
    warning: {
      container: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
      dot: "bg-[#B45309]",
    },
    danger: {
      container: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
      dot: "bg-[#B91C1C]",
    },
    brand: {
      container: "bg-[#F0FDFA] text-[#0F766E] border-[#CCFBF1]",
      dot: "bg-[#0F766E]",
    },
  };

  const sizeStyles = {
    sm: "px-2 py-0.5 text-[11px] gap-1.5",
    md: "px-2.5 py-1 text-xs gap-1.5",
  };

  const current = variantStyles[safeVariant] || variantStyles.neutral;

  return (
    <span
      className={cn(
        "inline-flex items-center font-medium rounded-full border tracking-normal select-none",
        sizeStyles[size],
        current.container,
        className
      )}
      {...props}
    >
      {dot && !icon && (
        <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", current.dot)} aria-hidden="true" />
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      <span className="truncate">{content}</span>
    </span>
  );
};

export default StatusBadge;

