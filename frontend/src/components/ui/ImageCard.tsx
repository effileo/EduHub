import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export interface ImageCardProps {
  src: string;
  alt: string;
  aspectRatio?: "video" | "square" | "portrait" | "wide";
  priority?: boolean;
  overlayChip?: React.ReactNode;
  className?: string;
}

export const ImageCard = ({
  src,
  alt,
  aspectRatio = "video",
  priority = false,
  overlayChip,
  className,
}: ImageCardProps) => {
  const aspectStyles = {
    square: "aspect-square",
    video: "aspect-[4/3] sm:aspect-[16/10]",
    portrait: "aspect-[3/4]",
    wide: "aspect-[16/9]",
  };

