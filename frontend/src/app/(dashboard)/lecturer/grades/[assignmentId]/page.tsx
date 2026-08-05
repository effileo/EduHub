"use client"

import { useState, useEffect, use } from 'react'
import Link from 'next/link'
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  CartesianGrid, Cell 
} from 'recharts'
import { 
  ArrowLeft, CheckCircle2, Save, ExternalLink, Loader2, 
  User, MessageSquare, ListFilter, Search, Download, Users, Activity
} from 'lucide-react'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import Avatar from '@/components/ui/Avatar'
import { cn } from '@/lib/utils'

export default function AssignmentGradingPage({ params }: { params: Promise<{ assignmentId: string }> }) {
  const { assignmentId } = use(params)
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  
  // Local state for grading inputs
  const [grades, setGrades] = useState<Record<string, { submissionId?: string, score: string, feedback: string, isSaved?: boolean }>>({})
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const fetchData = async () => {
    try {
      const res = await fetch(`/api/assignments/${assignmentId}`)
      const json = await res.json()
      setData(json)
      
      const initialGrades: any = {}
      json.allStudents.forEach((student: any) => {
        const sub = json.assignment.submissions.find((s: any) => s.studentId === student.id)
        initialGrades[student.id] = {
          submissionId: sub?.id,
          score: sub?.score !== null && sub?.score !== undefined ? String(sub.score) : '',
          feedback: sub?.feedback || '',
          isSaved: true
        }
      })
      setGrades(initialGrades)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [assignmentId])

  const handleGradeChange = (studentId: string, field: 'score' | 'feedback', value: string) => {
    setGrades(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], [field]: value, isSaved: false }
    }))
  }

  const handleSaveAll = async () => {
    setIsSaving(true)
    const updates = Object.entries(grades)
      .filter(([_, data]) => !data.isSaved && data.submissionId && (data.score !== '' || data.feedback !== ''))
      .map(async ([studentId, data]) => {
        const res = await fetch(`/api/assignments/${assignmentId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            submissionId: data.submissionId,
            score: data.score,
            feedback: data.feedback
          })
        })
        if (res.ok) {
           setGrades(prev => ({
             ...prev,
             [studentId]: { ...prev[studentId], isSaved: true }
           }))
        }
        return res
      })

    try {
      await Promise.all(updates)
      setSaveSuccess(true)
      fetchData()
      setTimeout(() => setSaveSuccess(false), 3000)
    } catch (err) {
      console.error(err)
    } finally {
      setIsSaving(false)
    }
  }

  if (loading || !data) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center fu fu-1">
         <Loader2 className="w-12 h-12 text-[var(--accent)] animate-spin mb-4" />
         <p className="text-[14px] font-[700] text-[var(--text-secondary)] uppercase tracking-widest">Loading Submissions...</p>
      </div>
    )
  }

  const { assignment, allStudents } = data

  // Histogram Data
  const scores = assignment.submissions.filter((s: any) => s.score != null).map((s: any) => s.score)
  const binData = [
    { name: '0-20', count: 0, color: '#f43f5e' },
    { name: '21-40', count: 0, color: '#fb923c' },
    { name: '41-60', count: 0, color: '#6366f1' },
    { name: '61-80', count: 0, color: '#8b5cf6' },
    { name: '81-100', count: 0, color: '#10b981' },
  ]
  
  scores.forEach((score: number) => {
    const percent = (score / assignment.maxScore) * 100
    if (percent <= 20) binData[0].count++
    else if (percent <= 40) binData[1].count++
    else if (percent <= 60) binData[2].count++
    else if (percent <= 80) binData[3].count++
    else binData[4].count++
  })

  return (
    <div className="space-y-8 pb-32">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <div className="flex items-start gap-4">
           <Link href="/lecturer/grades">
              <button className="btn-ghost p-3 rounded-2xl">
                 <ArrowLeft size={20} />
              </button>
           </Link>
           <PageHeader 
              overline={`COURSE · ${assignment.courseId}`} 
              title={assignment.title} 
              description={`Due ${new Date(assignment.dueDate).toLocaleDateString()} • Max score: ${assignment.maxScore}`}
              className="mb-0"
           />
        </div>
        
        <div className="flex items-center gap-3 fu fu-1">
           {assignment.isPeerReviewed && (
             <Link href={`/lecturer/grades/${assignmentId}/peer-results`}>
                <button className="btn-ghost px-5 py-2.5 flex items-center gap-2 font-[700] text-[13px] text-amber-600 bg-amber-50 border-amber-100 hover:bg-amber-100 transition-all">
                   <Users size={16} /> Peer Results
                </button>
             </Link>
           )}
           <button className="btn-ghost px-5 py-2.5 flex items-center gap-2 font-[700] text-[13px]">
              <Download size={16} /> Export CSV
           </button>
           <Badge variant="indigo" className="py-2 px-4 font-bold">{allStudents.length} Students</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
           <GlassCard className="p-8 fu fu-2">
              <h3 className="text-[16px] font-[800] text-[var(--text-heading)] mb-6 font-[var(--font-display)]">Grade Distribution</h3>
              <div className="h-[180px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={binData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.03)" />
                    <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 10, fontWeight: 700 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip 
                      cursor={{ fill: 'rgba(255,255,255,0.4)' }}
                      content={({ active, payload }) => {
                        if (active && payload?.length) {
                           return (
                             <div className="glass-deep p-2.5 rounded-xl border border-white shadow-xl">
                               <p className="text-[13px] font-[800] text-[var(--text-heading)]">{payload[0].value} students</p>
                             </div>
                           )
                        }
                        return null
                      }}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {binData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 gap-4">
                 <div className="text-center">
                    <p className="text-[10px] font-[800] text-[var(--text-muted)] uppercase mb-1">Average Score</p>
                    <p className="text-[20px] font-[900] text-[var(--text-heading)]">
                       {scores.length > 0 ? (scores.reduce((a:any, b:any) => a + b, 0) / scores.length).toFixed(1) : '0.0'}
                    </p>
                 </div>
                 <div className="text-center">
                    <p className="text-[10px] font-[800] text-[var(--text-muted)] uppercase mb-1">Highest Score</p>
                    <p className="text-[20px] font-[900] text-[var(--accent-emerald)]">
                       {scores.length > 0 ? Math.max(...scores) : '0'}
                    </p>
                 </div>
              </div>
           </GlassCard>

           <GlassCard className="p-8 fu fu-2">
              <h3 className="text-[16px] font-[800] text-[var(--text-heading)] mb-4 font-[var(--font-display)]">Grading Status</h3>
              <div className="space-y-4">
                 <div className="flex justify-between items-center text-[13px]">
                    <span className="font-medium text-[var(--text-secondary)]">Total Students</span>
                    <span className="font-[800] text-[var(--text-heading)]">{allStudents.length}</span>
                 </div>
                 <div className="flex justify-between items-center text-[13px]">
                    <span className="font-medium text-[var(--text-secondary)]">Submissions</span>
                    <span className="font-[800] text-indigo-600">{assignment.submissions.length}</span>
                 </div>
                 <div className="flex justify-between items-center text-[13px]">
                    <span className="font-medium text-[var(--text-secondary)]">Graded</span>
                    <span className="font-[800] text-emerald-600">{scores.length}</span>
                 </div>
                 <div className="pt-2">
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden border border-white/10">
                       <div 
                        className="h-full bg-[var(--grad-emerald)] rounded-full transition-all duration-700" 
                        style={{ width: `${Math.round((scores.length / allStudents.length) * 100)}%` }}
                       />
                    </div>
                 </div>
              </div>
           </GlassCard>
        </div>

        <div className="lg:col-span-8 fu fu-3">
           <GlassCard className="p-0 overflow-hidden border-white/10">
              <div className="p-6 border-b border-white/10 bg-white/5 flex justify-between items-center">
                 <div className="flex items-center gap-4 flex-1">
                    <div className="relative flex-1 max-w-xs">
                       <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={14} />
                       <input 
                        type="text" 
                        placeholder="Search student..." 
                        className="input-glass h-10 pl-9 text-[13px]"
                       />
                    </div>
                    <button className="btn-ghost h-10 px-4 text-[13px] flex items-center gap-2">
                       <ListFilter size={14} /> Filter
                    </button>
                 </div>
                 {saveSuccess && (
                   <div className="flex items-center gap-2 text-[var(--accent-emerald)] font-bold text-[13px] animate-in fade-in slide-in-from-right-4">
                      <CheckCircle2 size={16} /> Saved Successfully
                   </div>
                 )}
              </div>

              <div className="overflow-x-auto">
                 <table className="w-full text-left border-collapse">
                    <thead className="bg-white/5 sticky top-0 z-20">
                       <tr className="text-[10px] font-[800] text-[var(--text-muted)] uppercase tracking-widest border-b border-white/10">
                          <th className="py-4 px-8">Student</th>
                          <th className="py-4 px-4 text-center">Submission</th>
                          <th className="py-4 px-4 w-32 text-center">Score</th>
                          <th className="py-4 px-8">Feedback</th>
                          <th className="py-4 px-4"></th>
                       </tr>
                    </thead>
                    <tbody className="text-[14px]">
                       {allStudents.map((student: any) => {
                          const sub = assignment.submissions.find((s: any) => s.studentId === student.id)
                          const gState = grades[student.id] || { score: '', feedback: '', isSaved: true }

                          return (
                            <tr key={student.id} className={cn(
                              "border-b border-white/10 transition-colors",
                              !sub && "opacity-60 bg-slate-50/20"
                            )}>
                               <td className="py-4 px-8">
                                  <div className="flex items-center gap-3">
                                     <Avatar name={student.name} avatar={student.avatar} size="sm" role="STUDENT" />
                                     <span className="font-[700] text-[var(--text-heading)]">{student.name}</span>
                                  </div>
                               </td>
                               <td className="py-4 px-4 text-center">
                                  {sub?.fileUrl ? (
                                    <a href={sub.fileUrl} target="_blank" className="btn-ghost py-1.5 px-3 text-[11px] font-[800] inline-flex items-center gap-1.5">
                                       VIEW WORK <ExternalLink size={12} />
                                    </a>
                                  ) : (
                                    <Badge variant="red" className="text-[10px] opacity-60">MISSING</Badge>
                                  )}
                               </td>
                               <td className="py-4 px-4">
                                  <div className="relative group">
                                     <input 
                                      type="number" 
                                      max={assignment.maxScore}
                                      value={gState.score}
                                      onChange={(e) => handleGradeChange(student.id, 'score', e.target.value)}
                                      disabled={!sub}
                                      placeholder="-"
                                      className={cn(
                                        "w-full h-10 bg-white/10 border rounded-xl text-center font-[var(--font-mono)] font-[700] outline-none transition-all",
                                        gState.isSaved ? "border-transparent" : "border-[var(--accent)] bg-white/10 ring-2 ring-[var(--accent)]/10"
                                      )}
                                     />
                                     <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-bold text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity">/{assignment.maxScore}</span>
                                  </div>
                               </td>
                               <td className="py-4 px-8">
                                  <div className="relative">
                                     <MessageSquare className="absolute left-3 top-3 text-[var(--text-muted)] opacity-30" size={14} />
                                     <textarea 
                                      value={gState.feedback}
                                      onChange={(e) => handleGradeChange(student.id, 'feedback', e.target.value)}
                                      disabled={!sub}
                                      rows={1}
                                      className={cn(
                                        "w-full bg-white/5 border rounded-xl py-2 pl-9 pr-4 text-[13px] outline-none transition-all resize-none min-h-[40px] focus:min-h-[80px]",
                                        gState.isSaved ? "border-transparent" : "border-[var(--accent)] bg-white/10"
                                      )}
                                      placeholder="Provide feedback..."
                                     />
                                  </div>
                               </td>
                               <td className="py-4 px-4">
                                  {!gState.isSaved && (
                                     <div className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" title="Unsaved changes" />
                                  )}
                               </td>
                            </tr>
                          )
                       })}
                    </tbody>
                 </table>
              </div>
           </GlassCard>
        </div>
      </div>

      {/* Floating Save All Button */}
      <div className="fixed bottom-10 right-10 z-[60] fu fu-4">
         <button 
          onClick={handleSaveAll}
          disabled={isSaving || Object.values(grades).every(g => g.isSaved)}
          className="btn-primary h-[56px] px-10 rounded-[22px] shadow-2xl flex items-center gap-3 font-[800] group active:scale-95 disabled:opacity-50 disabled:grayscale"
         >
            {isSaving ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Save size={20} className="group-hover:scale-110 transition-transform" />
            )}
            Save All Grades
         </button>
      </div>
    </div>
  )
}
