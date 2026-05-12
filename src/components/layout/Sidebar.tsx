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
  LayoutDashboard,
  CheckCircle,
  ChevronRight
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

  // Initials for avatar
  const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const avatarGradients = ['var(--grad-primary)', 'var(--grad-pink)', 'var(--grad-blue)', 'var(--grad-emerald)'];
  const avatarBg = avatarGradients[user.name.length % avatarGradients.length];

  return (
    <aside className="fixed left-0 top-0 h-screen w-[240px] bg-[rgba(255,255,255,0.4)] backdrop-blur-[24px] border-r border-[var(--border-glass)] z-50 hidden lg:flex flex-col">
      {/* Logo Section */}
      <div className="p-8 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-[var(--grad-primary)] shadow-lg flex items-center justify-center">
          <div className="w-4 h-4 bg-white/30 rounded-sm rotate-45" />
        </div>
        <span className="font-[var(--font-display)] font-bold text-[20px] text-[var(--text-heading)] tracking-tight">EduHub</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 overflow-y-auto space-y-8 custom-scrollbar pb-8">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="px-4 text-[10px] font-[600] text-[var(--text-muted)] uppercase tracking-[0.09em] mb-3">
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
                      "relative flex items-center gap-3 px-4 py-2.5 rounded-[var(--r-md)] transition-all duration-200 group",
                      isActive 
                        ? "bg-[rgba(255,255,255,0.7)] text-[var(--accent)] border border-[rgba(255,255,255,0.8)] shadow-[0_2px_8px_rgba(99,102,241,0.12)]" 
                        : "text-[var(--text-secondary)] hover:bg-[rgba(255,255,255,0.3)] hover:text-[var(--text-body)]"
                    )}
                  >
                    {isActive && (
                      <div className="absolute left-[-16px] top-1/2 -translate-y-1/2 w-[3px] h-5 bg-[var(--grad-primary)] rounded-r-full" />
                    )}
                    <Icon size={18} className={cn(
                      "transition-colors",
                      isActive ? "text-[var(--accent)]" : "text-[var(--text-secondary)] group-hover:text-[var(--text-body)]"
                    )} />
                    <span className="font-medium text-sm">{item.label}</span>
                    {isActive && <ChevronRight size={14} className="ml-auto opacity-40" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Section */}
      <div className="p-4 mt-auto">
        <div className="glass-deep p-3 flex items-center gap-3">
          {user.avatar ? (
            <img 
              src={user.avatar} 
              alt={user.name}
              className="w-9 h-9 rounded-[var(--r-md)] border border-[var(--border-glass)] object-cover"
            />
          ) : (
            <div 
              className="w-9 h-9 rounded-[var(--r-md)] flex items-center justify-center text-white text-[13px] font-bold"
              style={{ background: avatarBg }}
            >
              {initials}
            </div>
          )}
          <div className="flex-1 min-w-0 text-left">
            <p className="text-sm font-bold text-[var(--text-heading)] truncate leading-tight">{user.name}</p>
            <span className="text-[10px] font-medium text-[var(--text-secondary)]">
              {role.charAt(0) + role.slice(1).toLowerCase()}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;


