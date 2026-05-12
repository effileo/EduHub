"use client"

import { useState, useEffect } from 'react'
import WeekGrid from '@/components/timetable/WeekGrid'
import { 
  Calendar, Download, ChevronLeft, ChevronRight, Clock, 
  MapPin, Loader2, BookOpen, Layers, ArrowRight,
  TrendingUp, Info
} from 'lucide-react'
import { format, addDays, startOfWeek, isSameDay } from 'date-fns'
import Link from 'next/link'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

export default function StudentTimetablePage() {
  const [schedules, setSchedules] = useState<any[]>([])
  const [deadlines, setDeadlines] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [currentWeek, setCurrentWeek] = useState(new Date())

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [schedRes, assignRes] = await Promise.all([
          fetch('/api/schedules'),
          fetch('/api/assignments')
        ])
        setSchedules(await schedRes.json())
        setDeadlines(await assignRes.json())
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const startDate = startOfWeek(currentWeek, { weekStartsOn: 1 })
  const endDate = addDays(startDate, 6)

  const handleExport = () => {
    window.location.href = '/api/schedules/export'
  }

  const upcomingDeadlines = deadlines
    .filter(d => {
      const due = new Date(d.dueDate)
      const inSevenDays = addDays(new Date(), 7)
      return due >= new Date() && due <= inSevenDays
    })
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())

  // Course Color Map (Same as used in other components)
  const getCourseColor = (str: string) => {
    const colors = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444']
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash)
    }
    return colors[Math.abs(hash) % colors.length]
  }

  const todayClasses = schedules
    .filter(s => s.dayOfWeek === (new Date().getDay() + 6) % 7) // Mon=0
    .sort((a, b) => a.startTime.localeCompare(b.startTime))

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center fu fu-1">
         <Loader2 className="w-12 h-12 text-[var(--accent)] animate-spin mb-4" />
         <p className="text-[14px] font-[700] text-[var(--text-secondary)] uppercase tracking-widest">Generating Calendar...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <PageHeader 
          overline="SCHEDULE" 
          title="My Timetable" 
          description="Plan your week and stay on track with synchronized class schedules."
          className="mb-0"
        />
        
        <div className="flex items-center gap-3 fu fu-1">
           <div className="flex bg-white/40 border border-white/60 rounded-2xl p-1 shadow-sm">
              <button 
                onClick={() => setCurrentWeek(addDays(currentWeek, -7))}
                className="p-2 hover:bg-white rounded-xl transition-all text-[var(--text-muted)] hover:text-[var(--text-heading)]"
              >
                <ChevronLeft size={18} />
              </button>
              <div className="px-4 py-2 text-[13px] font-[800] text-[var(--text-heading)] font-[var(--font-display)] min-w-[140px] text-center">
                {format(startDate, 'MMM d')} – {format(endDate, 'MMM d')}
              </div>
              <button 
                onClick={() => setCurrentWeek(addDays(currentWeek, 7))}
                className="p-2 hover:bg-white rounded-xl transition-all text-[var(--text-muted)] hover:text-[var(--text-heading)]"
              >
                <ChevronRight size={18} />
              </button>
           </div>
           <button 
            onClick={handleExport}
            className="btn-ghost flex items-center gap-2 px-5 h-[48px] text-[13px] font-[800]"
           >
              <Download size={18} />
              Export .ics
           </button>
        </div>
      </div>

      {/* Today Summary Strip */}
      <GlassCard className="p-3 px-6 h-[68px] flex items-center gap-6 overflow-x-auto hide-scrollbar fu fu-2">
         <div className="flex items-center gap-2 shrink-0 border-r border-white/40 pr-6 mr-2">
            <span className="text-[12px] font-[800] text-[var(--text-muted)] uppercase tracking-wider">Today</span>
            <span className="text-[13px] font-[700] text-[var(--text-heading)]">{format(new Date(), 'HH:mm')}</span>
         </div>
         
         <div className="flex items-center gap-3 flex-1 overflow-x-auto hide-scrollbar py-1">
            {todayClasses.length === 0 ? (
               <p className="text-[13px] text-[var(--text-muted)] font-medium">No classes scheduled for today.</p>
            ) : (
               todayClasses.map((s, i) => (
                 <div 
                  key={s.id} 
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/40 border border-white/60 shadow-sm shrink-0 hover:bg-white transition-all cursor-default"
                 >
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: getCourseColor(s.courseId) }} />
                    <span className="text-[12px] font-[700] text-[var(--text-heading)]">{s.courseId}</span>
                    <span className="text-[11px] font-medium text-[var(--text-muted)]">{s.startTime}</span>
                 </div>
               ))
            )}
         </div>

         {todayClasses.length > 0 && (
           <div className="shrink-0 ml-auto pl-6 border-l border-white/40">
              <Badge variant="amber" className="py-1 px-3 font-bold text-[11px]">
                NEXT: {todayClasses[0].courseId} in 45m
              </Badge>
           </div>
         )}
      </GlassCard>

      {/* Main Grid */}
      <div className="fu fu-3">
        <WeekGrid schedules={schedules} currentWeek={currentWeek} />
      </div>

      {/* Deadlines Panel */}
      <div className="space-y-4 fu fu-4">
         <div className="flex items-center justify-between px-2">
            <h3 className="text-[16px] font-[800] text-[var(--text-heading)] font-[var(--font-display)]">Next 7 Days</h3>
            <Link href="/student/assignments" className="text-[var(--accent)] text-[12px] font-[800] hover:underline flex items-center gap-1">
               All Assignments <ArrowRight size={14} />
            </Link>
         </div>

         <div className="flex gap-4 overflow-x-auto pb-6 pt-1 px-1 custom-scrollbar-h">
            {upcomingDeadlines.length === 0 ? (
              <GlassCard className="w-full p-8 text-center border-dashed border-white/60">
                 <p className="text-[14px] text-[var(--text-muted)] font-medium italic">No upcoming deadlines this week.</p>
              </GlassCard>
            ) : (
              upcomingDeadlines.map((d, i) => {
                const color = getCourseColor(d.courseId)
                const daysLeft = Math.ceil((new Date(d.dueDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24))
                
                return (
                  <GlassCard 
                    key={d.id} 
                    className="min-w-[240px] p-5 hover:translate-y-[-2px] transition-all duration-300 fu fu-stagger group"
                    style={{ animationDelay: `${i * 100}ms` }}
                  >
                     <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-2">
                           <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                           <span className="text-[10px] font-[800] text-[var(--text-muted)] uppercase tracking-wider">{d.courseId}</span>
                        </div>
                        <Badge variant={daysLeft <= 2 ? 'red' : 'amber'} className="text-[9px] py-0 px-1.5">
                           {daysLeft <= 0 ? 'DUE TODAY' : `${daysLeft}d left`}
                        </Badge>
                     </div>
                     <h4 className="text-[14px] font-[700] text-[var(--text-heading)] line-clamp-1 mb-3 group-hover:text-[var(--accent)] transition-colors">
                        {d.title}
                     </h4>
                     <div className="flex items-center gap-2 text-[11px] font-medium text-[var(--text-muted)]">
                        <Calendar size={12} />
                        {format(new Date(d.dueDate), 'EEE, MMM d')}
                     </div>
                  </GlassCard>
                )
              })
            )}
         </div>
      </div>

      <style jsx global>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .custom-scrollbar-h::-webkit-scrollbar { height: 4px; }
        .custom-scrollbar-h::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-h::-webkit-scrollbar-thumb { background: rgba(99,102,241,0.1); border-radius: 10px; }
        .custom-scrollbar-h::-webkit-scrollbar-thumb:hover { background: rgba(99,102,241,0.2); }
      `}</style>
    </div>
  )
}
