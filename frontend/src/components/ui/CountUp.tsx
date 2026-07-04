"use client";

import React, { useEffect, useState } from 'react';

interface CountUpProps {
  value: string | number;
  duration?: number;
  className?: string;
}

export default function CountUp({ value, duration = 600, className }: CountUpProps) {
  const [displayValue, setDisplayValue] = useState<string | number>(value);

  useEffect(() => {
    // If reduced motion is requested, render value immediately
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayValue(value);
      return;
    }

    const strVal = String(value);
    const match = strVal.match(/^([^\d.]*)(\d+(?:\.\d+)?)(.*)$/);
    if (!match) {
      setDisplayValue(value);
      return;
    }

    const prefix = match[1] || '';
    const numericTarget = parseFloat(match[2]);
    const suffix = match[3] || '';
    const isDecimal = match[2].includes('.');
    const decimalPlaces = isDecimal ? match[2].split('.')[1].length : 0;

    let startTimestamp: number | null = null;
    let animationFrameId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      // Ease out cubic
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const currentNum = numericTarget * easedProgress;

      setDisplayValue(
        `${prefix}${isDecimal ? currentNum.toFixed(decimalPlaces) : Math.round(currentNum)}${suffix}`
      );

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      } else {
        setDisplayValue(strVal);
      }
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [value, duration]);

  return <span className={className}>{displayValue}</span>;
}
