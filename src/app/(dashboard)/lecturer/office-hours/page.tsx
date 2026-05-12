"use client"

import { useState } from 'react'
import { useQueue } from '@/components/office-hours/QueueProvider'
import { CheckCircle2, Play, Link as LinkIcon, User, Save, Loader2, ListVideo } from 'lucide-react'
import QueueProvider from '@/components/office-hours/QueueProvider'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import Avatar from '@/components/ui/Avatar'
import { cn } from '@/lib/utils'

export default function LecturerOfficeHoursPage() {
  return (
    <QueueProvider>
      <LecturerOfficeHours />
    </QueueProvider>
  )
}

function LecturerOfficeHours() {
  const { queue, refreshQueue } = useQueue()
  const [meetingLink, setMeetingLink] = useState('')
  const [isUpdatingLink, setIsUpdatingLink] = useState(false)

  const handleUpdateStatus = async (id: string, status: 'ACTIVE' | 'COMPLETED') => {
    await fetch(`/api/office-hours/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, meetingLink }),
    })
    refreshQueue()
  }

  const handleSaveLink = (e: React.FormEvent) => {
    e.preventDefault()
    setIsUpdatingLink(true)
    setTimeout(() => setIsUpdatingLink(false), 500)
  }

  const activeEntry = queue.find(q => q.status === 'ACTIVE')
  const waitingEntries = queue.filter(q => q.status === 'WAITING')

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <PageHeader 
          overline="SUPPORT" 
          title="Queue Management" 
          description="Manage your virtual office hours"
          className="mb-0"
        />
        
        <form onSubmit={handleSaveLink} className="flex gap-2 w-full lg:w-auto fu fu-1">
          <div className="relative flex-1 lg:w-80">
            <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={18} />
            <input
              type="url"
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
              placeholder="Your Zoom/Meet Link"
              required
              className="input-glass pl-12 h-[52px]"
            />
          </div>
          <button
            type="submit"
            className="btn-primary px-6 h-[52px] font-[700]"
          >
            {isUpdatingLink ? <Loader2 className="animate-spin" size={20} /> : 'Save Link'}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Active Session Area */}
        <div className="lg:col-span-5 fu fu-2">
          <GlassCard className="relative min-h-[440px] flex flex-col p-0 overflow-hidden border-white/60">
            <div className="absolute top-0 inset-x-0 h-1.5 bg-linear-to-r from-amber-500 to-orange-500" />
            <div className="p-8 border-b border-white/40 flex items-center gap-3">
              <ListVideo size={20} className="text-amber-500" />
              <h2 className="text-[18px] font-[700] text-[var(--text-heading)] font-[var(--font-display)]">
                Current Session
              </h2>
            </div>
            
            <div className="p-8 flex-1 flex flex-col justify-center items-center text-center">
              {activeEntry ? (
                <div className="w-full animate-in zoom-in-95 duration-500 space-y-6">
                  <Avatar 
                    name={activeEntry.student.name} 
                    avatar={activeEntry.student.avatar} 
                    size="xl" 
                    role="STUDENT" 
                    className="mx-auto ring-4 ring-amber-100 shadow-xl"
                  />
                  <div className="space-y-1">
                    <h3 className="text-[24px] font-[800] text-[var(--text-heading)] font-[var(--font-display)]">{activeEntry.student.name}</h3>
                    <p className="text-[12px] font-[700] text-[var(--text-muted)] uppercase tracking-[0.2em]">is in your office</p>
                  </div>
                  
                  <div className="bg-amber-50/50 p-6 rounded-[var(--r-xl)] border border-amber-100/60 text-left">
                    <p className="text-[10px] font-[700] text-amber-600 uppercase tracking-widest mb-2">Topic</p>
                    <p className="font-medium text-amber-900 leading-relaxed text-[14px]">"{activeEntry.topic}"</p>
                  </div>
                  
                  <button
                    onClick={() => handleUpdateStatus(activeEntry.id, 'COMPLETED')}
                    className="btn-primary w-full py-4 bg-linear-to-r from-amber-500 to-orange-500 text-white shadow-amber-200"
                  >
                    <CheckCircle2 size={20} className="mr-2" />
                    Complete Session
                  </button>
                </div>
              ) : (
                <div className="text-[var(--text-muted)] space-y-6">
                  <div className="w-24 h-24 bg-white/40 rounded-full flex items-center justify-center mx-auto border border-white/60">
                    <User size={40} className="opacity-20" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-[18px] font-[700] text-[var(--text-secondary)]">No Active Session</h3>
                    <p className="text-[14px] font-medium opacity-60">Admit a student from the queue to start.</p>
                  </div>
                </div>
              )}
            </div>
          </GlassCard>
        </div>

        {/* The Queue */}
        <div className="lg:col-span-7 fu fu-3">
          <GlassCard className="p-0 overflow-hidden border-white/60">
            <div className="p-8 border-b border-white/40 flex justify-between items-center bg-white/20">
              <h2 className="text-[18px] font-[700] text-[var(--text-heading)] font-[var(--font-display)]">Waiting Line</h2>
              <Badge variant="indigo" className="py-1 px-4 text-[12px]">
                {waitingEntries.length} Waiting
              </Badge>
            </div>
            
            <div className="p-4">
              {waitingEntries.length === 0 ? (
                <div className="p-16 text-center text-[var(--text-muted)]">
                  <p className="font-medium opacity-60">The queue is currently empty.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {waitingEntries.map((entry, index) => (
                    <div key={entry.id} className="fu fu-stagger flex items-center justify-between p-4 bg-white/30 rounded-[var(--r-xl)] border border-white/60 hover:border-[var(--accent)]/30 transition-all group" style={{ animationDelay: `${index * 60}ms` }}>
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-indigo-50 text-indigo-600 font-[800] rounded-[var(--r-md)] flex items-center justify-center font-[var(--font-mono)] text-[14px]">
                          #{index + 1}
                        </div>
                        <div className="flex items-center gap-3">
                          <Avatar name={entry.student.name} avatar={entry.student.avatar} size="md" role="STUDENT" />
                          <div>
                            <p className="font-[700] text-[var(--text-heading)] text-[14px]">{entry.student.name}</p>
                            <p className="text-[12px] font-medium text-[var(--text-muted)] line-clamp-1 max-w-[180px] sm:max-w-xs">{entry.topic}</p>
                          </div>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => handleUpdateStatus(entry.id, 'ACTIVE')}
                        disabled={!!activeEntry || !meetingLink}
                        className="btn-ghost py-2.5 px-6 border-[var(--accent)]/20 text-[var(--accent)] font-[700] text-[13px] hover:bg-white/40 disabled:opacity-30 flex items-center gap-2"
                      >
                        <Play size={14} className="fill-current" />
                        Admit
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}

