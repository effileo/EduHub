"use client";

import { useAuth } from "@/lib/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { 
  LogOut, 
  Menu, 
  X, 
  LayoutDashboard, 
  UserSquare2, 
  Clock, 
  Users, 
  Star 
} from "lucide-react";
import Link from "next/link";
import NotificationBell from "@/components/notifications/NotificationBell";
import { APP_NAME } from "@/lib/constants";

export default function DashboardLayout({ children, roleRequired }: { children: React.ReactNode, roleRequired: "student" | "lecturer" }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push("/");
    } else if (user.role !== roleRequired) {
      router.push(`/${user.role}`);
    }
  }, [user, roleRequired, router]);

  if (!user || user.role !== roleRequired) return null;

  // Sidebar navigation links for the student role
  const studentLinks = [
    { name: "Dashboard", href: "/student", icon: LayoutDashboard },
    { name: "Attendance", href: "/student/attendance", icon: UserSquare2 },
    { name: "Office Hours", href: "/student/office-hours", icon: Clock },
    { name: "Study Groups", href: "/student/study-groups", icon: Users },
    { name: "Evaluations", href: "/student/evaluations", icon: Star },
  ];

  const lecturerLinks = [
    { name: "Dashboard", href: "/lecturer", icon: LayoutDashboard },
    { name: "Lab Sessions", href: "/lecturer/sessions", icon: UserSquare2 },
    { name: "Office Hours", href: "/lecturer/office-hours", icon: Clock },
    { name: "Evaluations", href: "/lecturer/evaluations", icon: Star },
  ];

  const links = roleRequired === "student" ? studentLinks : lecturerLinks;

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="flex bg-slate-50 min-h-screen">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden backdrop-blur-sm" 
          onClick={() => setSidebarOpen(false)} 
        />
      )}

      {/* Sidebar */}
