"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Calendar,
  CheckCircle,
  GraduationCap,
  ClipboardList,
  Clock,
  Users,
  MessageSquare,
  BookOpen,
  LayoutDashboard,
  ShieldCheck,
  Building2,
  X,
  ArrowRight,
  LogOut,
  Star,
  UserCheck
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  role?: string;
}

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  category: "Navigation" | "Actions" | "Account";
  icon: any;
  href?: string;
  action?: () => void;
}

export const CommandPalette = ({
  isOpen,
  onClose,
  role = "STUDENT",
}: CommandPaletteProps) => {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close on Escape or open on Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Trigger parent opening
        }
      } else if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const studentCommands: CommandItem[] = [
    { id: "s-home", label: "Dashboard Overview", category: "Navigation", icon: LayoutDashboard, href: "/student" },
    { id: "s-timetable", label: "Timetable & Schedule", category: "Navigation", icon: Calendar, href: "/student/timetable" },
    { id: "s-attendance", label: "Attendance & Lab Check-in", category: "Navigation", icon: CheckCircle, href: "/student/attendance" },
    { id: "s-eval", label: "Course Evaluations", category: "Navigation", icon: Star, href: "/student/evaluations" },
    { id: "s-grades", label: "Grades & Submissions", category: "Navigation", icon: GraduationCap, href: "/student/grades" },
    { id: "s-assign", label: "Course Assignments", category: "Navigation", icon: ClipboardList, href: "/student/assignments" },
    { id: "s-peer", label: "Peer Review", category: "Navigation", icon: UserCheck, href: "/student/peer-review" },
    { id: "s-office", label: "Virtual Office Hours", category: "Navigation", icon: Clock, href: "/student/office-hours" },
    { id: "s-groups", label: "Study Groups", category: "Navigation", icon: Users, href: "/student/study-groups" },
    { id: "s-forum", label: "Academic Discussions", category: "Navigation", icon: MessageSquare, href: "/student/discussions" },
    { id: "s-res", label: "Course Materials & Resources", category: "Navigation", icon: BookOpen, href: "/student/resources" },
  ];

  const lecturerCommands: CommandItem[] = [
    { id: "l-home", label: "Faculty Dashboard", category: "Navigation", icon: LayoutDashboard, href: "/lecturer" },
    { id: "l-timetable", label: "Teaching Timetable", category: "Navigation", icon: Calendar, href: "/lecturer/timetable" },
    { id: "l-attendance", label: "Lab Attendance Sessions", category: "Navigation", icon: CheckCircle, href: "/lecturer/attendance" },
    { id: "l-office", label: "Office Hours Queue", category: "Navigation", icon: Clock, href: "/lecturer/office-hours" },
    { id: "l-eval", label: "Evaluation Analytics", category: "Navigation", icon: Star, href: "/lecturer/evaluations" },
    { id: "l-grades", label: "Grading & Assignment Submissions", category: "Navigation", icon: ClipboardList, href: "/lecturer/grades" },
    { id: "l-res", label: "Course Materials Management", category: "Navigation", icon: BookOpen, href: "/lecturer/resources" },
    { id: "l-forum", label: "Discussion Forums", category: "Navigation", icon: MessageSquare, href: "/lecturer/discussions" },
  ];

  const adminCommands: CommandItem[] = [
    { id: "a-home", label: "System Overview", category: "Navigation", icon: LayoutDashboard, href: "/overview" },
    { id: "a-users", label: "User Management", category: "Navigation", icon: Users, href: "/users" },
    { id: "a-depts", label: "Departments", category: "Navigation", icon: Building2, href: "/departments" },
    { id: "a-courses", label: "Courses Management", category: "Navigation", icon: BookOpen, href: "/courses" },
    { id: "a-audit", label: "Audit Log & Security", category: "Navigation", icon: ShieldCheck, href: "/audit-log" },
  ];

  const allItems =
    role === "ADMIN"
      ? adminCommands
      : role === "LECTURER"
      ? lecturerCommands
      : studentCommands;

  const filteredItems = allItems.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (item: CommandItem) => {
    onClose();
    if (item.href) {
      router.push(item.href);
    } else if (item.action) {
      item.action();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredItems.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev <= 0 ? Math.max(0, filteredItems.length - 1) : prev - 1
      );
    } else if (e.key === "Enter" && filteredItems[selectedIndex]) {
      e.preventDefault();
      handleSelect(filteredItems[selectedIndex]);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0F1412]/30 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-xl bg-white rounded-[12px] border border-[#E7E5E4] shadow-[0_16px_36px_rgba(0,0,0,0.12)] overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-150">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#E7E5E4]">
          <Search size={16} className="text-[#78716C] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type a command or search destination..."
            className="w-full text-[13px] text-[#1C1917] bg-transparent outline-none placeholder:text-[#78716C]"
          />
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-medium text-[#78716C] bg-[#F5F5F4] border border-[#E7E5E4] rounded-[4px]">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-[320px] overflow-y-auto p-1.5 space-y-0.5">
          {filteredItems.length === 0 ? (
            <div className="py-8 text-center text-[13px] text-[#78716C]">
              No matching pages or commands found.
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const isSelected = index === selectedIndex;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 rounded-[8px] text-[13px] text-left transition-colors cursor-pointer outline-none",
                    isSelected
                      ? "bg-[#F0FDFA] text-[#0F766E] font-medium"
                      : "text-[#1C1917] hover:bg-[#F5F5F4]"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      size={16}
                      strokeWidth={1.5}
                      className={cn(
                        "shrink-0",
                        isSelected ? "text-[#0F766E]" : "text-[#78716C]"
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {isSelected && (
                    <ArrowRight size={13} className="text-[#0F766E] shrink-0" />
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 border-t border-[#E7E5E4] bg-[#FAFAF9] flex items-center justify-between text-[11px] text-[#78716C]">
          <span>Navigation</span>
          <div className="flex items-center gap-2">
            <span>Use ↑↓ to navigate</span>
            <span>•</span>
            <span>↵ to select</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;

