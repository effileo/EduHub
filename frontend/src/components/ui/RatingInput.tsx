import React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RatingInputProps {
  value: number; // 1 to 5
  onChange: (val: number) => void;
  max?: number;
  minLabel?: string;
  maxLabel?: string;
  type?: "segmented" | "stars";
  disabled?: boolean;
  className?: string;
}

export const RatingInput = ({
  value,
  onChange,
  max = 5,
  minLabel = "Poor",
  maxLabel = "Excellent",
  type = "segmented",
  disabled = false,
  className,
}: RatingInputProps) => {
  const scores = Array.from({ length: max }, (_, i) => i + 1);

  return (
    <div className={cn("space-y-1.5", className)}>
      {type === "segmented" ? (
        <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Rating selection">
          {scores.map((score) => {
            const isSelected = value === score;
            return (
              <button
                key={score}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={disabled}
                onClick={() => onChange(score)}
                className={cn(
                  "flex-1 h-9 rounded-[8px] text-[13px] font-semibold transition-all duration-150 border outline-none select-none",
                  isSelected
                    ? "bg-[#0F766E] text-white border-[#0F766E] shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                    : "bg-white text-[#57534E] border-[#E7E5E4] hover:bg-[#F5F5F4] hover:text-[#1C1917]",
                  "focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2",
                  disabled && "opacity-50 cursor-not-allowed"
                )}
              >
                {score}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
          {[1, 2, 3, 4, 5].map((score) => {
            const isFilled = value >= score;
            return (
              <button
                key={score}
                type="button"
                role="radio"
                aria-checked={value === score}
                disabled={disabled}
                onClick={() => onChange(score)}
                className={cn(
                  "p-1.5 rounded-[6px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]",
                  isFilled ? "text-[#B45309]" : "text-[#E7E5E4] hover:text-[#D6D3D1]",
                  disabled && "opacity-50 cursor-not-allowed"
                )}
              >
                <Star
                  size={20}
                  strokeWidth={1.5}
                  className={cn(isFilled ? "fill-[#B45309]" : "fill-transparent")}
                />
              </button>
            );
          })}
        </div>
      )}

      {(minLabel || maxLabel) && (
        <div className="flex justify-between items-center text-[11px] text-[#78716C] px-1 font-medium">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      )}
    </div>
  );
};

export default RatingInput;

