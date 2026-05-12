"use client"

import { useState, useEffect } from 'react'
import EvaluationAnalytics from '@/components/evaluations/EvaluationAnalytics'
import { BarChart3, ChevronRight, Loader2, Info } from 'lucide-react'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import { cn } from '@/lib/utils'

export default function LecturerEvaluationsPage() {
  const [courses] = useState([
    { id: 'CS101', label: 'Computer Science 101' },
    { id: 'MATH202', label: 'Calculus II' },
    { id: 'DS301', label: 'Data Structures' },
    { id: 'AI402', label: 'Machine Learning' }
  ])
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null)
  const [analyticsData, setAnalyticsData] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const handleSelectCourse = async (courseId: string) => {
    setSelectedCourse(courseId)
    setLoading(true)
    try {
      const res = await fetch(`/api/evaluations/${courseId}/results`)
      const data = await res.json()
      setAnalyticsData(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8 pb-20">
      <PageHeader 
        overline="ANALYTICS" 
        title="Evaluation Reports" 
        description="Review aggregated, anonymous student feedback across your courses."
      />

      <div className="fu fu-1">
        <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar -mx-4 px-4 mask-fade-right">
          {courses.map(course => (
            <button
              key={course.id}
              onClick={() => handleSelectCourse(course.id)}
              className={cn(
                "whitespace-nowrap px-6 py-2.5 rounded-full font-[700] text-[14px] transition-all duration-300 border",
                selectedCourse === course.id 
                  ? "bg-[var(--grad-primary)] text-white border-transparent shadow-lg shadow-[rgba(99,102,241,0.2)] scale-105" 
                  : "bg-white/40 text-[var(--text-secondary)] border-white/60 hover:bg-white/60"
              )}
            >
              {course.id}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-[400px]">
        {!selectedCourse ? (
          <GlassCard className="h-[400px] flex flex-col items-center justify-center text-center p-12 fu fu-2">
            <div className="w-20 h-20 bg-[var(--accent)]/5 rounded-full flex items-center justify-center mb-6">
              <BarChart3 size={40} className="text-[var(--accent)] opacity-40" />
            </div>
            <h3 className="text-[22px] font-[700] text-[var(--text-heading)] mb-2 font-[var(--font-display)]">Select a Course</h3>
            <p className="text-[14px] text-[var(--text-secondary)] font-medium max-w-sm">Choose a course from the selector above to analyze student feedback and performance metrics.</p>
          </GlassCard>
        ) : loading ? (
          <GlassCard className="h-[400px] flex flex-col items-center justify-center fu fu-2">
            <Loader2 className="w-12 h-12 text-[var(--accent)] animate-spin mb-4" />
            <p className="text-[14px] font-[700] text-[var(--text-secondary)] animate-pulse uppercase tracking-widest">Aggregating responses...</p>
          </GlassCard>
        ) : analyticsData ? (
          <EvaluationAnalytics data={analyticsData} courseId={selectedCourse} />
        ) : (
          <GlassCard className="h-[400px] flex flex-col items-center justify-center text-center p-12 fu fu-2">
            <Info size={40} className="text-[var(--text-muted)] mb-4" />
            <p className="text-[16px] font-bold text-[var(--text-secondary)]">No data available for this course yet.</p>
          </GlassCard>
        )}
      </div>

      <style jsx>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .mask-fade-right { mask-image: linear-gradient(to right, black 85%, transparent 100%); }
      `}</style>
    </div>
  )
}
