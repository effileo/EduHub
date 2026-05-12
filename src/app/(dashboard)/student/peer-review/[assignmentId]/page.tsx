"use client"

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeft, Download, Send, Loader2, CheckCircle2, 
  AlertCircle, Info, Lock, ChevronRight, FileText,
  User, MessageSquare
} from 'lucide-react'
import Link from 'next/link'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

export default function PeerReviewFormPage({ params }: { params: Promise<{ assignmentId: string }> }) {
  const { assignmentId } = use(params)
  const router = useRouter()

  const [reviews, setReviews] = useState<any[]>([])
  const [activeReviewIdx, setActiveReviewIdx] = useState(0)
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Rubric state
  const [rubricScores, setRubricScores] = useState<Record<string, number>>({
    'Clarity of Thought': 0,
    'Technical Accuracy': 0,
    'Structure & Flow': 0
  })
  const [feedback, setFeedback] = useState('')

  const fetchReviews = async () => {
    try {
      const res = await fetch(`/api/peer-reviews/${assignmentId}`)
      const data = await res.json()
      setReviews(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReviews()
  }, [assignmentId])

  const activeReview = reviews[activeReviewIdx]

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (feedback.length < 50) return
    setIsSubmitting(true)
    
    try {
      await fetch(`/api/peer-reviews/${assignmentId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          peerReviewAssignmentId: activeReview.id,
          rubricScores,
          feedback
        })
      })
      
      if (activeReviewIdx < reviews.length - 1) {
        setActiveReviewIdx(prev => prev + 1)
        setFeedback('')
        setRubricScores({ 'Clarity of Thought': 0, 'Technical Accuracy': 0, 'Structure & Flow': 0 })
      } else {
        router.push('/student/peer-review')
      }
      fetchReviews()
    } catch (err) {
      console.error(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center fu fu-1">
         <Loader2 className="w-12 h-12 text-[var(--accent)] animate-spin mb-4" />
         <p className="text-[14px] font-[700] text-[var(--text-secondary)] uppercase tracking-widest">Loading Submission...</p>
      </div>
    )
  }

  if (reviews.length === 0) return <div className="p-12 text-center text-slate-500">No assigned reviews found.</div>

  const isRequirementMet = feedback.length >= 50

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="flex items-center justify-between mb-8 fu fu-1">
        <Link 
          href="/student/peer-review" 
          className="btn-ghost py-2 px-4 h-auto text-[13px] font-[800] flex items-center gap-2 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Back to Tasks
        </Link>
        <div className="flex gap-2">
           {reviews.map((_, i) => (
             <div 
               key={i} 
               className={cn(
                 "h-1.5 rounded-full transition-all duration-500",
                 i === activeReviewIdx ? "w-10 bg-[var(--accent)]" : reviews[i].completed ? "w-4 bg-[var(--accent-emerald)]" : "w-4 bg-white/40"
               )} 
             />
           ))}
        </div>
      </div>

      <div className="mb-10 fu fu-1">
        <p className="text-[10px] font-[800] text-[var(--text-muted)] uppercase tracking-[0.2em] mb-1">EVALUATION MODE</p>
        <h1 className="text-[32px] font-[800] text-[var(--text-heading)] font-[var(--font-display)] tracking-tight">
          Review {activeReviewIdx + 1} of {reviews.length}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left: Submission Preview */}
        <div className="space-y-6 fu fu-2">
          <GlassCard className="p-0 overflow-hidden border-white/60 shadow-xl">
            <div className="p-6 border-b border-white/40 bg-white/20 flex justify-between items-center">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                     <FileText size={20} />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-[800] text-[var(--text-heading)]">Anonymous Submission #{activeReviewIdx + 1}</h3>
                    <Badge variant="indigo" className="text-[9px] py-0 px-1.5">No Author Info</Badge>
                  </div>
               </div>
               <a 
                href={activeReview.submission.fileUrl} 
                target="_blank" 
                className="btn-ghost p-3 h-auto rounded-xl text-[var(--accent)]"
               >
                <Download size={20} />
               </a>
            </div>

            <div className="p-8 bg-white/10 min-h-[400px]">
               {activeReview.submission.content ? (
                 <div className="prose prose-slate max-w-none">
                    <p className="text-[15px] text-[var(--text-body)] leading-relaxed font-[var(--font-body)]">
                      {activeReview.submission.content}
                    </p>
                 </div>
               ) : (
                 <div className="flex flex-col items-center justify-center h-[400px] text-center space-y-4">
                    <div className="p-5 bg-white/40 rounded-full border border-white/60">
                       <FileText size={40} className="text-[var(--text-muted)] opacity-30" />
                    </div>
                    <p className="text-[14px] text-[var(--text-muted)] font-medium italic">
                      This submission is a file attachment. <br/> Please download it to review.
                    </p>
                    <a 
                      href={activeReview.submission.fileUrl} 
                      target="_blank" 
                      className="btn-primary py-2.5 px-6 h-auto text-[13px] font-[800]"
                    >
                      Download Material
                    </a>
                 </div>
               )}
            </div>

            <div className="p-4 border-t border-white/40 bg-white/20 flex items-center gap-2 justify-center">
               <Lock size={12} className="text-[var(--text-muted)]" />
               <span className="text-[11px] font-[700] text-[var(--text-muted)] uppercase tracking-wider">Identity Protected</span>
            </div>
          </GlassCard>

          <GlassCard className="p-6 bg-[var(--accent)]/5 border-[var(--accent)]/20 flex items-start gap-4">
             <Info size={20} className="text-[var(--accent)] shrink-0 mt-0.5" />
             <p className="text-[13px] text-[var(--text-secondary)] font-medium leading-relaxed">
               Please provide constructive, evidence-based feedback. Avoid personal comments and focus strictly on the rubric criteria.
             </p>
          </GlassCard>
        </div>

        {/* Right: Review Form */}
        <div className="sticky top-[88px] fu fu-3">
          <form onSubmit={handleSubmitReview} className="space-y-6">
            <GlassCard className="p-8 border-white/60 shadow-xl space-y-10">
              <div className="flex items-center justify-between">
                 <h3 className="text-[18px] font-[800] text-[var(--text-heading)] font-[var(--font-display)]">Your Review</h3>
                 <Badge variant="indigo" className="font-black">RUBRIC</Badge>
              </div>
              
              <div className="space-y-8">
                {Object.keys(rubricScores).map(criterion => (
                  <div key={criterion} className="space-y-4 pb-6 border-b border-white/40 last:border-0 last:pb-0">
                    <div className="flex justify-between items-center">
                      <div className="space-y-0.5">
                         <label className="text-[14px] font-[700] text-[var(--text-heading)]">{criterion}</label>
                         <p className="text-[11px] text-[var(--text-muted)] font-medium uppercase tracking-wider">Max 10 Points</p>
                      </div>
                      <span className="text-[24px] font-[900] text-[var(--accent)] font-[var(--font-display)]">
                        {rubricScores[criterion]}
                      </span>
                    </div>
                    
                    <div className="relative group flex items-center gap-4">
                       <input
                        type="range"
                        min="0"
                        max="10"
                        value={rubricScores[criterion]}
                        onChange={(e) => setRubricScores(prev => ({ ...prev, [criterion]: parseInt(e.target.value) }))}
                        className="flex-1 h-1.5 bg-white/60 rounded-full appearance-none cursor-pointer accent-[var(--accent)] focus:outline-none transition-all group-hover:h-2"
                        style={{
                          background: `linear-gradient(to right, var(--accent) ${rubricScores[criterion] * 10}%, rgba(255,255,255,0.6) ${rubricScores[criterion] * 10}%)`
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <label className="text-[14px] font-[700] text-[var(--text-heading)] ml-1">Written Feedback</label>
                  <div className={cn(
                    "text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md transition-colors",
                    isRequirementMet ? "bg-emerald-50 text-emerald-600" : "bg-white/40 text-[var(--text-muted)]"
                  )}>
                    {feedback.length} / 50 min
                  </div>
                </div>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="What did they do well? What could be improved? Be specific..."
                  className="input-glass w-full min-h-[160px] p-5 text-[14px] leading-relaxed resize-none transition-all focus:bg-white"
                  required
                />
              </div>

              <div className="pt-4 space-y-4">
                <div className="flex items-center gap-2 justify-center text-[var(--text-muted)] italic">
                   <Lock size={12} />
                   <span className="text-[11px] font-medium">Your identity will not be revealed to the author.</span>
                </div>
                
                <button
                  type="submit"
                  disabled={isSubmitting || !isRequirementMet}
                  className="w-full btn-primary h-[56px] text-[15px] font-[800] shadow-xl shadow-[rgba(99,102,241,0.2)] flex items-center justify-center gap-2 disabled:opacity-50 disabled:grayscale transition-all"
                >
                  {isSubmitting ? (
                    <Loader2 className="animate-spin" size={20} />
                  ) : (
                    <>
                       {activeReviewIdx < reviews.length - 1 ? 'Save & Next Review' : 'Submit Final Evaluations'}
                       <ChevronRight size={20} />
                    </>
                  )}
                </button>
              </div>
            </GlassCard>
          </form>
        </div>
      </div>
    </div>
  )
}
