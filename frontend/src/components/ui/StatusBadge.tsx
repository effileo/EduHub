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
