"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Home,
  CheckCircle,
  Clock,
  BookOpen,
  MessageSquare,
  Users,
  GraduationCap,
  Bot
} from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import { cn } from "@/lib/utils";

export default function DashboardShell({
  children,
  dbUser,
}: {
  children: React.ReactNode;
  dbUser: any;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    try {
      const saved = localStorage.getItem("arch_sidebar_collapsed");
      if (saved !== null) {
        setIsCollapsed(saved === "true");
      }
    } catch (e) {}
  }, []);

  const handleToggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("arch_sidebar_collapsed", String(next));
      } catch (e) {}
      return next;
    });
  };

  const mobileTabs = {
    STUDENT: [
      { icon: Home, label: "Home", href: "/student" },
      { icon: CheckCircle, label: "Attendance", href: "/student/attendance" },
      { icon: GraduationCap, label: "Grades", href: "/student/grades" },
      { icon: MessageSquare, label: "Forum", href: "/student/discussions" },
      { icon: BookOpen, label: "Materials", href: "/student/resources" },
    ],
    LECTURER: [
      { icon: Home, label: "Home", href: "/lecturer" },
      { icon: CheckCircle, label: "Sessions", href: "/lecturer/attendance" },
      { icon: Clock, label: "Queue", href: "/lecturer/office-hours" },
      { icon: GraduationCap, label: "Grades", href: "/lecturer/grades" },
      { icon: BookOpen, label: "Materials", href: "/lecturer/resources" },
    ],
    ADMIN: [
      { icon: Home, label: "Overview", href: "/overview" },
      { icon: Users, label: "Users", href: "/users" },
      { icon: GraduationCap, label: "Depts", href: "/departments" },
      { icon: BookOpen, label: "Audit", href: "/audit-log" },
    ],
  };

  const tabs = mobileTabs[dbUser.role as keyof typeof mobileTabs] || [];

