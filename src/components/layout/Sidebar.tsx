"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  LayoutDashboard
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  role: 'STUDENT' | 'LECTURER' | 'ADMIN';
  user: {
    name: string;
    avatar?: string | null;
  };
}

const Sidebar = ({ role, user }: SidebarProps) => {
  const pathname = usePathname();

  const navGroups = {
    STUDENT: [
      { label: 'ACADEMIC', items: [
        { label: 'Home', icon: Home, href: '/student' },
        { label: 'Attendance', icon: CheckCircle, href: '/student/attendance' },
        { label: 'Timetable', icon: Calendar, href: '/student/timetable' },
        { label: 'Grades', icon: GraduationCap, href: '/student/grades' },
      ]},
      { label: 'COLLABORATION', items: [
        { label: 'Study Groups', icon: Users, href: '/student/study-groups' },
        { label: 'Discussions', icon: MessageSquare, href: '/student/discussions' },
        { label: 'Office Hours', icon: Clock, href: '/student/office-hours' },
      ]},
      { label: 'RESOURCES', items: [
        { label: 'Resources', icon: BookOpen, href: '/student/resources' },
        { label: 'AI Assistant', icon: Bot, href: '/student/assistant' },
      ]}
    ],
    LECTURER: [
      { label: 'MANAGEMENT', items: [
        { label: 'Home', icon: Home, href: '/lecturer' },
        { label: 'Attendance', icon: CheckCircle, href: '/lecturer/attendance' },
        { label: 'Grades', icon: GraduationCap, href: '/lecturer/grades' },
      ]},
      { label: 'ACADEMIC', items: [
        { label: 'Evaluations', icon: BarChart3, href: '/lecturer/evaluations' },
        { label: 'Resources', icon: BookOpen, href: '/lecturer/resources' },
        { label: 'Discussions', icon: MessageSquare, href: '/lecturer/discussions' },
        { label: 'Office Hours', icon: Clock, href: '/lecturer/office-hours' },
      ]}
    ],
    ADMIN: [
      { label: 'SYSTEM', items: [
        { label: 'Overview', icon: LayoutDashboard, href: '/admin' },
        { label: 'Users', icon: Users, href: '/admin/users' },
        { label: 'Departments', icon: GraduationCap, href: '/admin/departments' },
        { label: 'Audit Log', icon: ShieldCheck, href: '/admin/audit-log' },
      ]}
    ]
  };

  const groups = navGroups[role] || [];

  return (
    <aside className="fixed left-0 top-0 h-screen w-[240px] bg-[#080C14]/80 backdrop-blur-[20px] border-r border-[var(--glass-border)] z-50 hidden lg:flex flex-col">
      {/* Logo Section */}
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[var(--accent-grad)] shadow-[var(--glow-blue)] flex items-center justify-center">
          <div className="w-4 h-4 bg-white/20 rounded-sm rotate-45" />
        </div>
        <span className="font-['Plus_Jakarta_Sans'] font-bold text-[18px] text-[var(--text-primary)]">EduHub</span>
      </div>

      <div className="h-px bg-[var(--glass-border)] mx-6 mb-6" />

      {/* Navigation */}
      <nav className="flex-1 px-4 overflow-y-auto space-y-8 custom-scrollbar pb-8">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="px-4 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-[0.2em] mb-4">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-4 py-2.5 rounded-[10px] transition-all duration-200 group",
                      isActive 
                        ? "bg-[rgba(79,142,247,0.12)] text-[var(--accent-primary)] border-l-2 border-[var(--accent-primary)]" 
                        : "text-[var(--text-secondary)] hover:bg-[var(--glass-hover)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    <Icon size={18} className={cn(
                      "transition-colors",
                      isActive ? "text-[var(--accent-primary)]" : "text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]"
                    )} />
                    <span className="font-medium text-sm">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Section */}
      <div className="p-4 mt-auto">
        <div className="glass-card p-3 flex items-center gap-3 bg-white/[0.02] border-white/[0.05]">
          <img 
            src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=4F8EF7&color=fff`} 
            alt={user.name}
            className="w-9 h-9 rounded-full border border-[var(--glass-border)]"
          />
          <div className="flex-1 min-w-0 text-left">
            <p className="text-sm font-bold text-[var(--text-primary)] truncate">{user.name}</p>
            <span className="inline-block px-2 py-0.5 rounded-full bg-[rgba(167,139,250,0.1)] text-[var(--accent-secondary)] text-[10px] font-bold">
              {role.charAt(0) + role.slice(1).toLowerCase()}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};

const CheckCircle = ({ size, className }: { size?: number, className?: string }) => (
  <svg 
    width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" 
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}
  >
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

export default Sidebar;

