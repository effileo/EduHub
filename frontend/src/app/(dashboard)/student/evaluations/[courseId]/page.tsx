"use client"

import { useState, use } from 'react'
import { useRouter } from 'next/navigation'
import { Star, Send, Loader2, Lock, Check, ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import { cn } from '@/lib/utils'

export default function CourseEvaluationFormPage({ params }: { params: Promise<{ courseId: string }> }) {
  const router = useRouter()
  const { courseId } = use(params)
  const [scores, setScores] = useState<Record<string, number>>({
    content: 0,
    delivery: 0,
    pace: 0,
    materials: 0,
    support: 0,
  })
  const [feedback, setFeedback] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [hoveredStars, setHoveredStars] = useState<Record<string, number>>({})

  const categories = [
    { key: 'content', label: 'Course Content', desc: 'Relevance and depth of material', emoji: '📚' },
    { key: 'delivery', label: 'Instruction Delivery', desc: 'Clarity and engagement', emoji: '🎙️' },
    { key: 'pace', label: 'Course Pace', desc: 'Speed and workload distribution', emoji: '⏱️' },
    { key: 'materials', label: 'Learning Materials', desc: 'Quality of slides, readings, labs', emoji: '📁' },
    { key: 'support', label: 'Student Support', desc: 'Availability and helpfulness', emoji: '🤝' },
  ]

  const isComplete = Object.values(scores).every(s => s > 0)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isComplete) return
    
    setIsSubmitting(true)
    try {
      const res = await fetch('/api/evaluations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          courseId, 
          contentScore: scores.content,
          deliveryScore: scores.delivery,
          paceScore: scores.pace,
          materialsScore: scores.materials,
          supportScore: scores.support,
          feedback 
        }),
      })
      if (res.ok) setSubmitted(true)
    } catch (err) {
      console.error(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="relative w-20 h-20 mb-8">
           <div className="absolute inset-0 rounded-full border-4 border-[rgba(16,185,129,0.2)]" />
           <svg className="w-full h-full" viewBox="0 0 80 80">
              <circle 
                cx="40" cy="40" r="38" 
                fill="none" 
                stroke="var(--grad-emerald)" 
                strokeWidth="4" 
                strokeLinecap="round"
                className="animate-[draw-circle_0.6s_ease-out_forwards]"
                style={{ strokeDasharray: 240, strokeDashoffset: 240 }}
              />
           </svg>
           <Check size={40} className="absolute inset-0 m-auto text-[var(--accent-emerald)] animate-[draw-check_0.4s_ease-out_0.6s_forwards] opacity-0" />
        </div>
        <h2 className="text-[32px] font-[800] text-[var(--text-heading)] mb-2 font-[var(--font-display)]">Thank you! 🎉</h2>
        <p className="text-[16px] text-[var(--text-secondary)] mb-10 font-medium">Your anonymous feedback has been recorded.</p>
        <Link href="/student/evaluations">
          <button className="btn-ghost px-8 py-3 font-[700] flex items-center gap-2">
            <ChevronLeft size={18} />
            Back to Evaluations
          </button>
        </Link>
        <style jsx global>{`
          @keyframes draw-circle { to { stroke-dashoffset: 0; } }
          @keyframes draw-check { from { opacity: 0; transform: scale(0.5); } to { opacity: 1; transform: scale(1); } }
        `}</style>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto pb-20">
      <PageHeader 
        overline={`EVALUATION · ${courseId}`} 
        title="Rate this Course" 
        description="Share your experience to help improve future sessions."
      />

      <GlassCard className="p-4 px-5 border-[rgba(99,102,241,0.12)] bg-[rgba(99,102,241,0.04)] mb-8 fu fu-1">
        <div className="flex items-center gap-3">
          <Lock size={18} className="text-[var(--accent)]" />
          <p className="text-[13px] font-medium text-[var(--text-secondary)] font-[var(--font-body)]">
            Responses are fully anonymous and cannot be traced to you.
          </p>
        </div>
      </GlassCard>

      <GlassCard className="p-10 fu fu-2">
        <h2 className="text-[22px] font-[700] text-[var(--text-heading)] font-[var(--font-display)] mb-2">Detailed Feedback</h2>
        <p className="text-[14px] text-[var(--text-secondary)] font-medium mb-10">Select a rating for each category below.</p>

        <form onSubmit={handleSubmit} className="space-y-0">
          {categories.map((cat, idx) => (
            <div key={cat.key} className="py-6 border-b border-white/10 last:border-0">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[18px]">{cat.emoji}</span>
                    <h3 className="text-[15px] font-[700] text-[var(--text-heading)] font-[var(--font-display)]">{cat.label}</h3>
                  </div>
                  <p className="text-[12px] text-[var(--text-secondary)] font-medium max-w-sm">{cat.desc}</p>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <div 
                    className="flex gap-1.5"
                    onMouseLeave={() => setHoveredStars(prev => ({ ...prev, [cat.key]: 0 }))}
                  >
                    {[1, 2, 3, 4, 5].map(val => {
                      const isHovered = (hoveredStars[cat.key] || 0) >= val
                      const isSelected = scores[cat.key] >= val
                      return (
                        <button
                          key={val}
                          type="button"
                          onMouseEnter={() => setHoveredStars(prev => ({ ...prev, [cat.key]: val }))}
                          onClick={() => setScores(prev => ({ ...prev, [cat.key]: val }))}
                          className="p-1 transition-all duration-200 active:scale-90 hover:scale-110"
                        >
                          <Star 
                            size={28} 
                            className={cn(
                              "transition-all duration-300",
                              isHovered || isSelected 
                                ? "fill-[#fbbf24] text-[#fbbf24] drop-shadow-[0_0_8px_rgba(251,191,36,0.4)]" 
                                : "text-[var(--text-muted)] opacity-30"
                            )} 
                          />
                        </button>
                      )
                    })}
                  </div>
                  <div className="h-4">
                    {(hoveredStars[cat.key] || scores[cat.key]) > 0 && (
                      <p className="text-[11px] font-[700] text-[#fbbf24] uppercase tracking-widest animate-in fade-in duration-300">
                        {['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][(hoveredStars[cat.key] || scores[cat.key]) - 1]}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

          <div className="pt-10 space-y-4">
            <div className="flex justify-between items-end px-1">
              <label className="text-[13px] font-[700] text-[var(--text-secondary)] uppercase tracking-wider">Written Feedback</label>
              <span className={cn(
                "text-[11px] font-[700] transition-colors",
                feedback.length >= 50 ? "text-[var(--accent-emerald)]" : "text-[var(--text-muted)]"
              )}>
                {feedback.length} / 500
              </span>
            </div>
            <textarea
              value={feedback}
              onChange={e => setFeedback(e.target.value.slice(0, 500))}
              placeholder="What went well? What could be improved?"
              className="input-glass h-40 resize-none py-4 px-5 leading-relaxed"
            />
          </div>

          <div className="pt-10">
            <button
              type="submit"
              disabled={!isComplete || isSubmitting}
              className="btn-primary w-full h-[56px] font-[800] text-[15px] shadow-xl shadow-[rgba(99,102,241,0.2)] disabled:opacity-40"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-5 h-5 border-2 border-white/10 border-t-white rounded-full animate-spin" />
                  Submitting...
                </div>
              ) : (
                "Submit Anonymous Feedback"
              )}
            </button>
          </div>
        </form>
      </GlassCard>
    </div>
  )
}
