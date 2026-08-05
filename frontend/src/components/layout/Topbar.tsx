"use client";

import React from 'react';
import { usePathname } from 'next/navigation';
import { 
  Menu, 
  Search, 
  ChevronRight,
  Bell
} from 'lucide-react';
import NotificationBell from '@/components/notifications/NotificationBell';
import Avatar from '@/components/ui/Avatar';
import { cn } from '@/lib/utils';

interface TopbarProps {
  user: {
    name: string;
    role: string;
    avatar?: string | null;
    email?: string | null;
  };
  onMenuClick?: () => void;
}

const Topbar = ({ user, onMenuClick }: TopbarProps) => {
  const pathname = usePathname();

  // Simple breadcrumb logic
  const pathSegments = pathname.split('/').filter(Boolean);
  const pageTitle = pathSegments[pathSegments.length - 1] 
    ? pathSegments[pathSegments.length - 1].replace(/-/g, ' ')
    : 'Dashboard';

  return (
    <header className="fixed top-0 right-0 left-0 lg:left-[228px] h-[60px] bg-[var(--bg-glass)] backdrop-blur-[24px] border-b border-[var(--border-glass)] z-40 flex items-center justify-between px-6 transition-all duration-300">
      {/* Left side: Breadcrumbs */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuClick}
          className="lg:hidden p-2 text-[var(--text-secondary)] hover:bg-white/10 rounded-[var(--r-md)]"
        >
          <Menu size={20} />
        </button>

        <div className="flex flex-col">
          <h1 className="font-[var(--font-display)] font-[700] text-[18px] text-[var(--text-heading)] capitalize leading-tight">
            {pageTitle}
          </h1>
          <div className="flex items-center gap-1.5 text-[12px] text-[var(--text-muted)] font-[var(--font-body)] font-medium">
            <span>EduHub</span>
            {pathSegments.slice(0, 2).map((segment, index) => (
              <React.Fragment key={segment}>
                <ChevronRight size={10} className="opacity-50" />
                <span className={cn(
                  "capitalize",
                  index === pathSegments.length - 1 ? "text-[var(--text-secondary)]" : ""
                )}>
                  {segment.replace(/-/g, ' ')}
                </span>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Right side: Actions */}
      <div className="flex items-center gap-5">
        <div className="relative hidden md:block">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={16} />
          <input 
            type="text" 
            placeholder="Search academic data..." 
            className="w-[240px] pl-10 pr-4 py-2 bg-white/5 border border-[var(--border-soft)] rounded-[12px] text-[13px] outline-none focus:border-[var(--accent)]/50 focus:bg-white/10 transition-all font-[var(--font-body)] text-white placeholder:text-[var(--text-muted)]"
          />
        </div>

        <div className="h-6 w-[1px] bg-[var(--border-soft)] mx-1 hidden md:block" />

        <NotificationBell />

        <Avatar 
          name={user.name} 
          avatar={user.avatar} 
          size="md" 
          shape="circle"
          role={user.role}
          className="cursor-pointer hover:scale-105 transition-transform shadow-sm"
        />
      </div>
    </header>
  );
};

export default Topbar;


