"use client"

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { FileText, ShieldCheck, CheckCircle2, ChevronRight, Lock } from 'lucide-react'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

export default function StudentEvaluationsPage() {
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchCourses = async () => {
    try {
      const res = await fetch('/api/evaluations')
      const data = await res.json()
      setCourses(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCourses()
  }, [])

  return (
    <div className="space-y-6 pb-12">
      <PageHeader 
        overline="FEEDBACK" 
        title="Course Evaluations" 
        description="Anonymous · Your identity is never stored."
      />

      <GlassCard className="p-4 px-5 border-[rgba(99,102,241,0.12)] bg-[rgba(99,102,241,0.04)] mb-8 fu fu-1">
        <div className="flex items-center gap-3">
          <Lock size={18} className="text-[var(--accent)]" />
          <p className="text-[13px] font-medium text-[var(--text-secondary)] font-[var(--font-body)]">
            Responses are fully anonymous and cannot be traced to you.
          </p>
        </div>
      </GlassCard>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => (
            <GlassCard key={i} className="h-32 animate-pulse opacity-50" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courses.map((course, i) => {
            const isSubmitted = course.status === 'Submitted'
            const isClosed = course.status === 'Closed'
            
            return (
              <GlassCard 
                key={course.id} 
                className={cn(
                  "p-0 overflow-hidden fu fu-stagger transition-all duration-300",
                  isSubmitted && "bg-[rgba(16,185,129,0.04)] border-[rgba(16,185,129,0.2)]",
                  isClosed && "opacity-65 grayscale-[0.5]"
                )}
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div 
                  className="h-1.5 w-full" 
                  style={{ background: course.color || 'var(--grad-primary)' }}
                />
                
                <div className="p-[18px] px-[22px] flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[16px] font-[700] text-[var(--text-heading)] font-[var(--font-display)]">
                        {course.courseId}
                      </h3>
                      {isSubmitted && (
                        <Badge variant="emerald" className="py-0.5 px-2">Done ✓</Badge>
                      )}
                      {!isSubmitted && !isClosed && (
                        <Badge variant="amber" className="py-0.5 px-2">Not Started</Badge>
                      )}
                      {isClosed && (
                        <Badge variant="indigo" className="py-0.5 px-2">Closed</Badge>
                      )}
                    </div>
                    <p className="text-[13px] text-[var(--text-secondary)] font-medium font-[var(--font-body)]">
                      {course.lecturerName || 'Department Faculty'}
                    </p>
                  </div>

                  {!isClosed && !isSubmitted && (
                    <Link href={`/student/evaluations/${course.courseId}`}>
                      <button className="btn-primary py-2.5 px-6 text-[13px] font-[700] shadow-md active:scale-95 transition-all">
                        Start Evaluation
                      </button>
                    </Link>
                  )}
                  
                  {isSubmitted && (
                    <button disabled className="btn-ghost py-2.5 px-6 text-[13px] font-[700] opacity-50 cursor-not-allowed">
                      View Response
                    </button>
                  )}
                </div>
              </GlassCard>
            )
          })}
        </div>
      )}
    </div>
  )
}
