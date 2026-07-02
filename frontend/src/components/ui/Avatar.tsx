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

