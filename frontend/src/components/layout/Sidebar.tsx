"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Calendar,
  Clock,
  Users,
  GraduationCap,
  BookOpen,
  MessageSquare,
  Bot,
  BarChart3,
  ShieldCheck,
  LayoutDashboard,
  CheckCircle,
  ClipboardList,
  Star,
  UserCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Building2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import SignOutButton from "./SignOutButton";
import Avatar from "@/components/ui/Avatar";

interface SidebarProps {
  role: "STUDENT" | "LECTURER" | "ADMIN";
  user: {
    name: string;
    avatar?: string | null;
  };
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  isMobileDrawer?: boolean;
}

export const Sidebar = ({
  role,
  user,
  isCollapsed = false,
  onToggleCollapse,
  isMobileDrawer = false,
}: SidebarProps) => {
  const pathname = usePathname();

  const navGroups = {
    STUDENT: [
      {
        label: "OVERVIEW",
        items: [
          { label: "Overview", icon: Home, href: "/student" },
          { label: "Timetable", icon: Calendar, href: "/student/timetable" },
        ],
      },
      {
        label: "ACADEMIC",
        items: [
          { label: "Attendance", icon: CheckCircle, href: "/student/attendance" },
          { label: "Evaluations", icon: Star, href: "/student/evaluations" },
          { label: "Grades", icon: GraduationCap, href: "/student/grades" },
          { label: "Assignments", icon: ClipboardList, href: "/student/assignments" },
          { label: "Peer Review", icon: UserCheck, href: "/student/peer-review" },
        ],
      },
      {
        label: "CONNECT",
        items: [
          { label: "Office Hours", icon: Clock, href: "/student/office-hours" },
          { label: "Study Groups", icon: Users, href: "/student/study-groups" },
          { label: "Discussions", icon: MessageSquare, href: "/student/discussions" },
        ],
      },
      {
        label: "RESOURCES",
        items: [
          { label: "Materials", icon: BookOpen, href: "/student/resources" },
          { label: "AI Assistant", icon: Bot, href: "/student/assistant" },
        ],
      },
    ],
    LECTURER: [
      {
        label: "OVERVIEW",
        items: [
          { label: "Overview", icon: Home, href: "/lecturer" },
          { label: "Timetable", icon: Calendar, href: "/lecturer/timetable" },
        ],
      },
      {
        label: "MANAGE",
        items: [
          { label: "Lab Sessions", icon: CheckCircle, href: "/lecturer/attendance" },
          { label: "Office Hours", icon: Clock, href: "/lecturer/office-hours" },
          { label: "Evaluations", icon: BarChart3, href: "/lecturer/evaluations" },
        ],
      },
      {
        label: "ACADEMIC",
        items: [
          { label: "Grades", icon: ClipboardList, href: "/lecturer/grades" },
          { label: "Materials", icon: BookOpen, href: "/lecturer/resources" },
          { label: "Discussions", icon: MessageSquare, href: "/lecturer/discussions" },
        ],
      },
    ],
    ADMIN: [
      {
        label: "CONSOLE",
        items: [
          { label: "Overview", icon: LayoutDashboard, href: "/overview" },
          { label: "Users", icon: Users, href: "/users" },
          { label: "Departments", icon: Building2, href: "/departments" },
          { label: "Courses", icon: BookOpen, href: "/courses" },
          { label: "Audit Log", icon: ShieldCheck, href: "/audit-log" },
        ],
      },
    ],
  };

  const groups = navGroups[role] || [];
  const collapsed = isCollapsed && !isMobileDrawer;

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-screen bg-[#FAFAF9] text-[#1C1917] z-40 flex flex-col py-4 select-none",
        "border-r border-[#E7E5E4] transition-all duration-150 ease-out",
        collapsed ? "w-[68px] px-2" : "w-[240px] px-3",
        isMobileDrawer ? "flex w-[260px] px-3 bg-white" : "hidden lg:flex"
      )}
      aria-label="Sidebar Navigation"
    >
      {/* Brand Header */}
      <div className={cn("mb-4 pb-3 border-b border-[#E7E5E4]", collapsed ? "px-1" : "px-2")}>
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className={cn(
              "flex items-center gap-2.5 rounded-[8px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]",
              collapsed && "justify-center w-full"
            )}
            title={`${APP_NAME} Academic Platform`}
          >
            <div className="w-7 h-7 rounded-[6px] bg-[#0F766E] flex items-center justify-center text-white text-[13px] font-semibold shrink-0">
              Q
            </div>

            {!collapsed && (
              <div className="min-w-0 flex-1">
                <span className="font-semibold text-[15px] text-[#1C1917] tracking-tight leading-none block">
                  {APP_NAME}
                </span>
                <span className="block text-[10px] text-[#78716C] font-medium tracking-[0.02em] mt-0.5">
                  Academic Platform
                </span>
              </div>
            )}
          </Link>

          {!isMobileDrawer && onToggleCollapse && !collapsed && (
            <button
              onClick={onToggleCollapse}
              className="p-1 rounded-[6px] text-[#78716C] hover:text-[#1C1917] hover:bg-[#F5F5F4] transition-colors cursor-pointer"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose size={16} strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto space-y-4 pb-3 pr-0.5">
        {groups.map((group) => (
          <div key={group.label} className="space-y-0.5">
            {!collapsed ? (
              <p className="px-2.5 text-[11px] font-medium text-[#78716C] uppercase tracking-[0.05em] py-1">
                {group.label}
              </p>
            ) : (
              <div className="h-px w-5 mx-auto bg-[#E7E5E4] my-2" />
            )}

            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/student" &&
                    item.href !== "/lecturer" &&
                    item.href !== "/overview" &&
                    pathname.startsWith(item.href + "/"));
                const Icon = item.icon;

                return (
                  <div key={item.label} className="relative group/nav">
                    <Link
                      href={item.href}
                      className={cn(
                        "relative flex items-center h-[34px] rounded-[6px] text-[13px] transition-colors outline-none",
                        "focus-visible:ring-2 focus-visible:ring-[#0F766E]",
                        collapsed ? "justify-center px-0 w-full" : "gap-2.5 px-2.5",
                        isActive
                          ? "bg-[#F0FDFA] text-[#0F766E] font-medium"
                          : "text-[#57534E] hover:bg-[#F5F5F4] hover:text-[#1C1917]"
                      )}
                      aria-current={isActive ? "page" : undefined}
                    >
                      {/* Quiet 2px left brand indicator */}
                      {isActive && (
                        <span
                          className={cn(
                            "absolute bg-[#0F766E] rounded-r transition-all duration-150",
                            collapsed
                              ? "left-0 top-1.5 bottom-1.5 w-[2px]"
                              : "left-0 top-1.5 bottom-1.5 w-[2px]"
                          )}
                          aria-hidden="true"
                        />
                      )}

                      <Icon
                        size={16}
                        strokeWidth={1.5}
                        className={cn(
                          "shrink-0 transition-colors",
                          isActive ? "text-[#0F766E]" : "text-[#78716C] group-hover/nav:text-[#1C1917]"
                        )}
                      />

                      {!collapsed && (
                        <span className="flex-1 truncate tracking-normal">
                          {item.label}
                        </span>
                      )}
                    </Link>

                    {/* Tooltip for collapsed mode */}
                    {collapsed && (
                      <div className="absolute left-[calc(100%+8px)] top-1/2 -translate-y-1/2 z-50 pointer-events-none hidden group-hover/nav:flex items-center">
                        <div className="bg-[#1C1917] text-white text-[12px] font-medium px-2.5 py-1 rounded-[6px] shadow-md whitespace-nowrap">
                          {item.label}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Footer Card with Single Logout Control */}
      <div className={cn("pt-3 mt-auto border-t border-[#E7E5E4]", collapsed ? "px-0" : "px-1")}>
        <div
          className={cn(
            "rounded-[8px] bg-white border border-[#E7E5E4] p-2 flex items-center gap-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
            collapsed && "flex-col p-1.5"
          )}
        >
          <Avatar
            name={user.name}
            avatar={user.avatar}
            size={collapsed ? "xs" : "sm"}
            shape="circle"
            role={role}
          />

          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-semibold text-[#1C1917] truncate leading-tight">
                {user.name}
              </p>
              <span className="block text-[11px] text-[#78716C] capitalize mt-0.5">
                {role.toLowerCase()}
              </span>
            </div>
          )}

          <SignOutButton
            className="p-1 text-[#78716C] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-[6px] transition-colors cursor-pointer"
          />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
