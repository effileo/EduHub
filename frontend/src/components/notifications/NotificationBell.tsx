"use client";

import { useState, useEffect, useRef } from "react";
import {
  Bell,
  CheckCheck,
  AlertTriangle,
  Users,
  Clock,
  TrendingUp,
  MessageSquare,
  Megaphone,
  ChevronRight,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications?limit=8");
      const data = await res.json();
      setNotifications(Array.isArray(data) ? data : []);
      setUnreadCount(Array.isArray(data) ? data.filter((n: any) => !n.isRead).length : 0);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkRead = async (id: string, link?: string) => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      fetchNotifications();
      if (link) {
        setIsOpen(false);
        router.push(link);
      }
    } catch (err) {
      console.error("Failed to mark read", err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await fetch("/api/notifications/mark-all-read", { method: "POST" });
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "ATTENDANCE_RISK":
        return <AlertTriangle size={15} strokeWidth={1.5} className="text-[#B45309]" />;
      case "QUEUE_UPDATE":
        return <Users size={15} strokeWidth={1.5} className="text-[#0F766E]" />;
      case "ASSIGNMENT_DUE":
        return <Clock size={15} strokeWidth={1.5} className="text-[#B91C1C]" />;
      case "GRADE_POSTED":
        return <TrendingUp size={15} strokeWidth={1.5} className="text-[#15803D]" />;
      case "DISCUSSION_REPLY":
        return <MessageSquare size={15} strokeWidth={1.5} className="text-[#0F766E]" />;
      case "ANNOUNCEMENT":
        return <Megaphone size={15} strokeWidth={1.5} className="text-[#0F766E]" />;
      default:
        return <Bell size={15} strokeWidth={1.5} className="text-[#78716C]" />;
    }
