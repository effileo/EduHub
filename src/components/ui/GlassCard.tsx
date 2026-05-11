import React, { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  noPadding?: boolean;
}

const GlassCard = ({ children, className, onClick, noPadding = false }: GlassCardProps) => {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "glass-card animate-fade-up",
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
