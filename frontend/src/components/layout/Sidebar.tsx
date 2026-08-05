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
  ChevronRight,
  ClipboardList,
  FileText,
  Star,
  UserCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';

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
      { label: 'OVERVIEW', items: [
        { label: 'Home', icon: Home, href: '/student' },
        { label: 'Timetable', icon: Calendar, href: '/student/timetable' },
      ]},
      { label: 'ACADEMIC', items: [
        { label: 'Attendance', icon: CheckCircle, href: '/student/attendance' },
        { label: 'Evaluations', icon: Star, href: '/student/evaluations' },
        { label: 'Grades', icon: GraduationCap, href: '/student/grades' },
        { label: 'Assignments', icon: ClipboardList, href: '/student/assignments' },
        { label: 'Peer Review', icon: UserCheck, href: '/student/peer-review' },
      ]},
      { label: 'CONNECT', items: [
        { label: 'Office Hours', icon: Clock, href: '/student/office-hours' },
        { label: 'Study Groups', icon: Users, href: '/student/study-groups' },
        { label: 'Discussions', icon: MessageSquare, href: '/student/discussions' },
      ]},
      { label: 'RESOURCES', items: [
        { label: 'Materials', icon: BookOpen, href: '/student/resources' },
        { label: 'AI Assistant', icon: Bot, href: '/student/assistant' },
      ]}
    ],
    LECTURER: [
      { label: 'OVERVIEW', items: [
        { label: 'Home', icon: Home, href: '/lecturer' },
        { label: 'Timetable', icon: Calendar, href: '/lecturer/timetable' },
      ]},
      { label: 'MANAGE', items: [
        { label: 'Lab Sessions', icon: GraduationCap, href: '/lecturer/sessions' },
        { label: 'Office Hours', icon: Clock, href: '/lecturer/office-hours' },
        { label: 'Evaluations', icon: BarChart3, href: '/lecturer/evaluations' },
      ]},
      { label: 'ACADEMIC', items: [
        { label: 'Grades', icon: ClipboardList, href: '/lecturer/grades' },
        { label: 'Resources', icon: BookOpen, href: '/lecturer/resources' },
        { label: 'Discussions', icon: MessageSquare, href: '/lecturer/discussions' },
      ]}
    ],
    ADMIN: [
      { label: 'CONSOLE', items: [
        { label: 'Overview', icon: LayoutDashboard, href: '/admin' },
        { label: 'Users', icon: Users, href: '/admin/users' },
        { label: 'Departments', icon: GraduationCap, href: '/admin/departments' },
        { label: 'Audit Log', icon: ShieldCheck, href: '/admin/audit-log' },
      ]}
    ]
  };

  const groups = navGroups[role] || [];

  return (
    <aside className="fixed left-0 top-0 h-screen w-[228px] bg-[var(--bg-glass)] backdrop-blur-[24px] border-r border-[var(--border-glass)] z-50 hidden lg:flex flex-col py-5 px-[14px]">
      {/* Logo Section */}
      <div className="px-2 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-[12px] bg-[var(--grad-rainbow)] opacity-60 flex items-center justify-center shadow-sm">
            <span className="text-white text-lg">✦</span>
          </div>
          <span className="font-[var(--font-display)] font-[800] text-[16px] text-[var(--text-heading)] tracking-tight">EduHub</span>
        </div>
        <div className="h-[1px] w-full bg-[var(--border-soft)] my-4" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto space-y-6 custom-scrollbar pb-8">
        {groups.map((group) => (
          <div key={group.label} className="space-y-1">
            <p className="px-3 text-[10px] font-[700] text-[var(--text-muted)] uppercase tracking-[0.09em] py-2">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={cn(
                      "relative flex items-center gap-3.5 px-3 py-[9px] rounded-[12px] transition-all duration-300 group",
                      isActive 
                        ? "bg-[var(--accent)]/15 text-[var(--accent)] border border-[var(--accent)]/20 shadow-[0_0_15px_rgba(0,240,255,0.1)]" 
                        : "text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-heading)]"
                    )}
                  >
                    {isActive && (
                      <div className="absolute left-[-14px] top-1/2 -translate-y-1/2 w-[3px] h-6 bg-[var(--grad-primary)] rounded-r-full" />
                    )}
                    <Icon size={16} className={cn(
                      "transition-colors duration-300",
                      isActive ? "text-[var(--accent)]" : "text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]"
                    )} />
                    <span className="font-[var(--font-body)] font-medium text-[13px]">{item.label}</span>
                    {isActive && <ChevronRight size={14} className="ml-auto opacity-20" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Sidebar Footer */}
      <div className="pt-4 mt-auto border-t border-[var(--border-soft)]">
        <div className="flex items-center gap-3 px-2 py-1">
          <Avatar 
            name={user.name} 
            avatar={user.avatar} 
            size="md" 
            role={role}
          />
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-[600] text-[var(--text-heading)] truncate leading-tight font-[var(--font-display)]">
              {user.name}
            </p>
            <Badge 
              variant={role === 'STUDENT' ? 'indigo' : role === 'LECTURER' ? 'blue' : 'violet'} 
              className="text-[9px] py-0 px-1.5 mt-0.5 opacity-80"
            >
              {role.charAt(0) + role.slice(1).toLowerCase()}
            </Badge>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
