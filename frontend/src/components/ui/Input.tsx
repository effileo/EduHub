import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  error?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, icon, iconRight, error = false, disabled, ...props }, ref) => {
    return (
      <div className="relative w-full">
        {icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5E6573] pointer-events-none flex items-center justify-center">
            {icon}
          </div>
        )}
        <input
          ref={ref}
          disabled={disabled}
          className={cn(
            "w-full h-11 px-4 text-sm font-medium bg-white text-[#14171F] placeholder-[#5E6573]/50 rounded-[8px] border transition-all duration-200 outline-none",
            icon && "pl-10",
            iconRight && "pr-10",
            error
              ? "border-rose-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10"
              : "border-[#E3E7EE] focus:border-[#12806B] focus:ring-4 focus:ring-[#12806B]/15",
            disabled && "bg-slate-50 opacity-60 cursor-not-allowed",
            className
          )}
          {...props}
        />
        {iconRight && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5E6573] flex items-center justify-center">
            {iconRight}
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
