"use client"

import { useState, useEffect } from 'react'
import { CheckCircle2, Loader2, AlertTriangle, PieChart as PieChartIcon } from 'lucide-react'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

const MOCK_STATS = [
  { id: 'CS101', course: 'CS101 - Comp Sci', total: 10, attended: 9 },
  { id: 'MATH202', course: 'MATH202 - Calc', total: 12, attended: 8 },
  { id: 'ENG303', course: 'ENG303 - Lit', total: 8, attended: 8 },
]

export default function StudentAttendancePage() {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Animation state for SVG
  const [dashOffset, setDashOffset] = useState(314) // Circumference of r=50 circle

  const totalPossible = MOCK_STATS.reduce((acc, s) => acc + s.total, 0)
  const totalAttended = MOCK_STATS.reduce((acc, s) => acc + s.attended, 0)
  const overallPercentage = Math.round((totalAttended / totalPossible) * 100)

  useEffect(() => {
    // Animate donut on mount
    const targetOffset = 314 - (overallPercentage / 100) * 314
    const timer = setTimeout(() => setDashOffset(targetOffset), 100)
    return () => clearTimeout(timer)
  }, [overallPercentage])

  const handleAttend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (code.length < 6) return
    setLoading(true)
    setError(null)
    
    try {
      const res = await fetch('/api/lab-sessions/attend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      })
      
      if (res.ok) {
        setSuccess(true)
        setTimeout(() => {
          setSuccess(false)
          setCode('')
        }, 3000)
      } else {
        const data = await res.json()
        setError(data.error || 'Invalid session code')
      }
    } catch (err) {
      setError('Connection failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8 pb-20">
      <PageHeader overline="ACADEMIC PRESENCE" title="Attendance Check-in" />

      {/* Check-in Hero */}
      <GlassCard className={cn(
        "fu fu-1 p-12 text-center transition-all duration-700 relative overflow-hidden",
        success ? "bg-[rgba(16,185,129,0.08)] border-[rgba(16,185,129,0.3)]" : "border-white/40"
      )}>
        {success ? (
          <div className="space-y-4 animate-in zoom-in-95 duration-500">
            <div className="w-20 h-20 bg-[var(--accent-emerald)] rounded-full flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(16,185,129,0.4)] scale-110 transition-transform duration-500">
              <CheckCircle2 size={40} className="text-white" />
            </div>
            <div className="space-y-1">
              <h3 className="text-[24px] font-[700] text-[var(--text-heading)] font-[var(--font-display)]">Checked in Successfully!</h3>
              <div className="flex justify-center">
                <Badge variant="emerald" className="px-4 py-1">Lab Entry Verified</Badge>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-[400px] mx-auto space-y-8">
            <div className="space-y-2">
              <h2 className="text-[22px] font-[700] text-[var(--text-heading)] font-[var(--font-display)]">Enter Lab Session Code</h2>
              <p className="text-[14px] text-[var(--text-secondary)] font-medium">Input the 6-digit code shown by your lecturer</p>
            </div>

            <form onSubmit={handleAttend} className="space-y-6">
              <input
                type="text"
                maxLength={6}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase())
                  setError(null)
                }}
                className={cn(
                  "w-full h-[60px] text-center text-[28px] font-[500] font-[var(--font-mono)] tracking-[0.3em] bg-white/40 border-2 rounded-[var(--r-xl)] focus:ring-4 focus:ring-[var(--accent)]/10 focus:border-[var(--accent)] outline-none transition-all uppercase placeholder:text-[var(--text-muted)]/20",
                  error ? "border-red-400/50" : "border-white/60"
                )}
                placeholder="000000"
                required
              />

              {error && (
                <p className="text-[13px] font-[700] text-red-500 animate-in fade-in slide-in-from-top-1">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading || code.length < 6}
                className="btn-primary w-full py-4 text-[16px] font-[700] shadow-[var(--shadow-float)] disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin mx-auto" size={22} /> : 'Check In'}
              </button>
            </form>
          </div>
        )}
      </GlassCard>

      {/* Overview Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-[14px]">
        {/* Left: Overall Ring */}
        <GlassCard className="fu fu-2 p-8 flex flex-col items-center justify-center text-center space-y-6">
          <div className="relative w-[140px] h-[140px]">
            <svg viewBox="0 0 120 120" className="w-full h-full transform -rotate-90">
              <circle cx="60" cy="60" r="50" fill="none" stroke="var(--border-glass)" strokeWidth="10" />
              <circle 
                cx="60" cy="60" r="50" fill="none" 
                stroke="url(#donutGrad)" 
                strokeWidth="10" 
                strokeDasharray="314"
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                className="transition-all duration-[1200ms] ease-out"
              />
              <defs>
                <linearGradient id="donutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--accent)" />
                  <stop offset="100%" stopColor="var(--accent-violet)" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[26px] font-[800] text-[var(--accent)] font-[var(--font-display)] leading-none">{overallPercentage}%</span>
              <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider mt-1">PRESENCE</span>
            </div>
          </div>
          <div className="space-y-1">
            <h4 className="text-[15px] font-[700] text-[var(--text-heading)]">Academic Integrity</h4>
            <p className="text-[13px] text-[var(--text-secondary)] font-medium">
              {totalAttended} of {totalPossible} total sessions attended
            </p>
          </div>
        </GlassCard>

        {/* Right: Per-course Progress */}
        <GlassCard className="fu fu-3 p-8 flex flex-col justify-center space-y-6">
          <div className="space-y-5">
            {MOCK_STATS.map((s, i) => {
              const rate = Math.round((s.attended / s.total) * 100)
              const isAtRisk = rate < 75
              return (
                <div key={s.id} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[13px] font-[700] text-[var(--text-heading)]">{s.course}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-[800] text-[var(--text-secondary)]">{rate}%</span>
                      <Badge variant={isAtRisk ? 'amber' : 'emerald'} className="text-[9px] py-0 px-1.5">
                        {isAtRisk ? <span className="flex items-center gap-1"><AlertTriangle size={8} /> At Risk</span> : 'On Track'}
                      </Badge>
                    </div>
                  </div>
                  <div className="h-[6px] w-full bg-white/40 rounded-full overflow-hidden border border-white/50">
                    <div 
                      className={cn(
                        "h-full rounded-full transition-all duration-1000 ease-out",
                        isAtRisk ? "bg-[var(--grad-amber)]" : "bg-linear-to-r from-[var(--accent)] to-[var(--accent-violet)]"
                      )}
                      style={{ width: `${rate}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </GlassCard>
      </div>
    </div>
  )
}

