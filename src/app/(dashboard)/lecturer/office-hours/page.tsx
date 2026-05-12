"use client"

import { useState, useEffect } from 'react'
import { useQueue } from '@/components/office-hours/QueueProvider'
import { CheckCircle2, Play, Link as LinkIcon, User, Save, Loader2, ListVideo, Copy, XCircle, Check, Clock } from 'lucide-react'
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
  const [isOpen, setIsOpen] = useState(false)
  const [isCopied, setIsCopied] = useState(false)

  const handleUpdateStatus = async (id: string, status: 'ACTIVE' | 'COMPLETED') => {
    await fetch(`/api/office-hours/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, meetingLink }),
    })
    refreshQueue()
  }

  const copyLink = () => {
    navigator.clipboard.writeText(meetingLink)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  const activeEntry = queue.find(q => q.status === 'ACTIVE')
  const waitingEntries = queue.filter(q => q.status === 'WAITING')

  return (
    <div className="space-y-6 pb-20">
      <PageHeader overline="CONTROL PANEL" title="Office Hour Management" />

      {/* --- TOGGLE ROW --- */}
      <GlassCard className={cn(
        "p-5 flex items-center justify-between transition-all duration-500",
        isOpen && "border-[rgba(99,102,241,0.25)] bg-[rgba(99,102,241,0.03)]"
      )}>
        <div className="flex items-center gap-4">
          <div className={cn(
            "w-3 h-3 rounded-full animate-pulse",
            isOpen ? "bg-[var(--accent-emerald)]" : "bg-[var(--text-muted)]"
          )} />
          <div className="space-y-0.5">
            <h3 className="text-[18px] font-[700] text-[var(--text-heading)] font-[var(--font-display)]">Office Hours</h3>
            <p className="text-[13px] text-[var(--text-secondary)] font-medium">
              {isOpen ? "Open for students to join queue" : "Currently closed"}
            </p>
          </div>
        </div>

        <button 
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "relative w-[52px] h-[28px] rounded-full transition-all duration-300",
            isOpen ? "bg-[var(--grad-primary)] shadow-[0_0_12px_rgba(99,102,241,0.3)]" : "bg-[rgba(200,195,230,0.4)]"
          )}
        >
          <div className={cn(
            "absolute top-[3px] left-[3px] w-[22px] h-[22px] bg-white rounded-full shadow-sm transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)]",
            isOpen && "translate-x-[24px]"
          )} />
        </button>
      </GlassCard>

      {/* --- MEETING LINK INPUT --- */}
      {isOpen && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                type="url"
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
                placeholder="Paste Zoom or Google Meet link..."
                className="input-glass flex-1"
              />
              <button 
                onClick={copyLink}
                className="btn-ghost px-4 h-auto border-white/60"
              >
                {isCopied ? <Check size={18} className="text-[var(--accent-emerald)]" /> : <Copy size={18} />}
              </button>
            </div>
            <p className="text-[12px] text-[var(--text-muted)] font-medium ml-1">Students will see this link when they are admitted.</p>
          </div>
        </div>
      )}

      {/* --- QUEUE MANAGEMENT --- */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-[0.2em]">Queue</span>
            <Badge variant="indigo">{waitingEntries.length} Students</Badge>
          </div>
          {waitingEntries.length > 0 && !activeEntry && (
            <button
              onClick={() => handleUpdateStatus(waitingEntries[0].id, 'ACTIVE')}
              className="btn-primary py-2 px-5 text-[13px] font-[700]"
            >
              Admit Next
            </button>
          )}
        </div>

        {activeEntry ? (
          <GlassCard className="p-8 border-[rgba(99,102,241,0.3)] bg-[rgba(99,102,241,0.03)] space-y-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Avatar name={activeEntry.student.name} avatar={activeEntry.student.avatar} size="lg" role="STUDENT" />
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h4 className="text-[16px] font-[600] text-[var(--text-heading)]">{activeEntry.student.name}</h4>
                    <Badge variant="emerald" className="text-[9px] py-0 px-1.5">In Session</Badge>
                  </div>
                  <div className="flex items-center gap-1.5 text-[12px] text-[var(--text-muted)] font-medium">
                    <Clock size={12} />
                    Waiting for 12m
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleUpdateStatus(activeEntry.id, 'COMPLETED')}
                  className="btn-primary py-2.5 px-6 text-[13px] font-[700]"
                >
                  Complete ✓
                </button>
                <button className="btn-ghost py-2.5 px-4 text-[13px] font-[600] text-[#dc2626] border-red-100 hover:bg-red-50/50">
                  No Show
                </button>
              </div>
            </div>

            <div className="p-4 bg-white/50 border border-white/70 rounded-[var(--r-md)] border-l-[3px] border-l-[var(--accent)]">
              <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-2">Discussion Topic</p>
              <p className="text-[14px] text-[var(--text-secondary)] italic font-[var(--font-body)]">
                "{activeEntry.topic}"
              </p>
            </div>
          </GlassCard>
        ) : !isOpen ? (
           <div className="py-20 text-center opacity-30">
              <XCircle size={48} className="mx-auto mb-4" />
              <p className="text-[15px] font-[700] text-[var(--text-heading)]">Queue is Closed</p>
              <p className="text-[13px] font-medium text-[var(--text-secondary)]">Toggle office hours on to accept students</p>
           </div>
        ) : waitingEntries.length === 0 ? (
          <div className="py-20 text-center space-y-6">
            <svg width="120" height="40" viewBox="0 0 120 40" fill="none" className="mx-auto opacity-20">
              <path d="M0 20C20 20 20 10 40 10C60 10 60 30 80 30C100 30 100 20 120 20" stroke="var(--accent)" strokeWidth="2" strokeDasharray="4 4" />
            </svg>
            <div className="space-y-1">
              <p className="text-[16px] font-[600] text-[var(--text-muted)]">No students waiting</p>
              <p className="text-[13px] text-[var(--text-secondary)] font-medium">Queue is open and ready for support</p>
            </div>
          </div>
        ) : null}

        {/* --- WAITING LIST --- */}
        {waitingEntries.length > 0 && (
          <div className="space-y-2">
             <div className="px-4 py-2 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Upcoming</div>
             <GlassCard className="p-0 overflow-hidden">
                <div className="divide-y divide-white/40">
                  {waitingEntries.map((entry, i) => (
                    <div key={entry.id} className="flex items-center justify-between p-4 opacity-75 group hover:opacity-100 transition-all">
                      <div className="flex items-center gap-4">
                        <span className="text-[18px] font-[700] text-[var(--text-muted)] font-[var(--font-display)] w-6 text-center">
                          {i + 1}
                        </span>
                        <Avatar name={entry.student.name} avatar={entry.student.avatar} size="sm" role="STUDENT" />
                        <div>
                          <p className="text-[14px] font-[600] text-[var(--text-heading)]">{entry.student.name}</p>
                          <p className="text-[12px] text-[var(--text-muted)] font-medium line-clamp-1">{entry.topic}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] font-[var(--font-mono)] text-[var(--text-muted)]">
                          Joined 10:24 AM
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
             </GlassCard>
          </div>
        )}
      </div>
    </div>
  )
}

