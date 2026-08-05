import React, { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'pink' | 'blue' | 'violet' | 'indigo' | 'emerald' | 'amber' | 'red' | 'soft';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const Badge = ({ children, variant = 'default', className }: BadgeProps) => {
  const variants: Record<string, string> = {
    default: 'badge-indigo',
    success: 'badge-emerald',
    warning: 'badge-amber',
    danger: 'badge-red',
    info: 'badge-blue',
    purple: 'badge-violet',
    pink: 'badge-pink',
    blue: 'badge-blue',
    violet: 'badge-violet',
    indigo: 'badge-indigo',
    emerald: 'badge-emerald',
    amber: 'badge-amber',
    red: 'badge-red',
    soft: 'bg-white/5 text-slate-500 border border-white/10'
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

