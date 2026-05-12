import React, { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'pink' | 'blue' | 'violet';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const Badge = ({ children, variant = 'default', className }: BadgeProps) => {
  const variants = {
    default: 'badge-indigo',
    success: 'badge-emerald',
    warning: 'badge-amber',
    danger: 'badge-red',
    info: 'badge-blue',
    purple: 'badge-violet',
    pink: 'badge-pink',
    blue: 'badge-blue',
    violet: 'badge-violet',
  };

  return (
    <span className={cn(
      "badge",
      variants[variant],
      className
    )}>
      {children}
    </span>
  );
};

export default Badge;

