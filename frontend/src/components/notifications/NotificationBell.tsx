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
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="View notifications"
        className={cn(
          "relative w-8 h-8 flex items-center justify-center rounded-[6px] transition-colors cursor-pointer",
          isOpen
            ? "bg-[#F0FDFA] text-[#0F766E]"
            : "text-[#78716C] hover:bg-[#F5F5F4] hover:text-[#1C1917]"
        )}
      >
        <Bell size={16} strokeWidth={1.5} />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#0F766E] rounded-full ring-2 ring-white" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-[340px] bg-white rounded-[12px] shadow-[0_8px_24px_rgba(0,0,0,0.1)] border border-[#E7E5E4] overflow-hidden z-[100] animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="p-3 px-4 flex items-center justify-between border-b border-[#E7E5E4] bg-[#FAFAF9]">
            <h3 className="text-[13px] font-semibold text-[#1C1917]">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-[11px] font-medium text-[#0F766E] hover:underline cursor-pointer"
              >
                Mark all as read
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-[360px] overflow-y-auto divide-y divide-[#E7E5E4]">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-[#78716C]">
                <Bell size={20} strokeWidth={1.5} className="mx-auto mb-2 text-[#A8A29E]" />
                <p className="text-[12px] font-medium text-[#1C1917]">No new notifications</p>
                <p className="text-[11px] text-[#78716C] mt-0.5">You are up to date on your courses.</p>
              </div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleMarkRead(n.id, n.link)}
                  className={cn(
                    "w-full p-3 px-4 flex gap-3 text-left transition-colors hover:bg-[#F5F5F4] cursor-pointer",
                    !n.isRead && "bg-[#F0FDFA]/40"
                  )}
                >
                  <div className="shrink-0 pt-0.5">{getIcon(n.type)}</div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-1.5 mb-0.5">
                      <p
                        className={cn(
                          "text-[12px] truncate leading-tight",
                          n.isRead ? "text-[#57534E] font-normal" : "text-[#1C1917] font-semibold"
                        )}
                      >
                        {n.title}
                      </p>
                      {!n.isRead && (
                        <div className="w-1.5 h-1.5 rounded-full bg-[#0F766E] shrink-0 mt-1" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#57534E] line-clamp-2 mb-1 leading-normal">
                      {n.body}
                    </p>
                    <span className="text-[10px] text-[#78716C] tabular-nums">
                      {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="p-2.5 px-4 border-t border-[#E7E5E4] bg-[#FAFAF9]">
            <Link
              href="/notifications"
              onClick={() => setIsOpen(false)}
              className="w-full flex items-center justify-center gap-1.5 text-[12px] font-medium text-[#0F766E] hover:underline"
            >
              View all notifications <ChevronRight size={13} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
