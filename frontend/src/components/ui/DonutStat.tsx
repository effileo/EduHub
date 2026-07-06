"use client";

import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface DonutStatProps {
  name: string;
  pct: number;
  className?: string;
}

export default function DonutStat({ name, pct, className }: DonutStatProps) {
  const [mounted, setMounted] = useState(false);
  const r = 32;
  const c = 2 * Math.PI * r; // ~201.06
  const isLow = pct < 75;
  const targetOffset = c * (1 - pct / 100);

  useEffect(() => {
    // Trigger stroke animation on mount
    const timer = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={cn("flex flex-col items-center text-center group", className)}>
      <div className="relative w-24 h-24 flex items-center justify-center">
        <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90">
          {/* Track */}
          <circle 
            cx="40" 
            cy="40" 
            r={r} 
            className="fill-none stroke-[#E3F2EF]" 
            strokeWidth="9" 
          />
          {/* Animated Progress Ring */}
          <circle 
            cx="40" 
            cy="40" 
            r={r} 
            className={cn(
              "fill-none transition-all duration-700 ease-out",
              isLow ? "stroke-[#F45B3B]" : "stroke-[#12806B]"
            )}
            strokeWidth="9" 
            strokeLinecap="round" 
            strokeDasharray={c} 
            strokeDashoffset={mounted ? targetOffset : c} 
          />
        </svg>

        {/* Center Percentage */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span 
            className={cn(
              "font-[var(--font-heading)] text-lg font-extrabold tabular-nums leading-none",
              isLow ? "text-[#F45B3B]" : "text-[#14171F]"
            )}
          >
            {pct}%
          </span>
        </div>
      </div>

      {/* Course Name with Ellipsis & Tooltip */}
      <div className="mt-2 w-full max-w-[120px]">
        <p 
          className="text-xs font-bold text-[#14171F] truncate group-hover:text-[#12806B] transition-colors" 
          title={name}
        >
          {name}
        </p>

        {/* Status Dot / Label */}
        <div className="mt-1 flex items-center justify-center gap-1.5 text-[11px] font-bold">
          <span 
            className={cn(
              "w-1.5 h-1.5 rounded-full shrink-0",
              isLow ? "bg-[#F45B3B]" : "bg-emerald-500"
            )} 
            aria-hidden="true" 
          />
          <span className={cn(isLow ? "text-[#F45B3B]" : "text-emerald-700")}>
            {isLow ? "At Risk" : "Good"}
          </span>
        </div>
      </div>
    </div>
  );
}
