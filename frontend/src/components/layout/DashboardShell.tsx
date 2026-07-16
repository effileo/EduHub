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

  return (
    <div className="min-h-screen relative overflow-x-hidden font-sans bg-[#FAFAF9] text-[#1C1917]">
      {/* Desktop Collapsible Sidebar */}
      <Sidebar
        role={dbUser.role}
        user={dbUser}
        isCollapsed={isCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden animate-in fade-in duration-150">
          <div
            className="absolute inset-0 bg-[#0F1412]/30 backdrop-blur-[2px]"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Close navigation drawer"
          />
          <div className="absolute inset-y-0 left-0 w-[260px] animate-in slide-in-from-left duration-200">
            <Sidebar
              role={dbUser.role}
              user={dbUser}
              isMobileDrawer={true}
            />
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <div
        className={cn(
          "flex flex-col min-h-screen transition-all duration-150 ease-out",
          isCollapsed ? "lg:pl-[68px]" : "lg:pl-[240px]"
        )}
      >
        <Topbar
          user={dbUser}
          onMenuClick={() => setIsMobileMenuOpen(true)}
          isCollapsed={isCollapsed}
          onToggleCollapse={handleToggleCollapse}
        />

        <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pb-20 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 h-[56px] bg-white/95 backdrop-blur-md border-t border-[#E7E5E4] z-40 flex items-center justify-around px-2"
        aria-label="Mobile Navigation"
      >
        {tabs.map((tab) => {
          const isActive = pathname === tab.href;
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center justify-center w-12 h-12 rounded-[6px] transition-colors",
                isActive ? "text-[#0F766E]" : "text-[#78716C] hover:text-[#1C1917]"
              )}
            >
              <Icon size={18} strokeWidth={1.5} />
              <span className="text-[10px] font-medium mt-0.5 leading-none">{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
