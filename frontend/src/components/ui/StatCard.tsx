import React from 'react';
import { LucideIcon, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import GlassCard from './GlassCard';
import { cn } from '@/lib/utils';

interface StatCardProps {
  icon: any; // Allow for LucideIcon, string (emoji), or ReactNode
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
  accentColor = 'var(--accent)',
  className 
}: StatCardProps) => {
  const renderIcon = () => {
    if (typeof Icon === 'string') return <span className="text-[16px]">{Icon}</span>;
    if (typeof Icon === 'function' || (typeof Icon === 'object' && Icon !== null)) {
      return <Icon size={18} />;
    }
    return Icon;
  };

  return (
    <GlassCard className={cn("flex flex-col gap-3", className)}>
      <div 
        className="w-[34px] h-[34px] rounded-[10px] flex items-center justify-center transition-transform duration-300"
        style={{ backgroundColor: `${accentColor}1F`, color: accentColor }}
      >
        {renderIcon()}
      </div>
      
      <div>
        <h3 className="text-[28px] font-[800] text-[var(--text-heading)] font-[var(--font-display)] leading-none">
          {value}
        </h3>
        <p className="text-[11px] font-[var(--font-body)] text-[var(--text-secondary)] mt-1.5 uppercase tracking-wider font-medium">
          {label}
        </p>
      </div>

      {trend && (
        <div className="mt-1">
          <span className={cn(
            "badge",
            trendIsPositive ? "badge-emerald" : "badge-red"
          )}>
            {trendIsPositive ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
            {trend}
          </span>
        </div>
      )}
    </GlassCard>
  );
};

export default StatCard;

