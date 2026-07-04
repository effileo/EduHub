import React, { forwardRef } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "dark" | "danger";
  size?: "sm" | "md" | "lg";
  href?: string;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className,
      variant = "primary",
      size = "md",
      href,
      icon,
      iconRight,
      fullWidth = false,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-bold rounded-[8px] transition-all duration-200 cursor-pointer select-none disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]";

    const sizeStyles = {
      sm: "h-9 px-4 text-xs gap-1.5",
      md: "h-11 px-6 text-sm gap-2",
      lg: "h-12 px-7 text-sm md:text-base gap-2.5",
    };

    const variantStyles = {
      primary:
        "bg-gradient-to-b from-[#1A8F7A] to-[#0F6B5B] hover:from-[#0F6B5B] hover:to-[#0E4F45] text-white border border-[#12806B] shadow-[0_10px_24px_rgba(18,128,107,0.25)] hover:shadow-[0_14px_28px_rgba(18,128,107,0.35)] hover:-translate-y-0.5",
