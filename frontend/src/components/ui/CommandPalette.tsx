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
