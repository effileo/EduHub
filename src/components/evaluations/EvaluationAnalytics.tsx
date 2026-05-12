"use client"

import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell 
} from 'recharts'
import { ShieldAlert, Quote, MessageSquare, Star, Zap, Users, BarChart2, PieChart } from 'lucide-react'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

interface EvaluationAnalyticsProps {
  data: any
  courseId: string
}

export default function EvaluationAnalytics({ data, courseId }: EvaluationAnalyticsProps) {
  if (data.protected) {
    return (
      <div className="relative overflow-hidden rounded-[var(--r-3xl)] min-h-[440px] flex flex-col items-center justify-center text-center p-12 fu fu-2">
        <div className="absolute inset-0 bg-white/40 backdrop-blur-md z-10" />
        <div className="relative z-20 max-w-md">
          <div className="w-20 h-20 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse">
            <ShieldAlert size={44} />
          </div>
          <h3 className="text-[26px] font-[800] text-[var(--text-heading)] mb-3 font-[var(--font-display)]">Anonymity Shield Active</h3>
          <p className="text-[15px] text-[var(--text-secondary)] font-medium mb-8 leading-relaxed">
            To protect student identity, analytics are only revealed once a minimum threshold of <span className="text-[var(--accent)] font-bold">5 responses</span> is met.
          </p>
          <div className="inline-flex items-center gap-4 bg-white/60 p-1.5 px-6 rounded-full border border-white/80 shadow-sm">
            <span className="text-[13px] font-[700] text-[var(--text-secondary)] uppercase tracking-wider">Responses</span>
            <div className="h-4 w-px bg-[var(--border-glass)]" />
            <Badge variant="amber" className="font-[800] text-[14px]">{data.count} / 5</Badge>
          </div>
        </div>
      </div>
    )
  }

  const radarData = [
    { subject: 'Content', A: data.averages.Content, fullMark: 5 },
    { subject: 'Delivery', A: data.averages.Delivery, fullMark: 5 },
    { subject: 'Pace', A: data.averages.Pace, fullMark: 5 },
    { subject: 'Materials', A: data.averages.Materials, fullMark: 5 },
    { subject: 'Support', A: data.averages.Support, fullMark: 5 },
  ]

  const barData = Object.entries(data.distribution).map(([score, count]) => ({
    name: `${score}`,
    count: count as number,
  }))

  const getScoreColor = (score: number) => {
    if (score >= 4) return 'text-[var(--accent)]'
    if (score >= 3) return 'text-amber-500'
    return 'text-[#f43f5e]' // coral/red
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* 5 Mini StatCards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 fu fu-1">
        {radarData.map((cat, i) => (
          <GlassCard key={cat.subject} className="p-5 flex flex-col items-center text-center gap-2">
            <p className="text-[10px] font-[800] text-[var(--text-muted)] uppercase tracking-widest">{cat.subject}</p>
            <p className={cn("text-[24px] font-[800] font-[var(--font-display)]", getScoreColor(cat.A))}>
              {cat.A.toFixed(1)}
            </p>
            <p className="text-[10px] font-bold text-[var(--text-muted)]">out of 5.0</p>
          </GlassCard>
        ))}
      </div>

      {/* Radar Chart */}
      <GlassCard className="p-10 fu fu-2">
        <div className="flex flex-col md:flex-row justify-between gap-10">
          <div className="md:w-1/3 flex flex-col justify-center">
            <h3 className="text-[20px] font-[700] text-[var(--text-heading)] font-[var(--font-display)] mb-2">Category Performance</h3>
            <p className="text-[14px] text-[var(--text-secondary)] font-medium mb-8">Visualization of instructional strengths and areas for improvement.</p>
            <div className="p-6 rounded-[var(--r-2xl)] bg-[var(--grad-primary)] text-white shadow-xl">
               <p className="text-[11px] font-[700] opacity-80 uppercase tracking-widest mb-1">Overall Course Score</p>
               <div className="flex items-baseline gap-2">
                  <span className="text-[42px] font-[900]">{data.overallAverage}</span>
                  <span className="text-[18px] opacity-60">/ 5.0</span>
               </div>
            </div>
          </div>
          
          <div className="md:w-2/3 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="rgba(99,102,241,0.1)" />
                <PolarAngleAxis 
                  dataKey="subject" 
                  tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontWeight: 700 }} 
                />
                <PolarRadiusAxis 
                  angle={30} 
                  domain={[0, 5]} 
                  tick={false}
                  axisLine={false}
                />
                <Radar 
                  name="Averages" 
                  dataKey="A" 
                  stroke="var(--accent)" 
                  fill="var(--accent)" 
                  fillOpacity={0.15} 
                  isAnimationActive={true}
                  animationDuration={800}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sentiment GlassCard */}
        <GlassCard className="p-10 fu fu-3">
          <div className="flex items-center gap-3 mb-10">
             <div className="p-2.5 rounded-xl bg-[var(--accent)]/5 text-[var(--accent)]">
                <PieChart size={20} />
             </div>
             <h3 className="text-[18px] font-[700] text-[var(--text-heading)]">Sentiment Analysis</h3>
          </div>
          
          <div className="space-y-8">
            {[
              { label: 'Positive', val: data.sentiment.Positive, color: 'bg-[var(--accent-emerald)]', badge: 'emerald' },
              { label: 'Neutral', val: data.sentiment.Neutral, color: 'bg-[var(--accent)]', badge: 'indigo' },
              { label: 'Negative', val: data.sentiment.Negative, color: 'bg-[#f43f5e]', badge: 'amber' },
            ].map((s) => (
              <div key={s.label} className="space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-[13px] font-[700] text-[var(--text-heading)]">{s.label}</span>
                  <Badge variant={s.badge as any} className="font-bold">{s.val}%</Badge>
                </div>
                <div className="h-2 w-full bg-white/50 rounded-full overflow-hidden border border-white/60">
                   <div 
                    className={cn("h-full rounded-full transition-all duration-1000 ease-out", s.color)}
                    style={{ width: `${s.val}%` }}
                   />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Score Distribution BarChart */}
        <GlassCard className="p-10 fu fu-3">
          <div className="flex items-center gap-3 mb-10">
             <div className="p-2.5 rounded-xl bg-violet-50 text-violet-600">
                <BarChart2 size={20} />
             </div>
             <h3 className="text-[18px] font-[700] text-[var(--text-heading)]">Score Distribution</h3>
          </div>

          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 0, right: 0, left: -40, bottom: 0 }}>
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.4)' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white/80 backdrop-blur-md border border-white p-3 rounded-xl shadow-xl">
                          <p className="text-[11px] font-[800] text-[var(--text-secondary)] uppercase tracking-wider">
                            {payload[0].payload.name} Stars
                          </p>
                          <p className="text-[18px] font-[800] text-[var(--text-heading)]">{payload[0].value} responses</p>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="url(#barGradient)" />
                  ))}
                </Bar>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent)" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-between px-2 mt-4">
             {[1, 2, 3, 4, 5].map(v => (
               <span key={v} className="text-[11px] font-[800] text-[var(--text-muted)]">{v} ★</span>
             ))}
          </div>
        </GlassCard>
      </div>

      {/* Anonymous Feedback Comments */}
      <GlassCard className="p-10 fu fu-4">
        <div className="flex items-center gap-3 mb-10">
           <div className="p-2.5 rounded-xl bg-[var(--accent)]/5 text-[var(--accent)]">
              <MessageSquare size={20} />
           </div>
           <h3 className="text-[18px] font-[700] text-[var(--text-heading)]">Qualitative Feedback</h3>
        </div>

        {data.feedback.length === 0 ? (
          <div className="p-16 text-center bg-white/40 rounded-[var(--r-2xl)] border border-white/60">
             <p className="text-[14px] text-[var(--text-muted)] italic">No written comments provided yet.</p>
          </div>
        ) : (
          <div className="columns-1 md:columns-2 gap-6 space-y-6">
            {data.feedback.map((comment: string, idx: number) => (
              <div key={idx} className="break-inside-avoid fu fu-stagger" style={{ animationDelay: `${idx * 100}ms` }}>
                <GlassCard className="p-6 bg-white/30 border-l-4 border-l-[var(--accent)]">
                  <Quote size={24} className="text-[var(--accent)] opacity-10 mb-2" />
                  <p className="text-[14px] text-[var(--text-secondary)] leading-relaxed italic font-medium font-[var(--font-body)]">
                    "{comment}"
                  </p>
                </GlassCard>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  )
}
