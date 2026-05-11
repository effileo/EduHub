import React, { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const Badge = ({ children, variant = 'default', className }: BadgeProps) => {
  const variants = {
    default: 'bg-white/10 text-[var(--text-secondary)]',
    success: 'bg-[var(--accent-success)]/10 text-[var(--accent-success)]',
    warning: 'bg-[var(--accent-warning)]/10 text-[var(--accent-warning)]',
    danger: 'bg-[var(--accent-danger)]/10 text-[var(--accent-danger)]',
    info: 'bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]',
    purple: 'bg-[var(--accent-secondary)]/10 text-[var(--accent-secondary)]',
  };

  return (
    <span className={cn(
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold font-['DM_Sans'] tracking-wide",
      variants[variant],
      className
    )}>
      {children}
    </span>
  );
};

export default Badge;
