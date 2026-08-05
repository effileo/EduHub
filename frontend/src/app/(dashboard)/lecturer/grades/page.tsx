"use client"

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  Plus, Users, ChevronRight, CheckCircle2, AlertCircle, 
  ChevronDown, BarChart2, Calendar, FileText, ArrowRight
} from 'lucide-react'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'
import Skeleton, { SkeletonCard } from '@/components/ui/Skeleton'

export default function LecturerGradesOverview() {
  const [assignments, setAssignments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedCourses, setExpandedCourses] = useState<Record<string, boolean>>({})

  useEffect(() => {
    fetch('/api/assignments')
      .then(res => res.json())
      .then(data => setAssignments(data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const toggleCourse = (courseId: string) => {
    setExpandedCourses(prev => ({ ...prev, [courseId]: !prev[courseId] }))
  }

  // Group assignments by courseId
  const grouped = assignments.reduce((acc, curr) => {
    if (!acc[curr.courseId]) acc[curr.courseId] = []
    acc[curr.courseId].push(curr)
    return acc
  }, {} as Record<string, any[]>)

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <PageHeader 
          overline="FACULTY" 
          title="Grade Management" 
          description="Review student submissions, manage assignments, and analyze performance."
          className="mb-0"
        />
        
        <button className="btn-primary flex items-center gap-2 px-8 py-3.5 h-[52px] font-[800] fu fu-1 shadow-xl shadow-[rgba(99,102,241,0.2)]">
          <Plus size={20} />
          New Assignment
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4">
          {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
        </div>
      ) : Object.keys(grouped).length === 0 ? (
        <GlassCard className="p-16 text-center border-dashed border-white/10 fu fu-2">
           <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
              <FileText size={40} className="text-[var(--text-muted)] opacity-40" />
           </div>
           <h3 className="text-[18px] font-[700] text-[var(--text-heading)] mb-2">No Assignments Yet</h3>
           <p className="text-[14px] text-[var(--text-secondary)] font-medium max-w-xs mx-auto">Create your first assignment to start tracking student progress and grading.</p>
        </GlassCard>
      ) : (
        <div className="space-y-6">
          {(Object.entries(grouped) as [string, any[]][]).map(([courseId, courseAssignments], i) => {
            const isExpanded = expandedCourses[courseId] || false
            
            return (
              <div key={courseId} className="space-y-4">
                <GlassCard className="p-0 overflow-hidden border-white/10 fu fu-stagger" style={{ animationDelay: `${i * 100}ms` }}>
                  <button 
                    onClick={() => toggleCourse(courseId)}
                    className="w-full flex items-center justify-between p-5 hover:bg-white/5 transition-all text-left"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-[var(--font-mono)] text-[14px] font-[800]">
                        {courseId.slice(0, 2)}
                      </div>
                      <div>
                        <h3 className="text-[16px] font-[800] text-[var(--text-heading)] font-[var(--font-display)]">{courseId}</h3>
                        <p className="text-[12px] text-[var(--text-secondary)] font-medium">{courseAssignments.length} Assignments active</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="hidden sm:flex items-center gap-6 px-8 mr-4 border-r border-white/10">
                         <div className="text-center">
                            <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Active</p>
                            <p className="text-[14px] font-[800] text-[var(--text-heading)]">{courseAssignments.length}</p>
                         </div>
                         <div className="text-center">
                            <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Pending</p>
                            <p className="text-[14px] font-[800] text-amber-500">
                               {courseAssignments.filter(a => a.submissions.some((s:any) => s.score === null)).length}
                            </p>
                         </div>
                      </div>
                      <ChevronDown className={cn("text-[var(--text-muted)] transition-transform duration-300", isExpanded && "rotate-180")} size={20} />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="p-5 pt-0 animate-in slide-in-from-top-2 duration-300">
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {courseAssignments.map(assignment => {
                          const subCount = assignment._count.submissions
                          const gradedSubs = assignment.submissions.filter((s: any) => s.score != null)
                          const avgScore = gradedSubs.length > 0 
                            ? gradedSubs.reduce((acc: number, curr: any) => acc + curr.score, 0) / gradedSubs.length
                            : null
                          
                          const completionRate = Math.round((subCount / 30) * 100) // Assuming 30 students for visualization

                          return (
                            <GlassCard key={assignment.id} className="p-6 bg-white/5 border-white/10 hover:border-[var(--accent)]/30 transition-all group flex flex-col justify-between min-h-[220px]">
                              <div>
                                <div className="flex justify-between items-start mb-4">
                                  <h4 className="text-[15px] font-[800] text-[var(--text-heading)] line-clamp-1">{assignment.title}</h4>
                                  <Badge variant="indigo" className="text-[9px] py-0 px-1.5">{new Date(assignment.dueDate).toLocaleDateString()}</Badge>
                                </div>
                                
                                <div className="space-y-4 mb-6">
                                   <div className="space-y-1.5">
                                      <div className="flex justify-between text-[11px] font-[700] text-[var(--text-secondary)]">
                                         <span>Submissions</span>
                                         <span>{subCount} / 30</span>
                                      </div>
                                      <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden border border-white/10">
                                         <div 
                                          className="h-full bg-[var(--grad-primary)] rounded-full" 
                                          style={{ width: `${completionRate}%` }}
                                         />
                                      </div>
                                   </div>

                                   <div className="flex items-center gap-3">
                                      {avgScore !== null ? (
                                         <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[11px] font-[800]">
                                            <CheckCircle2 size={12} />
                                            AVG: {avgScore.toFixed(1)}/{assignment.maxScore}
                                         </div>
                                      ) : (
                                         <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-600 rounded-lg text-[11px] font-[800]">
                                            <AlertCircle size={12} />
                                            NEEDS GRADING
                                         </div>
                                      )}
                                   </div>
                                </div>
                              </div>

                              <Link href={`/lecturer/grades/${assignment.id}`}>
                                <button className="btn-ghost w-full py-2.5 text-[13px] font-[800] flex items-center justify-center gap-2 group-hover:bg-[var(--accent)] group-hover:text-white group-hover:border-transparent transition-all">
                                  Grade Now <ArrowRight size={16} />
                                </button>
                              </Link>
                            </GlassCard>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </GlassCard>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
