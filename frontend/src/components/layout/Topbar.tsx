"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Menu,
  Search,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import NotificationBell from "@/components/notifications/NotificationBell";
import Avatar from "@/components/ui/Avatar";
import CommandPalette from "@/components/ui/CommandPalette";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface TopbarProps {
  user: {
    name: string;
    role: string;
    avatar?: string | null;
    email?: string | null;
  };
  onMenuClick?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Topbar = ({
  user,
  onMenuClick,
  isCollapsed,
  onToggleCollapse,
}: TopbarProps) => {
  const pathname = usePathname();
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  // Format breadcrumbs cleanly without redundant title duplication
  const pathSegments = pathname.split("/").filter(Boolean);
  const portalName =
    user.role === "ADMIN"
      ? "Admin Console"
      : user.role === "LECTURER"
      ? "Faculty Portal"
      : "Student Portal";

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-30 h-[52px] bg-[#FAFAF9]/90 backdrop-blur-md border-b border-[#E7E5E4]",
          "flex items-center justify-between px-4 sm:px-6 lg:px-8 transition-colors duration-150"
        )}
      >
        {/* Left side: Collapse toggle + Clean Breadcrumb */}
        <div className="flex items-center gap-3">
          {/* Mobile menu button */}
          <button
            onClick={onMenuClick}
            className="lg:hidden w-8 h-8 flex items-center justify-center text-[#57534E] hover:text-[#1C1917] hover:bg-[#F5F5F4] rounded-[6px] cursor-pointer transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu size={18} strokeWidth={1.5} />
          </button>

          {/* Desktop collapse toggle */}
          {onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              className="hidden lg:flex w-8 h-8 items-center justify-center text-[#78716C] hover:text-[#1C1917] hover:bg-[#F5F5F4] rounded-[6px] cursor-pointer transition-colors"
              title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isCollapsed ? (
                <PanelLeftOpen size={16} strokeWidth={1.5} />
              ) : (
                <PanelLeftClose size={16} strokeWidth={1.5} />
              )}
            </button>
          )}

          {/* Clean Breadcrumb (No redundant duplicate header title) */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12px] text-[#78716C]">
            <Link
              href="/"
              className="hover:text-[#1C1917] transition-colors font-medium text-[#0F766E]"
            >
              {APP_NAME}
            </Link>
            <ChevronRight size={12} className="text-[#A8A29E]" />
            <span className="font-medium text-[#57534E]">{portalName}</span>
            {pathSegments.length > 1 && (
              <>
                <ChevronRight size={12} className="text-[#A8A29E]" />
                <span className="font-semibold text-[#1C1917] capitalize">
                  {pathSegments[pathSegments.length - 1].replace(/-/g, " ")}
                </span>
              </>
            )}
          </nav>
        </div>

        {/* Right side: Global Search with Cmd+K hint + Notification Bell + Avatar */}
        <div className="flex items-center gap-2.5">
          {/* Search Trigger Button */}
          <button
            type="button"
            onClick={() => setIsCommandPaletteOpen(true)}
            className="flex items-center gap-2 h-8 px-2.5 bg-white border border-[#E7E5E4] rounded-[6px] text-xs text-[#78716C] hover:border-[#D6D3D1] hover:text-[#1C1917] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors cursor-pointer"
            aria-label="Search or type a command"
          >
            <Search size={14} strokeWidth={1.5} className="text-[#78716C]" />
            <span className="hidden sm:inline">Search...</span>
            <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-medium text-[#78716C] bg-[#F5F5F4] border border-[#E7E5E4] rounded-[4px] ml-1">
              <span className="text-[11px]">⌘</span>K
            </kbd>
          </button>

          <div className="h-4 w-px bg-[#E7E5E4] mx-0.5 hidden sm:block" />

          {/* Notification Bell */}
          <div className="w-8 h-8 flex items-center justify-center">
            <NotificationBell />
          </div>

          {/* User Avatar */}
          <div
            className="w-8 h-8 flex items-center justify-center rounded-full p-0.5"
            title={`${user.name} (${user.role})`}
          >
            <Avatar
              name={user.name}
              avatar={user.avatar}
              size="sm"
              shape="circle"
              role={user.role}
            />
          </div>
        </div>
      </header>

      {/* Command Palette Modal */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        role={user.role}
      />
    </>
  );
};

export default Topbar;
