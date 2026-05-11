import React, { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  overline: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}

const PageHeader = ({ overline, title, subtitle, actions, className }: PageHeaderProps) => {
  return (
    <div className={cn("flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8", className)}>
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <div className="w-[2px] h-6 bg-[var(--accent-grad)] rounded-full" />
          <span className="text-[11px] font-bold text-[var(--accent-primary)] uppercase tracking-[0.2em] font-['DM_Sans']">
            {overline}
          </span>
        </div>
        <h1 className="text-[28px] md:text-[32px] font-bold text-[var(--text-primary)] font-['Plus_Jakarta_Sans'] leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-[var(--text-secondary)] font-['DM_Sans'] max-w-2xl">
            {subtitle}
          </p>
        )}
      </div>
      
      {actions && (
        <div className="flex items-center gap-3">
          {actions}
        </div>
      )}
    </div>
  );
};

export default PageHeader;
