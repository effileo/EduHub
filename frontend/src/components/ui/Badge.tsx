import React, { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "default"
  | "teal"
  | "coral"
  | "accent"
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "blue"
  | "emerald"
  | "amber"
  | "red"
  | "neutral"
  | "soft"
  | "brand"
  | (string & {});

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  variant?: BadgeVariant;
  icon?: ReactNode;
  size?: "sm" | "md";
  dot?: boolean;
}

export const Badge = ({
  children,
  variant = "default",
  icon,
  size = "sm",
  dot = false,
  className,
  ...props
}: BadgeProps) => {
  const variantStyles: Record<string, string> = {
    default: "bg-[#F0FDFA] text-[#0F766E] border-[#CCFBF1]",
    teal: "bg-[#F0FDFA] text-[#0F766E] border-[#CCFBF1]",
    brand: "bg-[#F0FDFA] text-[#0F766E] border-[#CCFBF1]",
    primary: "bg-[#0F766E] text-white border-[#0F766E]",
    coral: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
    accent: "bg-[#F0FDFA] text-[#0F766E] border-[#CCFBF1]",
    success: "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]",
    emerald: "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]",
    warning: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
    amber: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
    danger: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
    red: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
    info: "bg-[#F0FDFA] text-[#0F766E] border-[#CCFBF1]",
    blue: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
    neutral: "bg-[#F5F5F4] text-[#57534E] border-[#E7E5E4]",
    soft: "bg-[#FFFFFF] text-[#57534E] border-[#E7E5E4]",
  };

  const sizeStyles = {
    sm: "px-2 py-0.5 text-[11px] gap-1",
    md: "px-2.5 py-1 text-xs gap-1.5",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center font-medium rounded-full border tracking-normal select-none",
        sizeStyles[size],
        variantStyles[variant] || variantStyles.default,
        className
      )}
      {...props}
    >
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0 opacity-80" aria-hidden="true" />}
      {icon && <span className="shrink-0">{icon}</span>}
      <span className="truncate">{children}</span>
    </span>
  );
};

export default Badge;
