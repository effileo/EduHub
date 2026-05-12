"use client"

import { useState, useEffect } from 'react'
import { useQueue } from '@/components/office-hours/QueueProvider'
import { Video, Clock, X, RotateCcw, AlertCircle, Send, Loader2, User } from 'lucide-react'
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

  const handleReschedule = async (id: string) => {
    await fetch(`/api/office-hours/${id}/reschedule`, { method: 'POST' })
    refreshQueue()
  }

  const activeEntry = queue.find(q => q.status === 'ACTIVE')
  const waitingEntries = queue.filter(q => q.status === 'WAITING')

  return (
    <div className="space-y-10 pb-12">
      <PageHeader 
        overline="SUPPORT" 
        title="Office Hours" 
        description="Join a queue to get 1-on-1 help from your lecturers"
      />

      {activeEntry && (
        <GlassCard className="p-8 border-[rgba(99,102,241,0.3)] bg-[rgba(99,102,241,0.05)] shadow-[0_20px_50px_rgba(99,102,241,0.1)] relative overflow-hidden fu fu-1">
          <div className="absolute top-0 left-0 w-full h-1 bg-[var(--grad-primary)]" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="relative">
                <Avatar name={activeEntry.lecturer.name} avatar={activeEntry.lecturer.avatar} size="xl" role="LECTURER" className="ring-4 ring-white/60 shadow-lg" />
                <span className="absolute -top-1 -right-1 flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--accent-emerald)] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-[var(--accent-emerald)] border-2 border-white"></span>
                </span>
              </div>
              <div className="space-y-1">
                <h2 className="text-[24px] font-[800] text-[var(--text-heading)] font-[var(--font-display)]">It's Your Turn!</h2>
                <p className="text-[14px] text-[var(--text-secondary)] font-medium">
                  {activeEntry.lecturer.name} is ready for you to discuss: <span className="font-[700] text-[var(--accent)]">"{activeEntry.topic}"</span>
                </p>
              </div>
            </div>
            
            {activeEntry.meetingLink ? (
              <a 
                href={activeEntry.meetingLink} 
                target="_blank" 
                rel="noreferrer"
                className="btn-primary px-8 h-[52px] flex items-center gap-2 shadow-xl hover:scale-[1.03]"
              >
                <Video size={20} />
                Join Meeting Now
              </a>
            ) : (
              <Badge variant="indigo" className="py-2.5 px-5 flex items-center gap-2 animate-pulse">
                <Loader2 className="animate-spin" size={16} />
                Waiting for meeting link...
              </Badge>
            )}
          </div>
        </GlassCard>
      )}

      {waitingEntries.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-[18px] font-[700] text-[var(--text-heading)] font-[var(--font-display)] flex items-center gap-2">
            <Clock size={20} className="text-[var(--accent)]" />
            Your Active Queues
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {waitingEntries.map((entry, i) => (
              <GlassCard key={entry.id} className="p-6 fu fu-stagger flex flex-col gap-5 group" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4">
                    <Avatar name={entry.lecturer.name} avatar={entry.lecturer.avatar} size="lg" role="LECTURER" />
                    <div className="space-y-0.5">
                      <h3 className="text-[15px] font-[700] text-[var(--text-heading)]">{entry.lecturer.name}</h3>
                      <p className="text-[12px] text-[var(--text-muted)] font-medium line-clamp-1">{entry.topic}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleReschedule(entry.id)} className="p-2 btn-ghost rounded-[var(--r-md)] border-white/60 hover:bg-white/40" title="Move to back">
                      <RotateCcw size={14} />
                    </button>
                    <button onClick={() => handleCancel(entry.id)} className="p-2 btn-ghost text-[#dc2626] border-red-100 hover:bg-red-50/50" title="Cancel Request">
                      <X size={14} />
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-3 px-4 bg-white/40 rounded-[var(--r-lg)] border border-white/60">
                   <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                      <span className="text-[11px] font-[700] text-[var(--text-secondary)] uppercase tracking-wider">Queue Status</span>
                   </div>
                   <Badge variant="amber" className="font-bold">#3 in line</Badge>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-6">
        <h2 className="text-[18px] font-[700] text-[var(--text-heading)] font-[var(--font-display)]">Available Lecturers</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {lecturers.map((l, i) => (
            <GlassCard key={l.id} className="p-8 flex flex-col items-center text-center hover:shadow-xl transition-all fu fu-stagger" style={{ animationDelay: `${i * 60}ms` }}>
              <Avatar name={l.name} avatar={l.avatar} size="xl" role="LECTURER" className="mb-4 border-2 border-white shadow-md" />
              <h3 className="text-[16px] font-[700] text-[var(--text-heading)] mb-1 font-[var(--font-display)]">{l.name}</h3>
              <p className="text-[13px] text-[var(--text-secondary)] mb-6 font-medium">Software Engineering Dept.</p>
              
              <button
                onClick={() => setSelectedLecturer(l)}
                className="btn-primary w-full py-3 text-[14px] font-[700]"
              >
                Join Queue
              </button>
            </GlassCard>
          ))}
        </div>
      </div>

      {selectedLecturer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[rgba(15,10,40,0.15)] backdrop-blur-[4px] animate-in fade-in duration-300" onClick={() => setSelectedLecturer(null)} />
          <GlassCard className="relative w-full max-w-md p-10 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-[var(--accent)]/10 text-[var(--accent)] rounded-[var(--r-xl)] flex items-center justify-center mb-6">
              <AlertCircle size={32} />
            </div>
            <h2 className="text-[22px] font-[700] text-[var(--text-heading)] mb-2 font-[var(--font-display)]">Join {selectedLecturer.name}'s Queue</h2>
            <p className="text-[14px] text-[var(--text-secondary)] mb-6 font-medium">Briefly describe what you'd like to discuss so the lecturer can prepare.</p>
            
            <form onSubmit={handleJoin} className="space-y-6">
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Question about Assignment 3 part B..."
                className="input-glass h-32 resize-none py-3"
                required
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedLecturer(null)}
                  className="flex-1 btn-ghost py-3 font-[700]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isJoining || !topic.trim()}
                  className="flex-2 btn-primary py-3 font-[700] flex items-center justify-center"
                >
                  {isJoining ? <Loader2 className="animate-spin" size={20} /> : <><Send size={18} className="mr-2" /> Confirm</>}
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  )
}

