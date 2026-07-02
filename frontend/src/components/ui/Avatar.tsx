import React from "react";
import { cn } from "@/lib/utils";

export interface AvatarProps {
  name?: string;
  avatar?: string | null;
  src?: string | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  shape?: "circle" | "square";
  className?: string;
  role?: string;
}

export const Avatar = ({
  name = "User",
  avatar,
  src,
  size = "md",
  shape = "circle",
  className,
}: AvatarProps) => {
  const imageSrc = avatar || src;
  const initials = (name || "U")
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "U";

  const sizeClasses = {
    xs: "w-6 h-6 text-[10px]",
    sm: "w-7 h-7 text-[11px]",
    md: "w-8 h-8 text-[12px]",
    lg: "w-10 h-10 text-[14px]",
    xl: "w-14 h-14 text-[18px]",
  };

  const shapeClasses = shape === "circle" ? "rounded-full" : "rounded-[8px]";

  return (
    <div
      className={cn(
        "relative shrink-0 flex items-center justify-center font-semibold text-[#1C1917] bg-[#F5F5F4] border border-[#E7E5E4] overflow-hidden select-none",
        sizeClasses[size],
        shapeClasses,
        className
      )}
    >
      {imageSrc ? (
        <img src={imageSrc} alt={name} className="w-full h-full object-cover" />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
};

export default Avatar;
