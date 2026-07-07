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

  return (
    <div className={cn("relative w-full group", className)}>
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-[28px] border border-[#E3E7EE] bg-white shadow-[0_12px_36px_rgba(18,128,107,0.08)] transition-transform duration-300 group-hover:shadow-[0_18px_44px_rgba(18,128,107,0.14)]",
          aspectStyles[aspectRatio]
        )}
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
        />
      </div>

      {overlayChip && (
        <div className="absolute -bottom-5 sm:-bottom-6 left-6 sm:left-8 right-6 sm:right-auto z-10">
          {overlayChip}
        </div>
      )}
    </div>
  );
};

export default ImageCard;
