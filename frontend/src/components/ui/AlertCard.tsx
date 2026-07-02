import React from "react";
import { AlertTriangle, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface AlertCardProps {
  icon?: any;
  title?: string;
  children: React.ReactNode;
  className?: string;
  variant?: "error" | "warning" | "info";
}

export default function AlertCard({
  icon: Icon,
  title,
  children,
  className,
  variant = "error",
}: AlertCardProps) {
  const styles = {
    error: {
      container: "bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]",
      icon: AlertCircle,
    },
    warning: {
      container: "bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]",
      icon: AlertTriangle,
    },
    info: {
      container: "bg-[#F0FDFA] border-[#CCFBF1] text-[#0F766E]",
      icon: Info,
    },
  };

  const current = styles[variant] || styles.error;
  const ResolvedIcon = Icon || current.icon;

  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-3 p-3.5 rounded-[8px] text-[13px] border",
        current.container,
        className
      )}
    >
      <ResolvedIcon size={16} strokeWidth={1.5} className="shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <div className="leading-normal">{children}</div>
      </div>
    </div>
  );
}
