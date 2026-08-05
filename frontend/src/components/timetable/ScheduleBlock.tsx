"use client"

import { useState } from 'react'
import { MapPin, Clock, User, BookOpen } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ScheduleBlockProps {
  schedule: any
  color: string
}

export default function ScheduleBlock({ schedule, color }: ScheduleBlockProps) {
  const [isHovered, setIsHovered] = useState(false)

  // Calculate top and height based on startTime and endTime (8:00 to 20:00)
  const startHour = parseInt(schedule.startTime.split(':')[0])
  const startMin = parseInt(schedule.startTime.split(':')[1])
  const endHour = parseInt(schedule.endTime.split(':')[0])
  const endMin = parseInt(schedule.endTime.split(':')[1])

  const startTotalMin = (startHour - 8) * 60 + startMin
  const durationMin = (endHour - startHour) * 60 + (endMin - startMin)

  const top = startTotalMin * 1.333
  const height = durationMin * 1.333

  return (
    <div 
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="absolute inset-x-[3px] rounded-[10px] p-2.5 overflow-hidden transition-all duration-300 cursor-pointer z-10 group"
      style={{ 
        top: `${top}px`, 
        height: `${height}px`,
        backgroundColor: `${color}15`,
        borderLeft: `3px solid ${color}`,
        boxShadow: isHovered ? `0 8px 24px -6px ${color}40` : 'none',
        transform: isHovered ? 'translateY(-2px) scale(1.02)' : 'none'
      }}
    >
      <div className="flex flex-col h-full">
         <p 
          className="text-[11px] font-[800] truncate mb-0.5" 
          style={{ color }}
         >
           {schedule.courseId}
         </p>
         <p className="text-[9px] font-[700] opacity-60 truncate leading-tight">
           {schedule.room || 'L-204'}
         </p>
      </div>
      
      {/* Premium Tooltip */}
      {isHovered && (
        <div 
          className="fixed z-[100] animate-in zoom-in-95 fade-in duration-200 pointer-events-none"
          style={{ 
            left: 'calc(var(--mouse-x, 0) + 20px)', 
            top: 'calc(var(--mouse-y, 0) - 40px)',
            // Fallback if mouse position not easily available in plain CSS without extra JS
          }}
        >
          <div className="glass-deep p-4 rounded-[20px] shadow-2xl border border-white/10 min-w-[220px]">
            <div className="flex items-center gap-3 mb-3 pb-3 border-b border-white/20">
               <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg"
                style={{ backgroundColor: color }}
               >
                  <BookOpen size={20} />
               </div>
               <div>
                  <p className="text-[14px] font-[800] text-[var(--text-heading)] leading-tight">{schedule.courseId}</p>
                  <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">Lecture Session</p>
               </div>
            </div>

            <div className="space-y-2.5">
               <div className="flex items-center gap-2.5 text-[12px] font-medium text-[var(--text-secondary)]">
                  <Clock size={14} className="text-[var(--text-muted)]" />
                  <span>{schedule.startTime} – {schedule.endTime}</span>
               </div>
               <div className="flex items-center gap-2.5 text-[12px] font-medium text-[var(--text-secondary)]">
                  <MapPin size={14} className="text-[var(--text-muted)]" />
                  <span>Room {schedule.room || 'L-204'}</span>
               </div>
               <div className="flex items-center gap-2.5 text-[12px] font-medium text-[var(--text-secondary)]">
                  <User size={14} className="text-[var(--text-muted)]" />
                  <span>Dr. Sarah Jenkins</span>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
