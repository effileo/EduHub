"use client"

import { useState, useEffect } from 'react'
import { useQueue } from '@/components/office-hours/QueueProvider'
import { Video, Clock, X, RotateCcw, AlertCircle, Send, Loader2, ChevronRight, User } from 'lucide-react'
import QueueProvider from '@/components/office-hours/QueueProvider'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import Avatar from '@/components/ui/Avatar'
import { cn } from '@/lib/utils'

export default function StudentOfficeHoursPage() {
  return (
    <QueueProvider>
      <StudentOfficeHours />
    </QueueProvider>
  )
}

function StudentOfficeHours() {
  const { queue, refreshQueue } = useQueue()
  const [lecturers, setLecturers] = useState<any[]>([])
  const [selectedLecturer, setSelectedLecturer] = useState<any>(null)
  const [topic, setTopic] = useState('')
  const [isJoining, setIsJoining] = useState(false)

  useEffect(() => {
    fetch('/api/lecturers')
      .then(res => res.json())
      .then(data => setLecturers(data))
  }, [])

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsJoining(true)
    try {
      await fetch('/api/office-hours', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lecturerId: selectedLecturer.id, topic }),
      })
      setSelectedLecturer(null)
      setTopic('')
      refreshQueue()
    } catch (err) {
      console.error(err)
    } finally {
      setIsJoining(false)
    }
  }

  const handleCancel = async (id: string) => {
    await fetch(`/api/office-hours/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'CANCELLED' }),
    })
    refreshQueue()
  }

  const activeEntry = queue.find(q => q.status === 'ACTIVE')
  const waitingEntries = queue.filter(q => q.status === 'WAITING')

  return (
    <div className="space-y-8 pb-32">
      <PageHeader overline="OFFICE HOURS" title="1-on-1 Support" />

      {/* --- MY QUEUE STATUS --- */}
      {(activeEntry || waitingEntries.length > 0) && (
        <div className="space-y-4">
          {activeEntry ? (
            <GlassCard className="fu fu-1 p-8 border-[rgba(16,185,129,0.4)] bg-[rgba(16,185,129,0.05)] shadow-[0_20px_50px_rgba(16,185,129,0.1)]">
              <div className="flex flex-col items-center text-center space-y-6">
                <div className="space-y-1">
                  <h2 className="text-[22px] font-[700] text-[#065f46] font-[var(--font-display)]">🎉 It's your turn!</h2>
                  <p className="text-[14px] text-[var(--text-secondary)] font-medium">
                    {activeEntry.lecturer.name} is waiting for you
                  </p>
                </div>
                
                <a 
                  href={activeEntry.meetingLink || '#'} 
                  target="_blank" 
                  rel="noreferrer"
                  className="btn-primary w-full max-w-md h-[52px] text-[16px] font-[700] bg-[var(--grad-emerald)] flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(16,185,129,0.3)] animate-pulse"
                >
                  Join Session Now <ChevronRight size={20} />
                </a>
                
                <p className="text-[12px] text-[var(--text-muted)] font-medium italic">
                  Discussion: "{activeEntry.topic}"
                </p>
              </div>
            </GlassCard>
          ) : (
            waitingEntries.map((entry) => (
              <GlassCard key={entry.id} className="fu fu-1 p-8 text-center space-y-6 relative group overflow-hidden">
                <div className="space-y-1">
                  <h3 className="text-[16px] font-[600] text-[var(--text-secondary)] font-[var(--font-display)] uppercase tracking-wider">You're in queue</h3>
                  <div className="relative">
                    <span className="text-[72px] font-[800] text-[var(--accent)] font-[var(--font-display)] leading-none select-none">
                      {entry.position || '3'}
                    </span>
                    <Badge variant="amber" className="absolute -top-2 left-1/2 translate-x-8 py-1 px-3 shadow-sm border-[rgba(251,191,36,0.2)]">
                      ~12 minutes
                    </Badge>
                  </div>
                  <p className="text-[14px] text-[var(--text-muted)] font-medium">people ahead of you</p>
                </div>

                {/* Queue Visualizer */}
                <div className="flex items-center justify-center gap-3">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="relative">
                      <div className={cn(
                        "w-5 h-5 rounded-full transition-all duration-500",
                        i === 2 ? "bg-[var(--accent)]" : "bg-[var(--text-muted)]/10"
                      )} />
                      {i === 2 && (
                        <div className="absolute inset-0 bg-[var(--accent)] rounded-full animate-ping opacity-30" />
                      )}
                    </div>
                  ))}
                </div>

                <div className="pt-2">
                  <button 
                    onClick={() => handleCancel(entry.id)}
                    className="text-[13px] font-[500] text-[#dc2626] hover:underline transition-all"
                  >
                    Leave Queue
                  </button>
                </div>
              </GlassCard>
            ))
          )}
        </div>
      )}

      {/* --- AVAILABLE LECTURERS --- */}
      <div className="space-y-6">
        <PageHeader overline="OFFICE HOURS" title="Available Now" className="mb-0" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {lecturers.map((l, i) => {
            const isClosed = false; // Mock
            const waitCount = 3; // Mock
            return (
              <GlassCard 
                key={l.id} 
                className={cn(
                  "fu fu-stagger p-8 flex flex-col items-center text-center transition-all duration-500",
                  isClosed && "opacity-60 pointer-events-none"
                )}
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="relative mb-6">
                  <Avatar name={l.name} avatar={l.avatar} size="xl" role="LECTURER" className="border-[2px] border-white shadow-md" />
                </div>
                
                <div className="space-y-1 mb-6">
                  <h3 className="text-[16px] font-[700] text-[var(--text-heading)] font-[var(--font-display)]">{l.name}</h3>
                  <p className="text-[12px] text-[var(--text-secondary)] font-medium">Software Engineering Dept.</p>
                </div>

                <div className="mb-8">
                  {isClosed ? (
                    <Badge variant="gray">Closed</Badge>
                  ) : waitCount === 0 ? (
                    <Badge variant="emerald">Open — no wait</Badge>
                  ) : (
                    <Badge variant="amber">{waitCount} in queue</Badge>
                  )}
                </div>

                <button
                  onClick={() => setSelectedLecturer(l)}
                  disabled={isClosed}
                  className="btn-primary w-full py-3.5 text-[14px] font-[700] shadow-sm"
                >
                  Join Queue
                </button>
              </GlassCard>
            )
          })}
        </div>
      </div>

      {/* --- JOIN QUEUE PANEL (Slide-up Sheet) --- */}
      {selectedLecturer && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center">
          <div 
            className="absolute inset-0 bg-[rgba(15,10,40,0.15)] backdrop-blur-[4px] animate-in fade-in duration-300" 
            onClick={() => setSelectedLecturer(null)} 
          />
          <GlassCard 
            className="relative w-full max-w-4xl h-[340px] rounded-t-[32px] rounded-b-none border-x-0 border-b-0 p-8 shadow-[0_-8px_40px_rgba(80,100,200,0.12)] animate-in slide-in-from-bottom-full duration-300 ease-[cubic-bezier(.34,1.56,.64,1)]"
            style={{ left: '0', right: '0', margin: '0 auto' }}
          >
            {/* Drag Handle */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-9 h-1 bg-[var(--accent)]/20 rounded-full" />
            
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h2 className="text-[18px] font-[600] text-[var(--text-heading)] font-[var(--font-display)]">Discuss with {selectedLecturer.name}</h2>
                  <p className="text-[13px] text-[var(--text-muted)]">Briefly describe your question for the lecturer.</p>
                </div>
                <button 
                  onClick={() => setSelectedLecturer(null)}
                  className="p-2 text-[var(--text-muted)] hover:text-[var(--text-heading)] transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleJoin} className="space-y-6">
                <textarea
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Question about Assignment 3 part B..."
                  className="input-glass h-[100px] resize-none py-4"
                  required
                />
                
                <button
                  type="submit"
                  disabled={isJoining || !topic.trim()}
                  className="btn-primary w-full py-4 text-[16px] font-[700]"
                >
                  {isJoining ? <Loader2 className="animate-spin mx-auto" size={22} /> : 'Confirm Join Queue'}
                </button>
              </form>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  )
}

