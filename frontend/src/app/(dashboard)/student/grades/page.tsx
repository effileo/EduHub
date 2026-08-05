"use client"

import { useState, useEffect } from 'react'
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  CartesianGrid 
} from 'recharts'
import { 
  GraduationCap, FileText, CheckCircle2, Clock, Upload, 
  Loader2, AlertCircle, ChevronDown, ChevronRight, Calendar,
  ArrowUpRight, TrendingUp, BarChart2
} from 'lucide-react'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

export default function StudentGradesPage() {
  const [assignments, setAssignments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [expandedCourses, setExpandedCourses] = useState<Record<string, boolean>>({})
  
  // Submission modal state
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null)
  const [fileUrl, setFileUrl] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchData = async () => {
    try {
      const userRes = await fetch('/api/auth/me')
      if (userRes.ok) {
        const userData = await userRes.json()
        setUser(userData)
      }
      
      const assignRes = await fetch('/api/assignments')
      const assignData = await assignRes.json()
      setAssignments(assignData)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await fetch(`/api/assignments/${selectedAssignment.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileUrl }),
      })
      setSelectedAssignment(null)
      setFileUrl('')
      fetchData()
    } catch (err) {
      console.error(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const toggleCourse = (courseId: string) => {
    setExpandedCourses(prev => ({ ...prev, [courseId]: !prev[courseId] }))
  }

  const gradedAssignments = assignments.filter(a => a.submissions?.[0]?.score != null)
  const pendingAssignments = assignments.filter(a => !a.submissions?.length || a.submissions[0].score == null)
  
  const upcomingDeadlines = pendingAssignments
    .filter(a => new Date(a.dueDate) > new Date())
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5)

  // Group by course for breakdown
  const groupedByCourse = assignments.reduce((acc, a) => {
    if (!acc[a.courseId]) acc[a.courseId] = []
    acc[a.courseId].push(a)
    return acc
  }, {} as Record<string, any[]>)

  // Trend chart data
  const trendData = gradedAssignments.map(a => {
    const sub = a.submissions[0]
    return {
      name: a.title,
      score: sub.score ? Math.round((sub.score / a.maxScore) * 100) : 0,
      date: new Date(a.dueDate).toLocaleDateString()
    }
  })

  const averageScore = gradedAssignments.length > 0
    ? Math.round(gradedAssignments.reduce((acc, a) => acc + (a.submissions[0].score / a.maxScore), 0) / gradedAssignments.length * 100)
    : 0

  return (
    <div className="space-y-8 pb-12">
      <PageHeader 
        overline="ACADEMIC TRACKER" 
        title="Grade Performance" 
        description="Monitor your academic trajectory, cumulative GPA, and upcoming targets."
      />

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 fu fu-1">
        <GlassCard className="p-6 border-l-4 border-l-[var(--accent-violet)] flex flex-col justify-between min-h-[140px]">
          <div className="flex justify-between items-start">
             <div className="p-2.5 rounded-xl bg-violet-50 text-violet-600">
                <GraduationCap size={20} />
             </div>
             <Badge variant="violet" className="text-[10px]">GPA</Badge>
          </div>
          <div>
            <p className="text-[28px] font-[800] text-[var(--text-heading)] font-[var(--font-display)] leading-none mb-1">
              {user?.gpa ? user.gpa.toFixed(2) : '0.00'}
            </p>
            <p className="text-[12px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Cumulative GPA</p>
          </div>
        </GlassCard>

        <GlassCard className="p-6 border-l-4 border-l-[var(--accent-emerald)] flex flex-col justify-between min-h-[140px]">
          <div className="flex justify-between items-start">
             <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={20} />
             </div>
             <Badge variant="emerald" className="text-[10px]">SUCCESS</Badge>
          </div>
          <div>
            <p className="text-[28px] font-[800] text-[var(--text-heading)] font-[var(--font-display)] leading-none mb-1">
              {gradedAssignments.length}
            </p>
            <p className="text-[12px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Graded Tasks</p>
          </div>
        </GlassCard>

        <GlassCard className="p-6 border-l-4 border-l-[var(--accent-amber)] flex flex-col justify-between min-h-[140px]">
          <div className="flex justify-between items-start">
             <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
                <Clock size={20} />
             </div>
             <Badge variant="amber" className="text-[10px]">ACTION</Badge>
          </div>
          <div>
            <p className="text-[28px] font-[800] text-[var(--text-heading)] font-[var(--font-display)] leading-none mb-1">
              {pendingAssignments.length}
            </p>
            <p className="text-[12px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Pending Items</p>
          </div>
        </GlassCard>

        <GlassCard className="p-6 border-l-4 border-l-[var(--accent)] flex flex-col justify-between min-h-[140px]">
          <div className="flex justify-between items-start">
             <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
                <TrendingUp size={20} />
             </div>
             <Badge variant="indigo" className="text-[10px]">HEALTH</Badge>
          </div>
          <div>
            <p className="text-[28px] font-[800] text-[var(--text-heading)] font-[var(--font-display)] leading-none mb-1">
              {averageScore}%
            </p>
            <p className="text-[12px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Avg. Score</p>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* GPA Trend */}
          <GlassCard className="p-8 fu fu-2">
            <div className="flex justify-between items-end mb-8">
               <div className="space-y-1">
                  <p className="text-[11px] font-[800] text-[var(--text-muted)] uppercase tracking-widest">Performance Trend</p>
                  <h3 className="text-[18px] font-[700] text-[var(--text-heading)] font-[var(--font-display)]">Score Progression</h3>
               </div>
               <div className="flex items-center gap-2 text-[var(--accent-emerald)] text-[13px] font-[700]">
                  <ArrowUpRight size={16} />
                  <span>+2.4% vs last month</span>
               </div>
            </div>

            <div className="h-[240px] w-full">
              {trendData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="var(--accent)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.03)" />
                    <XAxis 
                      dataKey="name" 
                      hide
                    />
                    <YAxis 
                      tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 700 }} 
                      axisLine={false} 
                      tickLine={false} 
                      domain={[0, 100]}
                      ticks={[0, 25, 50, 75, 100]}
                    />
                    <Tooltip 
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="glass-deep p-3 rounded-xl border border-white shadow-xl">
                              <p className="text-[10px] font-[800] text-[var(--text-muted)] uppercase tracking-wider mb-1">{payload[0].payload.date}</p>
                              <p className="text-[13px] font-[800] text-[var(--text-heading)] mb-1 leading-tight">{payload[0].payload.name}</p>
                              <p className="text-[18px] font-[900] text-[var(--accent)]">{payload[0].value}%</p>
                            </div>
                          )
                        }
                        return null
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="score" 
                      stroke="var(--accent)" 
                      strokeWidth={3} 
                      fillOpacity={1} 
                      fill="url(#colorScore)" 
                      dot={{ r: 4, fill: "white", stroke: "var(--accent)", strokeWidth: 2 }}
                      activeDot={{ r: 6, strokeWidth: 0, fill: "var(--accent)" }}
                      isAnimationActive={true}
                      animationDuration={1000}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center bg-white/5 rounded-3xl border border-dashed border-white/10">
                   <p className="text-[14px] font-medium text-[var(--text-muted)]">Awaiting initial grades for trend analysis...</p>
                </div>
              )}
            </div>
          </GlassCard>

          {/* Course Breakdown Accordion */}
          <div className="space-y-4 fu fu-3">
             <div className="flex items-center gap-3 px-1">
                <BarChart2 size={20} className="text-[var(--accent)]" />
                <h3 className="text-[18px] font-[700] text-[var(--text-heading)] font-[var(--font-display)]">By Course</h3>
             </div>
             
             {Object.entries(groupedByCourse).map(([courseId, courseAssigns], i) => {
                const isExpanded = expandedCourses[courseId] || false
                const graded = (courseAssigns as any[]).filter(a => a.submissions?.[0]?.score != null)
                const courseAvg = graded.length > 0 
                  ? Math.round(graded.reduce((acc, a) => acc + (a.submissions[0].score / a.maxScore), 0) / graded.length * 100)
                  : 0
                
                const letterGrade = courseAvg >= 90 ? 'A' : courseAvg >= 80 ? 'B' : courseAvg >= 70 ? 'C' : courseAvg >= 60 ? 'D' : 'F'
                const badgeVariant = letterGrade === 'A' ? 'emerald' : letterGrade === 'B' ? 'indigo' : letterGrade === 'C' ? 'amber' : 'red'

                return (
                  <GlassCard key={courseId} className="p-0 overflow-hidden border-white/10">
                    <button 
                      onClick={() => toggleCourse(courseId)}
                      className="w-full flex items-center justify-between p-5 hover:bg-white/5 transition-all text-left group"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-1 h-10 rounded-full bg-[var(--accent)]" />
                        <div className="min-w-0">
                          <h4 className="text-[15px] font-[700] text-[var(--text-heading)] truncate">{courseId}</h4>
                          <p className="text-[12px] text-[var(--text-secondary)] font-medium">{(courseAssigns as any[]).length} Assignments</p>
                        </div>
                        
                        <div className="hidden md:flex flex-col gap-1.5 flex-1 max-w-[240px] mx-10">
                           <div className="flex justify-between items-end">
                              <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase">Progress</span>
                              <span className="text-[10px] font-bold text-[var(--text-secondary)]">{courseAvg}%</span>
                           </div>
                           <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden border border-white/10">
                              <div 
                                className="h-full bg-[var(--grad-primary)] rounded-full transition-all duration-700 ease-out" 
                                style={{ width: `${courseAvg}%` }}
                              />
                           </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                         <Badge variant={badgeVariant as any} className="w-8 h-8 flex items-center justify-center p-0 rounded-lg text-[14px] font-[900]">{letterGrade}</Badge>
                         <ChevronDown className={cn("text-[var(--text-muted)] transition-transform duration-300", isExpanded && "rotate-180")} size={20} />
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="px-5 pb-5 animate-in slide-in-from-top-2 duration-300">
                        <div className="overflow-x-auto">
                          <table className="w-full text-left">
                            <thead className="text-[10px] font-[800] text-[var(--text-muted)] uppercase tracking-widest border-b border-white/10">
                              <tr>
                                <th className="py-3 px-2">Assignment</th>
                                <th className="py-3 px-2">Due</th>
                                <th className="py-3 px-2">Score</th>
                                <th className="py-3 px-2">Weight</th>
                              </tr>
                            </thead>
                            <tbody className="text-[13px] font-medium text-[var(--text-secondary)]">
                              {(courseAssigns as any[]).map(a => {
                                const sub = a.submissions?.[0]
                                const isGraded = sub?.score != null
                                return (
                                  <tr key={a.id} className="border-b border-white/10 last:border-0 hover:bg-white/5 transition-colors">
                                    <td className="py-4 px-2 font-[700] text-[var(--text-heading)]">{a.title}</td>
                                    <td className="py-4 px-2">{new Date(a.dueDate).toLocaleDateString()}</td>
                                    <td className="py-4 px-2">
                                      {isGraded ? (
                                        <span className="font-[800] text-[var(--text-heading)]">
                                          {sub.score}<span className="opacity-40 font-medium">/{a.maxScore}</span>
                                        </span>
                                      ) : (
                                        <span className="opacity-30">Pending</span>
                                      )}
                                    </td>
                                    <td className="py-4 px-2 font-bold">{a.weight}%</td>
                                  </tr>
                                )
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </GlassCard>
                )
             })}
          </div>
        </div>

        {/* Deadlines Timeline */}
        <div className="lg:col-span-1 space-y-6 fu fu-4">
           <div className="flex items-center gap-3 px-1">
              <Calendar size={20} className="text-[var(--accent)]" />
              <h3 className="text-[18px] font-[700] text-[var(--text-heading)] font-[var(--font-display)]">Deadlines</h3>
           </div>

           <GlassCard className="p-8">
              <div className="relative space-y-10">
                 {/* Vertical line */}
                 <div className="absolute left-[3.5px] top-2 bottom-2 w-px border-l border-dashed border-[rgba(99,102,241,0.2)]" />
                 
                 {upcomingDeadlines.length === 0 ? (
                   <p className="text-[14px] text-[var(--text-muted)] italic text-center">No upcoming deadlines.</p>
                 ) : (
                   upcomingDeadlines.map((a, i) => {
                     const dueDate = new Date(a.dueDate)
                     const now = new Date()
                     const diffDays = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 3600 * 24))
                     const isOverdue = diffDays < 0
                     const isToday = diffDays === 0
                     
                     return (
                       <div key={a.id} className="relative pl-8 fu fu-stagger" style={{ animationDelay: `${i * 100}ms` }}>
                          <div className={cn(
                            "absolute left-0 top-[6px] w-2 h-2 rounded-full ring-4 ring-white shadow-sm z-10",
                            isOverdue ? "bg-[#f43f5e]" : isToday ? "bg-amber-500 animate-pulse" : "bg-[var(--accent)]"
                          )} />
                          
                          <div className="space-y-1.5">
                             <div className="flex justify-between items-start gap-4">
                                <h4 className={cn("text-[14px] font-[700] leading-tight", isOverdue ? "text-[#f43f5e]" : "text-[var(--text-heading)]")}>
                                  {a.title}
                                </h4>
                                {isOverdue ? (
                                  <Badge variant="red" className="text-[9px] py-0.5 px-1.5">Overdue</Badge>
                                ) : isToday ? (
                                  <Badge variant="amber" className="text-[9px] py-0.5 px-1.5">Due Today</Badge>
                                ) : (
                                  <Badge variant="indigo" className="text-[9px] py-0.5 px-1.5">{diffDays}d left</Badge>
                                )}
                             </div>
                             <div className="flex items-center gap-2">
                                <Badge variant="indigo" className="text-[10px] py-0 px-1.5 bg-white/5 border-white/10">{a.courseId}</Badge>
                                <span className="text-[11px] font-medium text-[var(--text-muted)]">{dueDate.toLocaleDateString()}</span>
                             </div>
                          </div>
                       </div>
                     )
                   })
                 )}
              </div>
           </GlassCard>

           <GlassCard className="p-8 bg-[var(--grad-primary)] text-white relative overflow-hidden group">
              <div className="absolute top-[-20px] right-[-20px] w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
              <h4 className="text-[16px] font-[800] mb-2 font-[var(--font-display)]">Academic Tip</h4>
              <p className="text-[13px] opacity-90 leading-relaxed font-medium">
                Focus on <strong>{upcomingDeadlines[0]?.title || 'your studies'}</strong> today. Consistent progression is the key to maintaining your {user?.gpa ? user.gpa.toFixed(2) : '3.5+'} GPA target.
              </p>
           </GlassCard>
        </div>
      </div>

      {/* Submission Modal (Kept functional logic but updated style) */}
      {selectedAssignment && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[rgba(15,10,40,0.15)] backdrop-blur-[4px] animate-in fade-in duration-300" onClick={() => setSelectedAssignment(null)} />
          <GlassCard className="relative w-full max-w-md p-10 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-[var(--accent)]/10 text-[var(--accent)] rounded-[var(--r-xl)] flex items-center justify-center mb-6">
              <Upload size={32} />
            </div>
            <h2 className="text-[22px] font-[700] text-[var(--text-heading)] mb-2 font-[var(--font-display)]">Submit Assignment</h2>
            <p className="text-[14px] text-[var(--text-secondary)] mb-8 font-medium">
              Submitting for <span className="font-[700] text-[var(--text-heading)]">"{selectedAssignment.title}"</span>
            </p>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[13px] font-[700] text-[var(--text-secondary)] ml-1 uppercase tracking-wider">File URL (e.g. Google Drive Link)</label>
                <input
                  type="url"
                  value={fileUrl}
                  onChange={e => setFileUrl(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="input-glass"
                  required
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedAssignment(null)}
                  className="flex-1 btn-ghost py-3 font-[700]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !fileUrl.trim()}
                  className="flex-2 btn-primary py-3 font-[700] flex items-center justify-center"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : 'Submit Now'}
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  )
}
