import React, { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
  onClick?: () => void;
  noPadding?: boolean;
  style?: React.CSSProperties;
}

const GlassCard = ({ children, className, onClick, noPadding = false, style, ...props }: GlassCardProps) => {
  return (
    <div 
      onClick={onClick}
      style={style}
      {...props}
      className={cn(
        "glass fu",
        !noPadding && "p-6",
        onClick && "cursor-pointer",
        className
      )}
    >
      {children}
    </div>
  );
};

export default GlassCard;

