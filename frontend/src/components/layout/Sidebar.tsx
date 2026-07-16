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
