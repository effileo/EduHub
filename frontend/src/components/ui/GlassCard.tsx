import React, { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
  onClick?: () => void;
  noPadding?: boolean;
  style?: React.CSSProperties;
}

export const GlassCard = ({
  children,
  className,
  onClick,
  noPadding = false,
  style,
  ...props
}: GlassCardProps) => {
  return (
    <div
      onClick={onClick}
      style={style}
      {...props}
      className={cn(
        "bg-white border border-[#E7E5E4] rounded-[12px] shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        !noPadding && "p-5",
        onClick && "cursor-pointer hover:border-[#D6D3D1] transition-colors duration-150",
        className
      )}
    >
      {children}
    </div>
  );
};

export default GlassCard;
