"use client";

import React, { useRef, useState, useEffect } from "react";
import { cn } from "@/lib/utils";

export interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  disabled?: boolean;
  error?: boolean;
  className?: string;
  autoFocus?: boolean;
}

export const OtpInput = ({
  length = 4,
  value,
  onChange,
  onComplete,
  disabled = false,
  error = false,
  className,
  autoFocus = false,
}: OtpInputProps) => {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);

  // Pad or slice string to length
  const digits = Array.from({ length }, (_, i) => value[i] || "");

  useEffect(() => {
    if (autoFocus && inputsRef.current[0]) {
      inputsRef.current[0].focus();
    }
  }, [autoFocus]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const char = e.target.value.slice(-1);
    // Only accept numeric or alphanumeric
    if (char && !/^[0-9a-zA-Z]$/.test(char)) return;

    const newDigits = [...digits];
    newDigits[index] = char;
    const nextVal = newDigits.join("");
    onChange(nextVal);

    if (char && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }

    if (nextVal.length === length && onComplete) {
      onComplete(nextVal);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace") {
      if (!digits[index] && index > 0) {
        const newDigits = [...digits];
        newDigits[index - 1] = "";
        onChange(newDigits.join(""));
        inputsRef.current[index - 1]?.focus();
      } else {
        const newDigits = [...digits];
        newDigits[index] = "";
        onChange(newDigits.join(""));
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const paste = e.clipboardData.getData("text").trim().slice(0, length);
    onChange(paste);
    if (paste.length === length) {
      inputsRef.current[length - 1]?.focus();
      if (onComplete) onComplete(paste);
    } else {
      inputsRef.current[paste.length]?.focus();
    }
  };

  return (
    <div className={cn("flex items-center justify-center gap-2.5", className)}>
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            inputsRef.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digits[i] || ""}
          disabled={disabled}
          onChange={(e) => handleChange(e, i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          onPaste={handlePaste}
          onFocus={() => setFocusedIndex(i)}
          onBlur={() => setFocusedIndex(-1)}
          aria-label={`Digit ${i + 1} of ${length}`}
          className={cn(
            "w-12 h-14 text-center text-[22px] font-semibold tabular-nums rounded-[8px] bg-white border transition-all duration-150 outline-none select-none",
            error
              ? "border-[#B91C1C] text-[#B91C1C] bg-[#FEF2F2]/30 focus:ring-2 focus:ring-[#B91C1C]"
              : focusedIndex === i
              ? "border-[#0F766E] shadow-[0_0_0_2px_#FFFFFF,0_0_0_4px_#0F766E] text-[#1C1917]"
              : "border-[#E7E5E4] text-[#1C1917] hover:border-[#D6D3D1]",
            disabled && "opacity-50 cursor-not-allowed bg-[#F5F5F4]"
          )}
        />
      ))}
    </div>
  );
};

export default OtpInput;

