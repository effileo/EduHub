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
