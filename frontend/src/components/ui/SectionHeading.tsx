import React from "react";
import { cn } from "@/lib/utils";
import Badge from "./Badge";

export interface SectionHeadingProps {
  badge?: string;
  title: React.ReactNode;
  subtitle?: string;
  align?: "center" | "left";
  underlineAccent?: boolean;
  className?: string;
}

export const SectionHeading = ({
  badge,
  title,
  subtitle,
  align = "center",
  underlineAccent = false,
  className,
}: SectionHeadingProps) => {
  const isCenter = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col",
        isCenter ? "items-center text-center mx-auto" : "items-start text-left",
        className
      )}
