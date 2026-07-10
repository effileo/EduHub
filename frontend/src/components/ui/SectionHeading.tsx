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
    >
      {badge && (
        <Badge variant="coral" className="mb-4">
          {badge}
        </Badge>
      )}

      <h2 className="font-semibold text-3xl sm:text-4xl md:text-5xl tracking-tight text-[#14171F] leading-tight">
        {title}
      </h2>

      {underlineAccent && (
        <div
          className={cn(
            "h-1.5 w-14 rounded-full bg-[#F45B3B] mt-4",
            isCenter ? "mx-auto" : ""
          )}
        />
      )}

      {subtitle && (
        <p className="mt-4 text-[#5E6573] text-base sm:text-lg leading-relaxed max-w-xl">
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default SectionHeading;
