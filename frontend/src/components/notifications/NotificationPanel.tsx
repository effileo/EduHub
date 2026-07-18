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
                  {f}
                </button>
              ))}
           </div>
           
           <button 
            onClick={handleMarkAllRead}
            className="btn-ghost px-5 py-2.5 flex items-center gap-2 font-bold text-[13px] border-[#E3E7EE] cursor-pointer"
           >
              <CheckCheck size={16} /> Mark all read
           </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 bg-white rounded-[20px] animate-pulse border border-[#E3E7EE]" />
          ))}
        </div>
      ) : Object.keys(groupedNotifications).length === 0 ? (
        <GlassCard className="p-20 text-center border-dashed border-[#E3E7EE] fu fu-2">
           <div className="w-24 h-24 bg-[#E3F2EF] rounded-full flex items-center justify-center mx-auto mb-6 text-[#12806B]">
              <BellOff size={48} />
           </div>
           <h3 className="text-[20px] font-bold text-[#14171F] mb-2 font-[var(--font-heading)]">All caught up!</h3>
           <p className="text-[14px] text-[#5E6573] font-medium max-w-xs mx-auto">No new notifications to display. Check back later for updates.</p>
        </GlassCard>
      ) : (
        <div className="space-y-12">
          {Object.entries(groupedNotifications).map(([label, items]: [string, any], groupIdx) => (
            <div key={label} className="space-y-6 fu fu-stagger" style={{ animationDelay: `${groupIdx * 100}ms` }}>
              <div className="flex items-center gap-4">
                 <h2 className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-[#5E6573] whitespace-nowrap">
                   {label}
                 </h2>
                 <div className="h-[1px] flex-1 bg-[#E3E7EE]" />
              </div>

              <div className="space-y-3">
                {items.map((n: any) => (
                  <GlassCard
                    key={n.id}
                    className={cn(
                      "p-0 overflow-hidden group hover:translate-x-1 transition-all duration-300",
                      n.isRead ? "opacity-80 grayscale-[0.2]" : "border-[#12806B]/30 shadow-[0_4px_16px_rgba(18,128,107,0.06)]"
                    )}
                  >
                    <div className="flex">
                       {!n.isRead && (
                         <div className="w-1.5 bg-[#12806B] shrink-0" />
                       )}
                       
                       <div className="flex-1 p-6 flex items-start gap-6">
                          {getIcon(n.type)}
                          
                          <div className="flex-1 min-w-0">
                             <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                                <h3 className={cn(
                                  "text-[16px] font-bold leading-tight font-[var(--font-heading)]",
                                  n.isRead ? "text-[#5E6573]" : "text-[#14171F]"
                                )}>
                                   {n.title}
                                </h3>
                                <span className="text-[11px] font-bold text-[#5E6573]/80 uppercase tracking-widest flex items-center gap-1.5 tabular-nums">
                                   <Clock size={12} className="opacity-60" />
                                   {format(new Date(n.createdAt), 'h:mm a')}
                                </span>
                             </div>
                             
                             <p className={cn(
                               "text-[14px] font-medium leading-relaxed max-w-2xl",
                               n.isRead ? "text-[#5E6573]" : "text-[#14171F]"
                             )}>
                                {n.body}
                             </p>

                             {n.link && (
                               <a 
                                 href={n.link} 
                                 className="inline-flex items-center gap-2 mt-4 text-[13px] font-bold text-[#12806B] hover:gap-3 transition-all"
                               >
                                  View Details <ChevronRight size={14} />
                               </a>
                             )}
                          </div>

                          {!n.isRead && (
                             <button 
                              onClick={() => handleMarkRead(n.id)}
                              className="opacity-0 group-hover:opacity-100 transition-all p-2 rounded-[8px] hover:bg-emerald-50 hover:text-emerald-600 text-slate-300 cursor-pointer"
                             >
                                <CheckCircle2 size={22} />
                             </button>
                          )}
                       </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
