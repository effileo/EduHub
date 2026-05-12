"use client"

import { useState, useEffect } from 'react'
import { Plus, Download, Eye, Power, Loader2, X, Clock } from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

export default function LecturerAttendancePage() {
  const [sessions, setSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'CLOSED'>('ALL')
  
  // Modal states
  const [courseName, setCourseName] = useState('')
  const [lateThreshold, setLateThreshold] = useState(15)
  const [creating, setCreating] = useState(false)

  const fetchSessions = async () => {
    try {
      const res = await fetch('/api/lab-sessions')
      const data = await res.json()
      setSessions(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSessions()
  }, [])

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreating(true)
    try {
      const res = await fetch('/api/lab-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId: courseName, lateThresholdMinutes: lateThreshold }),
      })
      if (res.ok) {
        setIsModalOpen(false)
        setCourseName('')
        fetchSessions()
      }
    } catch (err) {
      console.error(err)
    } finally {
      setCreating(false)
    }
  }

  const toggleSession = async (id: string, currentActive: boolean) => {
    try {
      await fetch(`/api/lab-sessions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !currentActive }),
      })
      fetchSessions()
    } catch (err) {
      console.error(err)
    }
  }

  const filteredSessions = sessions.filter(s => {
    if (filter === 'ALL') return true
    if (filter === 'ACTIVE') return s.active
    if (filter === 'CLOSED') return !s.active
    return true
  })

  return (
    <div className="space-y-8">
      <PageHeader 
        overline="LAB SESSIONS" 
        title="Attendance Management" 
        actions={
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={18} />
            New Session
          </button>
        }
      />

      {/* Filter Tabs Row */}
      <div className="fu fu-1 flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
        {['ALL', 'ACTIVE', 'CLOSED'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={cn(
              "px-5 py-2.5 rounded-full text-[13px] font-[700] transition-all duration-300",
              filter === f 
                ? "bg-[var(--grad-primary)] text-white shadow-[0_4px_12px_rgba(99,102,241,0.3)] border-none" 
                : "btn-ghost text-[var(--text-secondary)] hover:bg-white/50"
            )}
          >
            {f === 'ACTIVE' && <span className="mr-1.5">🟢</span>}
            {f === 'CLOSED' && <span className="mr-1.5">⚫</span>}
            {f.charAt(0) + f.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {/* Session List */}
      <div className="space-y-3 pb-20">
        {loading ? (
          [1, 2, 3].map(i => (
            <div key={i} className="h-24 bg-white/20 animate-pulse rounded-[var(--r-xl)] border border-white/20" />
          ))
        ) : filteredSessions.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto text-[var(--text-muted)] opacity-30">
              <Clock size={32} />
            </div>
            <p className="text-[14px] text-[var(--text-secondary)] font-medium">No {filter.toLowerCase()} sessions found</p>
          </div>
        ) : (
          filteredSessions.map((session, i) => (
            <div 
              key={session.id}
              className={cn(
                "fu fu-stagger group relative flex flex-col md:flex-row items-center justify-between p-[18px_22px] rounded-[var(--r-xl)] border transition-all duration-500",
                session.active 
                  ? "bg-white/60 border-[var(--accent-emerald)]/20 shadow-[0_8px_30px_rgba(16,185,129,0.05)]" 
                  : "bg-white/30 border-white/40 opacity-80"
              )}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              {session.active && (
                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-linear-to-b from-[var(--accent-emerald)] to-[var(--accent-teal)] rounded-l-full" />
              )}

              {/* Left: Status & Code */}
              <div className="flex items-center gap-5 w-full md:w-auto mb-4 md:mb-0">
                <div className="relative">
                  <div className={cn(
                    "w-2.5 h-2.5 rounded-full",
                    session.active ? "bg-[var(--accent-emerald)] animate-pulse" : "bg-slate-400"
                  )} />
                  {session.active && (
                    <div className="absolute inset-0 bg-[var(--accent-emerald)] rounded-full animate-ping opacity-20" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-[var(--font-mono)] font-[500] text-[18px] text-[var(--text-heading)] tracking-wider">{session.code}</span>
                    {session.active && <Badge variant="emerald" className="py-0 px-1.5 text-[9px]">LIVE</Badge>}
                  </div>
                  <p className="text-[12px] text-[var(--text-secondary)] font-medium font-[var(--font-body)]">{session.courseId}</p>
                </div>
              </div>

              {/* Center: Metadata */}
              <div className="flex items-center gap-8 mb-4 md:mb-0">
                <div className="flex flex-col items-center md:items-start">
                  <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-1">Created At</span>
                  <span className="text-[13px] text-[var(--text-secondary)] font-medium">
                    {format(new Date(session.createdAt), 'MMM d, h:mm a')}
                  </span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-1">Attendance</span>
                  <Badge variant="indigo" className="text-[11px] py-0.5 px-2.5">{session._count.attendances} students</Badge>
                </div>
              </div>

              {/* Right: Actions */}
              <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                <Link
                  href={`/lecturer/attendance/${session.id}`}
                  className="btn-ghost py-2 px-4 text-[12px] h-auto border-white/50"
                >
                  View
                </Link>
                <a
                  href={`/api/lab-sessions/export/${session.id}`}
                  className="btn-ghost py-2 px-3 text-[12px] h-auto border-white/50"
                  title="Export CSV"
                >
                  <Download size={14} />
                </a>
                {session.active && (
                  <button
                    onClick={() => toggleSession(session.id, session.active)}
                    className="btn-ghost py-2 px-4 text-[12px] h-auto border-red-100 text-[#dc2626] hover:bg-red-50/50"
                  >
                    Close
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Session Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-[rgba(15,10,40,0.2)] backdrop-blur-[8px] animate-in fade-in duration-300" 
            onClick={() => setIsModalOpen(false)} 
          />
          <GlassCard className="relative w-full max-w-[440px] p-8 shadow-[var(--shadow-float)] animate-in zoom-in-95 duration-220 ease-[cubic-bezier(.34,1.56,.64,1)]">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 btn-ghost w-8 h-8 rounded-full flex items-center justify-center p-0"
            >
              <X size={18} />
            </button>

            <div className="space-y-6">
              <div className="space-y-1.5 text-center md:text-left">
                <h2 className="text-[22px] font-[700] text-[var(--text-heading)] font-[var(--font-display)]">Create Lab Session</h2>
                <p className="text-[14px] text-[var(--text-secondary)] font-[var(--font-body)]">Generate a new attendance code and QR.</p>
              </div>

              <form onSubmit={handleCreateSession} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[13px] font-[700] text-[var(--text-secondary)] ml-1 uppercase tracking-wider">Course Name</label>
                  <input
                    type="text"
                    required
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    placeholder="e.g. CS101 - Intro to Programming"
                    className="input-glass"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[13px] font-[700] text-[var(--text-secondary)] ml-1 uppercase tracking-wider">Late Threshold</label>
                  <div className="relative">
                    <input
                      type="number"
                      required
                      value={lateThreshold}
                      onChange={(e) => setLateThreshold(parseInt(e.target.value))}
                      className="input-glass pr-20"
                      min="1"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[12px] font-[700] text-[var(--text-muted)]">minutes</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={creating}
                  className="btn-primary w-full py-4 text-[15px] font-[700] mt-4"
                >
                  {creating ? <Loader2 className="animate-spin mx-auto" size={20} /> : 'Start Session'}
                </button>
              </form>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  )
}

