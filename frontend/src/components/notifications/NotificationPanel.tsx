"use client"

import { useState, useEffect } from 'react'
import { 
  Bell, Search, Filter, CheckCircle2, Clock, BellOff,
  AlertTriangle, Users, TrendingUp, MessageSquare, Megaphone,
  CheckCheck, ChevronRight
} from 'lucide-react'
import { formatDistanceToNow, isToday, isYesterday, format } from 'date-fns'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

export default function NotificationPanel() {
  const [notifications, setNotifications] = useState<any[]>([])
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const [loading, setLoading] = useState(true)

  const fetchNotifications = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/notifications')
      const data = await res.json()
      setNotifications(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotifications()
  }, [])

  const handleMarkAllRead = async () => {
    try {
      await fetch('/api/notifications/mark-all-read', { method: 'POST' })
      fetchNotifications()
    } catch (err) {
      console.error(err)
    }
  }

  const handleMarkRead = async (id: string) => {
    try {
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      fetchNotifications()
    } catch (err) {
      console.error(err)
    }
  }

  const filteredNotifications = notifications.filter(n => 
    filter === 'all' ? true : !n.isRead
  )

  const groupedNotifications = filteredNotifications.reduce((acc: any, n: any) => {
    const date = new Date(n.createdAt)
    let label = 'Earlier'
    if (isToday(date)) label = 'Today'
    else if (isYesterday(date)) label = 'Yesterday'
    else label = format(date, 'MMMM d, yyyy')

    if (!acc[label]) acc[label] = []
    acc[label].push(n)
    return acc
  }, {})

  const getIcon = (type: string) => {
    switch (type) {
      case 'ATTENDANCE_RISK': return <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-[12px] flex items-center justify-center shrink-0"><AlertTriangle size={24} /></div>
      case 'QUEUE_UPDATE': return <div className="w-12 h-12 bg-[#E3F2EF] text-[#12806B] rounded-[12px] flex items-center justify-center shrink-0"><Users size={24} /></div>
      case 'ASSIGNMENT_DUE': return <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-[12px] flex items-center justify-center shrink-0"><Clock size={24} /></div>
      case 'GRADE_POSTED': return <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-[12px] flex items-center justify-center shrink-0"><TrendingUp size={24} /></div>
      case 'DISCUSSION_REPLY': return <div className="w-12 h-12 bg-[#E3F2EF] text-[#12806B] rounded-[12px] flex items-center justify-center shrink-0"><MessageSquare size={24} /></div>
      case 'ANNOUNCEMENT': return <div className="w-12 h-12 bg-[#FEEDE8] text-[#D9431F] rounded-[12px] flex items-center justify-center shrink-0"><Megaphone size={24} /></div>
      default: return <div className="w-12 h-12 bg-slate-100 text-slate-600 rounded-[12px] flex items-center justify-center shrink-0"><Bell size={24} /></div>
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <PageHeader 
          overline="CENTER" 
          title="Notifications" 
          description="Stay updated with your latest academic activity and system alerts."
          className="mb-0"
        />
        
        <div className="flex items-center gap-4 fu fu-1">
           <div className="flex bg-white border border-[#E3E7EE] rounded-[10px] p-1 shadow-sm">
              {(['all', 'unread'] as const).map((f) => (
                <button 
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "px-6 py-1.5 rounded-[8px] text-[12px] font-bold transition-all capitalize cursor-pointer",
                    filter === f ? "bg-[#12806B] text-white shadow-sm" : "text-[#5E6573] hover:text-[#14171F]"
                  )}
                >
