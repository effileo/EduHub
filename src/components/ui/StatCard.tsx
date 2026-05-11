import React from 'react';
import { LucideIcon, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import GlassCard from './GlassCard';
import { cn } from '@/lib/utils';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  trend?: string;
  trendIsPositive?: boolean;
  accentColor?: string;
  className?: string;
}

const StatCard = ({ 
  icon: Icon, 
  label, 
  value, 
  trend, 
  trendIsPositive = true,
  accentColor = 'var(--accent-primary)',
  className 
}: StatCardProps) => {
  return (
    <GlassCard className={cn("relative overflow-hidden group", className)}>
      <div className="flex items-start justify-between">
        <div className="space-y-4">
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 duration-300"
            style={{ backgroundColor: `${accentColor}26`, color: accentColor }}
          >
            <Icon size={20} />
          </div>
          
          <div>
            <p className="text-[13px] font-['DM_Sans'] text-[var(--text-secondary)] font-medium">
              {label}
            </p>
            <h3 className="text-[32px] font-bold text-[var(--text-primary)] font-['Plus_Jakarta_Sans'] leading-none mt-1">
              {value}
            </h3>
          </div>

          {trend && (
            <div className={cn(
              "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold",
              trendIsPositive 
                ? "bg-[var(--accent-success)]/10 text-[var(--accent-success)]" 
                : "bg-[var(--accent-danger)]/10 text-[var(--accent-danger)]"
            )}>
              {trendIsPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
              {trend}
            </div>
          )}
        </div>

        {/* Decorative Background Icon */}
        <Icon 
          size={80} 
          className="absolute -right-4 -bottom-4 text-white/[0.02] -rotate-12 transition-transform group-hover:scale-110 group-hover:rotate-0 duration-500" 
        />
      </div>
    </GlassCard>
  );
};

export default StatCard;
