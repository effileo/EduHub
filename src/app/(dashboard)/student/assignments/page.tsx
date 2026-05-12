"use client"

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  ClipboardList, Clock, CheckCircle2, AlertCircle, 
  ArrowRight, Filter, Search, Download, FileText,
  MessageSquare, UserCheck, Loader2
} from 'lucide-react'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

export default function StudentAssignmentsPage() {
  const [assignments, setAssignments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'SUBMITTED' | 'GRADED'>('ALL')

  useEffect(() => {
    fetch('/api/assignments')
      .then(res => res.json())
      .then(data => setAssignments(data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center fu fu-1">
         <Loader2 className="w-12 h-12 text-[var(--accent)] animate-spin mb-4" />
         <p className="text-[14px] font-[700] text-[var(--text-secondary)] uppercase tracking-widest">Organizing Tasks...</p>
      </div>
    )
  }

  const filteredAssignments = assignments.filter(a => {
    const sub = a.submissions?.[0]
    if (filter === 'PENDING') return !sub
    if (filter === 'SUBMITTED') return sub && sub.score === null
    if (filter === 'GRADED') return sub && sub.score !== null
    return true
  })

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <PageHeader 
          overline="ACADEMIC" 
          title="Assignments" 
          description="Track your course deliverables, submit your work, and review grading feedback."
          className="mb-0"
        />
        
        <div className="flex items-center gap-3 fu fu-1">
           <div className="flex bg-white/40 border border-white/60 rounded-2xl p-1 shadow-sm">
              {(['ALL', 'PENDING', 'GRADED'] as const).map((f) => (
                <button 
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "px-4 py-1.5 rounded-xl text-[12px] font-[800] transition-all",
                    filter === f ? "bg-white text-[var(--text-heading)] shadow-sm" : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                  )}
                >
                  {f}
                </button>
              ))}
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 fu fu-2">
        {filteredAssignments.length === 0 ? (
          <GlassCard className="p-20 text-center border-dashed border-white/60">
             <div className="w-20 h-20 bg-white/40 rounded-full flex items-center justify-center mx-auto mb-6">
                <ClipboardList size={40} className="text-[var(--text-muted)] opacity-40" />
             </div>
             <h3 className="text-[18px] font-[700] text-[var(--text-heading)] mb-2">No Assignments Found</h3>
             <p className="text-[14px] text-[var(--text-secondary)] font-medium max-w-xs mx-auto">There are no assignments matching your current filter.</p>
          </GlassCard>
        ) : (
          filteredAssignments.map((a, i) => {
            const sub = a.submissions?.[0]
            const isDueSoon = !sub && (new Date(a.dueDate).getTime() - new Date().getTime() < 86400000 * 2)
            
            return (
              <GlassCard 
                key={a.id} 
                className={cn(
                  "p-0 overflow-hidden group hover:translate-y-[-2px] transition-all duration-300 fu fu-stagger",
                  sub && "opacity-80"
                )}
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="flex flex-col sm:flex-row items-stretch">
                   {/* Status Strip */}
                   <div className={cn(
                     "w-full sm:w-2 h-2 sm:h-auto transition-all duration-500",
                     sub?.score !== null ? "bg-[var(--accent-emerald)]" : sub ? "bg-indigo-400" : isDueSoon ? "bg-rose-500" : "bg-white/60"
                   )} />
                   
                   <div className="flex-1 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-center gap-5">
                         <div className={cn(
                           "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500",
                           sub ? "bg-white/60 text-[var(--text-muted)]" : "bg-[var(--accent)]/10 text-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-white"
                         )}>
                            <FileText size={24} />
                         </div>
                         <div>
                            <div className="flex items-center gap-2 mb-1">
                               <Badge variant="indigo" className="text-[9px] py-0 px-1.5">{a.courseId}</Badge>
                               {a.isPeerReviewed && <Badge variant="amber" className="text-[9px] py-0 px-1.5 gap-1"><UserCheck size={10} /> PEER REVIEW</Badge>}
                            </div>
                            <h3 className="text-[16px] font-[800] text-[var(--text-heading)] group-hover:text-[var(--accent)] transition-colors">
                               {a.title}
                            </h3>
                         </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-8 md:gap-12">
                         <div className="flex flex-col">
                            <span className="text-[10px] font-[800] text-[var(--text-muted)] uppercase tracking-wider mb-1">Deadline</span>
                            <div className={cn(
                              "flex items-center gap-1.5 text-[13px] font-[700]",
                              isDueSoon ? "text-rose-500" : "text-[var(--text-heading)]"
                            )}>
                               <Clock size={14} />
                               {new Date(a.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </div>
                         </div>

                         <div className="flex flex-col min-w-[100px]">
                            <span className="text-[10px] font-[800] text-[var(--text-muted)] uppercase tracking-wider mb-1">Grading Status</span>
                            {sub?.score !== null ? (
                               <div className="flex items-center gap-2">
                                  <span className="text-[16px] font-[900] text-[var(--accent-emerald)]">{sub.score}<span className="text-[11px] opacity-60">/{a.maxScore}</span></span>
                                  <CheckCircle2 size={14} className="text-emerald-500" />
                               </div>
                            ) : sub ? (
                               <Badge variant="indigo" className="py-0.5 px-2">SUBMITTED</Badge>
                            ) : (
                               <Badge variant={isDueSoon ? 'red' : 'soft'} className="py-0.5 px-2">PENDING</Badge>
                            )}
                         </div>

                         <div className="flex items-center gap-2">
                            {sub ? (
                              <button className="btn-ghost h-10 px-4 text-[12px] font-[800] opacity-60">View Details</button>
                            ) : (
                              <Link href={`/student/assignments/${a.id}`}>
                                <button className="btn-primary h-10 px-6 text-[12px] font-[800] flex items-center gap-2">
                                   Submit Work <ArrowRight size={14} />
                                </button>
                              </Link>
                            )}
                         </div>
                      </div>
                   </div>
                </div>
              </GlassCard>
            )
          })
        )}
      </div>

      {/* Peer Review Callout */}
      {assignments.some(a => a.isPeerReviewed && !a.submissions?.[0]?.peerReviewCompleted) && (
        <GlassCard className="p-6 bg-[var(--grad-primary)] text-white relative overflow-hidden fu fu-3">
           <div className="absolute top-[-20px] right-[-20px] w-40 h-40 bg-white/10 rounded-full blur-3xl" />
           <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                 <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                    <UserCheck size={32} />
                 </div>
                 <div>
                    <h3 className="text-[18px] font-[800] font-[var(--font-display)]">Peer Review Cycle Active</h3>
                    <p className="text-[14px] opacity-90 font-medium">You have pending submissions to review for your classmates.</p>
                 </div>
              </div>
              <Link href="/student/peer-review">
                 <button className="bg-white text-[var(--accent)] px-8 py-3 rounded-xl font-[800] text-[13px] hover:bg-indigo-50 transition-all shadow-xl shadow-indigo-900/20 flex items-center gap-2">
                    Open Review Center <ArrowRight size={16} />
                 </button>
              </Link>
           </div>
        </GlassCard>
      )}
    </div>
  )
}
