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
