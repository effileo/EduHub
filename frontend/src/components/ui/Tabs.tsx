import React, { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TabItem {
  id: string;
  label: string;
  icon?: ReactNode;
  count?: number;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  variant?: "segmented" | "underline";
  className?: string;
}

export const Tabs = ({
  tabs,
  activeTab,
  onChange,
  variant = "segmented",
  className,
}: TabsProps) => {
  if (variant === "underline") {
    return (
      <div className={cn("border-b border-[#E7E5E4] flex items-center gap-6", className)} role="tablist">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.id)}
              className={cn(
                "pb-2.5 text-[13px] font-medium transition-colors relative flex items-center gap-1.5 select-none outline-none",
                isActive
                  ? "text-[#0F766E] font-semibold"
                  : "text-[#57534E] hover:text-[#1C1917]",
                "focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2"
              )}
            >
              {tab.icon && <span className="shrink-0">{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className="text-[11px] px-1.5 py-0.2 rounded-full bg-[#E7E5E4] text-[#57534E] tabular-nums">
                  {tab.count}
                </span>
              )}
