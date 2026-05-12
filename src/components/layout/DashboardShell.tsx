"use client";

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { 
  Home, 
  Users, 
  BookOpen, 
  Bot,
  MessageSquare,
  Clock,
  Calendar,
  GraduationCap
} from 'lucide-react';
import Sidebar from '@/components/layout/Sidebar';
import Topbar from '@/components/layout/Topbar';
import { cn } from '@/lib/utils';

export default function DashboardShell({
  children,
  dbUser
}: {
  children: React.ReactNode;
  dbUser: any;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  // Helper component for mobile icons
  const MyCheckCircle = ({ size, className }: { size?: number, className?: string }) => (
    <svg 
      width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" 
      strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );

  const mobileTabs = {
    STUDENT: [
      { icon: Home, href: '/student' },
      { icon: MyCheckCircle, href: '/student/attendance' },
      { icon: Bot, href: '/student/assistant' },
      { icon: MessageSquare, href: '/student/discussions' },
      { icon: BookOpen, href: '/student/resources' },
    ],
    LECTURER: [
      { icon: Home, href: '/lecturer' },
      { icon: MyCheckCircle, href: '/lecturer/attendance' },
      { icon: Clock, href: '/lecturer/office-hours' },
      { icon: MessageSquare, href: '/lecturer/discussions' },
      { icon: BookOpen, href: '/lecturer/resources' },
    ],
    ADMIN: [
      { icon: Home, href: '/admin' },
      { icon: Users, href: '/admin/users' },
      { icon: GraduationCap, href: '/admin/departments' },
      { icon: BookOpen, href: '/admin/audit-log' },
    ]
  };

  const tabs = mobileTabs[dbUser.role as keyof typeof mobileTabs] || [];

  return (
    <div className="min-h-screen relative overflow-x-hidden font-[var(--font-body)]">
      {/* Sidebar - Desktop */}
      <Sidebar role={dbUser.role} user={dbUser} />

      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div 
            className="absolute inset-0 bg-black/30 backdrop-blur-md" 
            onClick={() => setIsMobileMenuOpen(false)} 
          />
          <div className="absolute inset-y-0 left-0 w-[228px] animate-in slide-in-from-left duration-500">
            <Sidebar role={dbUser.role} user={dbUser} />
          </div>
        </div>
      )}

      {/* Main Shell */}
      <div className="lg:pl-[228px] flex flex-col min-h-screen">
        <Topbar user={dbUser} onMenuClick={() => setIsMobileMenuOpen(true)} />

        <main className="flex-1 pt-[60px] pb-[84px] lg:pb-10 px-4 md:px-7 max-w-7xl mx-auto w-full relative z-[1]">
          <div className="fu fu-1">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-[64px] glass border-t border-[var(--border-glass)] border-b-0 rounded-none z-50 flex items-center justify-around px-2">
        {tabs.map((tab, i) => {
          const isActive = pathname === tab.href;
          const Icon = tab.icon;
          return (
            <Link 
              key={i} 
              href={tab.href}
              className="relative flex flex-col items-center justify-center w-12 h-12 group"
            >
              <div className={cn(
                "absolute top-[-1px] w-1.5 h-1.5 bg-[var(--accent)] rounded-full transition-all duration-300 shadow-[0_0_12px_var(--accent)]",
                isActive ? "opacity-100 scale-125" : "opacity-0 scale-0"
              )} />
              <Icon 
                size={isActive ? 24 : 20} 
                className={cn(
                  "transition-all duration-300",
                  isActive ? "text-[var(--accent)]" : "text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]"
                )} 
              />
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

