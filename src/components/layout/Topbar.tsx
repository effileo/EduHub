"use client";

import React from 'react';
import { usePathname } from 'next/navigation';
import { 
  Menu, 
  Search, 
  ChevronRight,
  User
} from 'lucide-react';
import NotificationBell from '@/components/notifications/NotificationBell';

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
    <header className="fixed top-0 right-0 left-0 lg:left-[240px] h-[64px] bg-[#080C14]/60 backdrop-blur-[20px] border-b border-[var(--glass-border)] z-40 flex items-center justify-between px-6">
      {/* Left side: Breadcrumbs */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuClick}
          className="lg:hidden p-2 text-[var(--text-secondary)] hover:bg-[var(--glass-hover)] rounded-lg"
        >
          <Menu size={20} />
        </button>

        <div className="flex flex-col">
          <h1 className="font-['Plus_Jakarta_Sans'] font-semibold text-[18px] text-[var(--text-primary)] capitalize leading-tight">
            {pageTitle}
          </h1>
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] font-['DM_Sans']">
            <span>EduHub</span>
            {pathSegments.map((segment, index) => (
              <React.Fragment key={segment}>
                <ChevronRight size={10} />
                <span className={index === pathSegments.length - 1 ? "text-[var(--text-secondary)]" : ""}>
                  {segment.replace(/-/g, ' ')}
                </span>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Right side: Actions */}
      <div className="flex items-center gap-4">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={16} />
          <input 
            type="text" 
            placeholder="Search anything..." 
            className="input-field pl-10 py-2 w-[240px] text-sm"
          />
        </div>

        <div className="h-8 w-px bg-[var(--glass-border)] mx-2 hidden md:block" />

        <NotificationBell />

        <div className="flex items-center gap-3 pl-2 cursor-pointer group">
          <div className="w-9 h-9 rounded-full border border-[var(--glass-border)] overflow-hidden group-hover:border-[var(--accent-primary)]/30 transition-colors">
            <img 
              src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=4F8EF7&color=fff`} 
              alt={user.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;

