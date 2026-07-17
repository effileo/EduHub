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
