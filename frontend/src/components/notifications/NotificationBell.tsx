"use client"

import { useState, useEffect, useRef } from 'react'
import { 
  Bell, CheckCheck, Loader2, AlertTriangle, Users, 
  Clock, TrendingUp, MessageSquare, Megaphone, ChevronRight
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<any[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications?limit=8')
      const data = await res.json()
      setNotifications(Array.isArray(data) ? data : [])
      setUnreadCount(Array.isArray(data) ? data.filter((n: any) => !n.isRead).length : 0)
    } catch (err) {
      console.error('Failed to fetch notifications', err)
    }
  }

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleMarkRead = async (id: string, link?: string) => {
    try {
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      fetchNotifications()
      if (link) {
        setIsOpen(false)
        router.push(link)
      }
    } catch (err) {
      console.error('Failed to mark read', err)
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await fetch('/api/notifications/mark-all-read', { method: 'POST' })
      fetchNotifications()
    } catch (err) {
      console.error(err)
    }
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'ATTENDANCE_RISK': return <div className="p-2 bg-amber-100 text-amber-600 rounded-lg"><AlertTriangle size={16} /></div>
      case 'QUEUE_UPDATE': return <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg"><Users size={16} /></div>
      case 'ASSIGNMENT_DUE': return <div className="p-2 bg-rose-100 text-rose-600 rounded-lg"><Clock size={16} /></div>
      case 'GRADE_POSTED': return <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg"><TrendingUp size={16} /></div>
      case 'DISCUSSION_REPLY': return <div className="p-2 bg-violet-100 text-violet-600 rounded-lg"><MessageSquare size={16} /></div>
      case 'ANNOUNCEMENT': return <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><Megaphone size={16} /></div>
      default: return <div className="p-2 bg-slate-100 text-slate-600 rounded-lg"><Bell size={16} /></div>
    }
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "relative w-9 h-9 flex items-center justify-center rounded-full transition-all duration-300",
          isOpen ? "bg-white shadow-md text-[var(--accent)]" : "text-slate-500 hover:bg-white/10 hover:text-slate-800"
        )}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white ring-4 ring-rose-500/20 pulse-dot" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-[360px] glass-deep rounded-[var(--r-xl)] shadow-2xl border-white/10 overflow-hidden animate-in zoom-in-95 fade-in slide-in-from-top-2 duration-300 z-[100]">
          {/* Header */}
          <div className="p-4 px-5 flex items-center justify-between border-b border-white/10 bg-white/5">
             <h3 className="text-[15px] font-[800] text-[var(--text-heading)] font-[var(--font-display)]">Notifications</h3>
             <button 
              onClick={handleMarkAllRead}
              className="text-[12px] font-[800] text-[var(--accent)] hover:underline"
             >
                Mark all read
             </button>
          </div>

          {/* List */}
          <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
            {notifications.length === 0 ? (
              <div className="p-12 text-center">
                 <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-300">
                    <Bell size={32} />
                 </div>
                 <p className="text-[13px] font-[700] text-slate-500">All caught up!</p>
              </div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleMarkRead(n.id, n.link)}
                  className={cn(
                    "w-full p-4 px-5 flex gap-4 text-left transition-all hover:bg-[var(--accent)]/5 border-b border-white/10 last:border-0 relative group",
                    !n.isRead && "bg-white/5"
                  )}
                >
                  <div className="shrink-0 pt-0.5">
                     {getIcon(n.type)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2 mb-0.5">
                      <p className={cn(
                        "text-[13px] font-[700] truncate leading-tight transition-colors group-hover:text-[var(--accent)]",
                        n.isRead ? "text-slate-600" : "text-slate-900"
                      )}>
                        {n.title}
                      </p>
                      {!n.isRead && (
                        <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0 mt-1.5" />
                      )}
                    </div>
                    <p className="text-[12px] font-medium text-slate-500 line-clamp-1 mb-1.5">
                      {n.body}
                    </p>
                    <span className="text-[10px] font-[800] text-slate-400 uppercase tracking-widest">
                      {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="p-3 px-5 border-t border-white/10 bg-white/5">
             <Link 
              href="/notifications" 
              onClick={() => setIsOpen(false)}
              className="w-full flex items-center justify-center gap-2 text-[13px] font-[800] text-[var(--accent)] hover:gap-3 transition-all"
             >
                View all notifications <ChevronRight size={14} />
             </Link>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes pulse-dot {
          0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(244, 63, 94, 0.7); }
          70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(244, 63, 94, 0); }
          100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(244, 63, 94, 0); }
        }
        .pulse-dot {
          animation: pulse-dot 2s infinite;
        }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.05); border-radius: 10px; }
      `}</style>
    </div>
  )
}
