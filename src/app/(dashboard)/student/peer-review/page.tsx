"use client"

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  ClipboardCheck, ArrowRight, Loader2, Clock, 
  CheckCircle2, Users, Target, ShieldCheck
} from 'lucide-react'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

export default function StudentPeerReviewPage() {
  const [assignments, setAssignments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/assignments')
      .then(res => res.json())
      .then(data => {
        setAssignments(data.filter((a: any) => a.isPeerReviewed))
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center fu fu-1">
         <Loader2 className="w-12 h-12 text-[var(--accent)] animate-spin mb-4" />
         <p className="text-[14px] font-[700] text-[var(--text-secondary)] uppercase tracking-widest">Loading Tasks...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-10">
      <PageHeader 
        overline="REVIEW" 
        title="Peer Reviews" 
        description="Provide anonymous feedback to help your peers improve while sharpening your own critical thinking."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {assignments.length === 0 ? (
          <GlassCard className="col-span-full p-20 flex flex-col items-center text-center border-dashed border-white/60 fu fu-1">
             <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-6 animate-in zoom-in-50 duration-500">
                <CheckCircle2 size={40} className="text-emerald-500" />
             </div>
             <h3 className="text-[22px] font-[800] text-[var(--text-heading)] font-[var(--font-display)] mb-2">All Reviews Complete!</h3>
             <p className="text-[14px] text-[var(--text-secondary)] font-medium max-w-sm">You have no pending peer review tasks at this time. Great job!</p>
          </GlassCard>
        ) : (
          assignments.map((a, i) => {
            // Mocking progress for now - in real app would fetch per-assignment progress
            const completedCount = 0; 
            const totalRequired = 2;
            const isCompleted = completedCount >= totalRequired;

            return (
              <GlassCard 
                key={a.id}
                className={cn(
                  "p-0 overflow-hidden hover:translate-y-[-4px] transition-all duration-300 fu fu-stagger group",
                  isCompleted && "opacity-75"
                )}
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="flex flex-col h-full">
                   {/* Top Color Strip */}
                   <div className="h-1.5 w-full bg-[var(--grad-primary)] opacity-60" />
                   
                   <div className="p-8 flex flex-col flex-1">
                      <div className="flex justify-between items-start mb-6">
                        <div className="w-12 h-12 bg-white/60 rounded-2xl flex items-center justify-center text-[var(--accent)] shadow-sm font-[var(--font-display)] font-[800] text-[20px]">
                           {i + 1}
                        </div>
                        <Badge variant="indigo" className="py-1 px-3 font-bold">{a.courseId}</Badge>
                      </div>

                      <div className="flex-1">
                        <h3 className="text-[18px] font-[800] text-[var(--text-heading)] mb-2 font-[var(--font-display)] group-hover:text-[var(--accent)] transition-colors">
                           Review for {a.title}
                        </h3>
                        <div className="flex items-center gap-2 text-[var(--text-muted)] text-[12px] font-[700] uppercase tracking-wider mb-8">
                           <Clock size={14} />
                           Due {new Date(a.dueDate).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="pt-6 border-t border-white/40 flex items-center justify-between mt-auto">
                        <div className="space-y-1.5 flex-1 max-w-[120px]">
                           <div className="flex justify-between text-[11px] font-[800] uppercase tracking-widest text-[var(--text-secondary)]">
                              <span>Progress</span>
                              <span>{completedCount}/{totalRequired}</span>
                           </div>
                           <div className="h-1.5 w-full bg-white/50 rounded-full overflow-hidden border border-white/40">
                              <div 
                                className="h-full bg-[var(--grad-primary)] transition-all duration-500"
                                style={{ width: `${(completedCount / totalRequired) * 100}%` }}
                              />
                           </div>
                        </div>

                        {isCompleted ? (
                          <Badge variant="emerald" className="py-2 px-4 rounded-xl gap-2 font-bold">
                             <CheckCircle2 size={14} /> Complete
                          </Badge>
                        ) : (
                          <Link 
                            href={`/student/peer-review/${a.id}`}
                            className="btn-primary py-2 px-6 h-[44px] text-[13px] font-[800] flex items-center gap-2"
                          >
                             Start Review <ArrowRight size={16} />
                          </Link>
                        )}
                      </div>
                   </div>
                </div>
              </GlassCard>
            )
          })
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 fu fu-2">
         <GlassCard className="p-6 flex items-center gap-4 bg-white/20">
            <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
               <ShieldCheck size={20} />
            </div>
            <div>
               <p className="text-[13px] font-[800] text-[var(--text-heading)]">100% Anonymous</p>
               <p className="text-[11px] text-[var(--text-muted)] font-medium">Author never sees your name</p>
            </div>
         </GlassCard>
         <GlassCard className="p-6 flex items-center gap-4 bg-white/20">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
               <Target size={20} />
            </div>
            <div>
               <p className="text-[13px] font-[800] text-[var(--text-heading)]">Constructive Edge</p>
               <p className="text-[11px] text-[var(--text-muted)] font-medium">Focus on helping others grow</p>
            </div>
         </GlassCard>
         <GlassCard className="p-6 flex items-center gap-4 bg-white/20">
            <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
               <Users size={20} />
            </div>
            <div>
               <p className="text-[13px] font-[800] text-[var(--text-heading)]">Community Impact</p>
               <p className="text-[11px] text-[var(--text-muted)] font-medium">Standardize grading fairness</p>
            </div>
         </GlassCard>
      </div>
    </div>
  )
}
