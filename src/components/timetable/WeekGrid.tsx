"use client"

import { useState, useEffect } from 'react'
import ScheduleBlock from './ScheduleBlock'
import { cn } from '@/lib/utils'
import { format, addDays, startOfWeek } from 'date-fns'

interface WeekGridProps {
  schedules: any[]
  currentWeek: Date
}

export default function WeekGrid({ schedules, currentWeek }: WeekGridProps) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const hours = Array.from({ length: 13 }, (_, i) => i + 8) // 8:00 to 20:00
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])

  const startDate = startOfWeek(currentWeek, { weekStartsOn: 1 })
  const isCurrentWeek = format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd') === format(startDate, 'yyyy-MM-dd')

  // Simple hash for consistent coloring
  const getColor = (str: string) => {
    const colors = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444']
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash)
    }
    return colors[Math.abs(hash) % colors.length]
  }

  const calculateNowPosition = () => {
    const startHour = 8
    const currentHour = now.getHours()
    const currentMin = now.getMinutes()
    
    if (currentHour < 8 || currentHour >= 20) return null
    return ((currentHour - startHour) * 60 + currentMin) * 1.333 // 1.333px per minute (80px per hour)
  }

  const nowPos = calculateNowPosition()
  const todayIdx = (now.getDay() + 6) % 7 // Mon=0

  return (
    <div className="bg-white/40 backdrop-blur-xl rounded-[32px] border border-white/60 shadow-xl overflow-hidden flex flex-col fu fu-2">
      {/* Header Row */}
      <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-white/50 bg-white/20">
        <div className="p-4 border-r border-white/40" />
        {days.map((day, idx) => {
          const date = addDays(startDate, idx)
          const isToday = format(date, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
          
          return (
            <div key={day} className="p-4 flex flex-col items-center gap-1">
              <span className="text-[10px] font-[800] text-[var(--text-muted)] uppercase tracking-widest">{day}</span>
              <div className={cn(
                "w-9 h-9 flex items-center justify-center rounded-full text-[15px] font-[800] transition-all",
                isToday ? "bg-[var(--grad-primary)] text-white shadow-lg shadow-indigo-200" : "text-[var(--text-heading)]"
              )}>
                {format(date, 'd')}
              </div>
            </div>
          )
        })}
      </div>

      {/* Grid Body */}
      <div className="flex-1 overflow-y-auto max-h-[800px] relative custom-scrollbar">
        <div className="grid grid-cols-[60px_repeat(7,1fr)] relative min-w-[800px]">
          {/* Time Column */}
          <div className="border-r border-white/40 bg-white/10">
            {hours.map(hour => (
              <div key={hour} className="h-[80px] p-2 pr-3 text-right relative group">
                <span className="text-[10px] font-[800] text-[var(--text-muted)]">{hour}:00</span>
                <div className="absolute top-[40px] right-2 text-[9px] font-bold text-[var(--text-muted)] opacity-30 group-hover:opacity-100 transition-opacity">
                  {hour}:30
                </div>
              </div>
            ))}
          </div>

          {/* Day Columns */}
          {days.map((_, dayIdx) => (
            <div key={dayIdx} className="relative border-r border-white/20 last:border-r-0 h-[1040px]">
              {/* Horizontal Lines */}
              {hours.map(hour => (
                <div key={hour} className="h-[80px] border-b border-white/30 relative">
                   <div className="absolute top-[40px] inset-x-0 border-b border-dashed border-white/10" />
                </div>
              ))}
              
              {/* Schedule Blocks */}
              {schedules
                .filter(s => s.dayOfWeek === (dayIdx + 1) % 7)
                .map(s => (
                  <ScheduleBlock key={s.id} schedule={s} color={getColor(s.courseId)} />
                ))}

              {/* Now Indicator */}
              {isCurrentWeek && dayIdx === todayIdx && nowPos !== null && (
                <div 
                  className="absolute left-[-1px] right-[-1px] z-[20] flex items-center pointer-events-none"
                  style={{ top: `${nowPos}px` }}
                >
                   <div className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_0_4px_rgba(244,63,94,0.2)] animate-pulse ml-[-5px]" />
                   <div className="flex-1 h-[1.5px] bg-rose-500/50" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
