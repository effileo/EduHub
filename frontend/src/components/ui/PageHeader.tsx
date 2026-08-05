import React, { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  overline: string;
  title: string;
  subtitle?: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

const PageHeader = ({ overline, title, subtitle, description, actions, className }: PageHeaderProps) => {
  const finalSubtitle = subtitle || description;
  
  return (
    <div className={cn("flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8", className)}>
      <div className="space-y-1">
        <div className="border-l-[3px] border-[var(--accent)] pl-[6px] h-5 flex items-center mb-2">
          <span className="text-[10px] font-[600] text-[var(--accent)] uppercase tracking-[0.09em] font-[var(--font-display)]">
            {overline}
          </span>
        </div>
        <h1 className="text-[22px] md:text-[28px] font-[700] text-[var(--text-heading)] font-[var(--font-display)] leading-tight">
          {title}
        </h1>
        {finalSubtitle && (
          <p className="text-[13px] text-[var(--text-secondary)] font-[var(--font-body)] max-w-2xl">
            {finalSubtitle}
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

