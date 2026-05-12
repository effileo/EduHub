"use client"

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { QrCode, Users, Clock, ArrowLeft, Loader2, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import Avatar from '@/components/ui/Avatar'
import { cn } from '@/lib/utils'

export default function LabSessionDetailPage() {
  const params = useParams()
  const [session, setSession] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const fetchSession = async () => {
    try {
      const res = await fetch(`/api/lab-sessions/${params.id}`)
      const data = await res.json()
      setSession(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSession()
    const interval = setInterval(fetchSession, 10000) // Poll every 10s
    return () => clearInterval(interval)
  }, [params.id])

  if (loading && !session) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Loader2 className="animate-spin text-[var(--accent)]" size={40} />
    </div>
  )

  return (
    <div className="space-y-6">
      <Link 
        href="/lecturer/attendance" 
        className="inline-flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--accent)] font-[700] transition-all group mb-2"
      >
        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
        Back to Dashboard
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT: Session Code */}
        <div className="lg:col-span-5">
          <GlassCard className="p-10 text-center space-y-8 flex flex-col items-center">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-[0.3em] mb-2 block">ACTIVE SESSION CODE</span>
              <h1 className="text-[56px] font-[500] font-[var(--font-mono)] tracking-[0.18em] ml-[0.18em] leading-none bg-[var(--grad-primary)] bg-clip-text text-transparent">
                {session.code}
              </h1>
              <p className="text-[13px] text-[var(--text-muted)] font-[var(--font-body)]">Share this code with your students</p>
            </div>

            <div className="bg-white p-6 rounded-[24px] shadow-[0_8px_40px_rgba(0,0,0,0.06)] border border-white">
              {session.qrCode && (
                <img 
                  src={session.qrCode} 
                  alt="Session QR Code" 
                  className="w-[200px] h-[200px] object-contain rounded-xl"
                />
              )}
            </div>

            <div className="flex items-center justify-center gap-2">
              <Badge variant="emerald" className="px-3 py-1 text-[11px] font-[800]">Active</Badge>
              <Badge variant="amber" className="px-3 py-1 text-[11px] font-[800] flex items-center gap-1">
                <Clock size={12} />
                Expires in 45m
              </Badge>
            </div>

            <button className="btn-ghost w-full py-4 text-[#dc2626] border-[rgba(239,68,68,0.2)] hover:bg-red-50/50">
              Close Session
            </button>
          </GlassCard>
        </div>

        {/* RIGHT: Live Feed */}
        <div className="lg:col-span-7">
          <GlassCard className="h-full flex flex-col p-0 overflow-hidden">
            <div className="p-6 border-b border-white/50 flex justify-between items-center bg-white/20">
              <div className="flex items-center gap-3">
                <h2 className="text-[16px] font-[700] text-[var(--text-heading)] font-[var(--font-display)] uppercase tracking-wider">Live Attendance</h2>
                <Badge variant="indigo" className="text-[11px]">{session.attendances.length} Checked In</Badge>
              </div>
              <RefreshCw size={14} className="text-[var(--text-muted)] animate-spin" style={{ animationDuration: '10s' }} />
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-0.5 custom-scrollbar min-h-[400px]">
              {session.attendances.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-20 opacity-40">
                  <p className="text-[14px] text-[var(--text-muted)] font-medium flex items-center gap-1">
                    Waiting for students
                    <span className="inline-flex gap-0.5">
                      <span className="animate-bounce">.</span>
                      <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>.</span>
                      <span className="animate-bounce" style={{ animationDelay: '0.4s' }}>.</span>
                    </span>
                  </p>
                </div>
              ) : (
                session.attendances.map((a: any, i: number) => (
                  <div 
                    key={a.id}
                    className="flex items-center justify-between py-3 border-b border-white/40 last:border-0 group transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <Avatar name={a.student.name} avatar={a.student.avatar} size="md" role="STUDENT" />
                      <div>
                        <p className="font-[700] text-[14px] text-[var(--text-heading)]">{a.student.name}</p>
                        <p className="text-[11px] text-[var(--text-secondary)] font-medium">{a.student.email}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6">
                      <div className="text-right flex flex-col items-end">
                        <Badge variant={a.status === 'PRESENT' ? 'emerald' : 'amber'} className="py-0 px-1.5 text-[9px] mb-1">
                          {a.status}
                        </Badge>
                        <span className="text-[12px] font-[var(--font-mono)] text-[var(--text-muted)]">
                          {format(new Date(a.createdAt), 'HH:mm:ss')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}

