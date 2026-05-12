"use client"

import { useState, useEffect, use } from 'react'
import { 
  ArrowLeft, Users, AlertCircle, TrendingUp, 
  ShieldCheck, Loader2, MoreHorizontal, User,
  Filter, Download, ChevronRight, Info
} from 'lucide-react'
import Link from 'next/link'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import Avatar from '@/components/ui/Avatar'
import { cn } from '@/lib/utils'

export default function PeerReviewResultsPage({ params }: { params: Promise<{ assignmentId: string }> }) {
  const { assignmentId } = use(params)
  
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/peer-reviews/${assignmentId}/results`)
      .then(res => res.json())
      .then(data => setResults(data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [assignmentId])

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center fu fu-1">
         <Loader2 className="w-12 h-12 text-[var(--accent)] animate-spin mb-4" />
         <p className="text-[14px] font-[700] text-[var(--text-secondary)] uppercase tracking-widest">Analyzing Results...</p>
      </div>
    )
  }

  const completionRate = results.length > 0 
    ? Math.round((results.filter(r => r.count > 0).length / results.length) * 100) 
    : 0;

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <div className="flex items-center gap-4 fu fu-1">
           <Link href={`/lecturer/grades`} className="btn-ghost p-3 h-auto rounded-xl">
             <ArrowLeft size={20} />
           </Link>
           <PageHeader 
            overline="ANALYTICS" 
            title="Peer Review Results" 
            description="Aggregated performance data, outlier detection, and student feedback distribution."
            className="mb-0"
           />
        </div>
        <div className="flex gap-3 fu fu-1">
           <button className="btn-ghost px-5 h-[48px] text-[13px] font-[800] flex items-center gap-2">
              <Download size={18} /> Export Data
           </button>
           <button className="btn-primary px-6 h-[48px] text-[13px] font-[800]">
              Release Grades
           </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 fu fu-2">
         <GlassCard className="p-8 flex items-center gap-6">
            <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
               <Users size={28} />
            </div>
            <div>
               <p className="text-[11px] font-[800] text-[var(--text-muted)] uppercase tracking-widest mb-0.5">Participants</p>
               <p className="text-[28px] font-[900] text-[var(--text-heading)] font-[var(--font-display)]">{results.length}</p>
            </div>
         </GlassCard>

         <GlassCard className="p-8 flex items-center gap-6">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
               <TrendingUp size={28} />
            </div>
            <div>
               <p className="text-[11px] font-[800] text-[var(--text-muted)] uppercase tracking-widest mb-0.5">Completion</p>
               <div className="flex items-end gap-2">
                  <p className="text-[28px] font-[900] text-[var(--text-heading)] font-[var(--font-display)]">{completionRate}%</p>
                  <span className="text-[12px] text-emerald-500 font-bold mb-2">Target 90%+</span>
               </div>
            </div>
         </GlassCard>

         <GlassCard className="p-8 bg-[var(--grad-primary)] text-white relative overflow-hidden group">
            <div className="absolute top-[-20px] right-[-20px] w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-all duration-700" />
            <div className="relative z-10 flex items-center gap-6">
               <div className="w-14 h-14 bg-white/20 text-white rounded-2xl flex items-center justify-center">
                  <ShieldCheck size={28} />
               </div>
               <div>
                  <p className="text-[11px] font-[800] opacity-80 uppercase tracking-widest mb-0.5">Outlier Detection</p>
                  <p className="text-[18px] font-[900] font-[var(--font-display)]">Active (IQR 1.5x)</p>
               </div>
            </div>
         </GlassCard>
      </div>

      {/* Main Table */}
      <GlassCard className="p-0 overflow-hidden border-white/60 shadow-xl fu fu-3">
         <div className="p-8 border-b border-white/40 bg-white/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <h2 className="text-[18px] font-[800] text-[var(--text-heading)] font-[var(--font-display)]">Student Performance Distribution</h2>
            <div className="flex items-center gap-2">
               <div className="relative">
                  <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input 
                    type="text" 
                    placeholder="Search student..." 
                    className="input-glass pl-9 pr-4 py-2 h-[40px] w-[220px] text-[13px] font-medium"
                  />
               </div>
            </div>
         </div>

         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead>
                  <tr className="bg-white/10 text-[var(--text-muted)] font-[800] text-[10px] uppercase tracking-[0.2em] border-b border-white/40">
                     <th className="p-6 pl-10">Student Profile</th>
                     <th className="p-6 text-center">Avg Peer Score</th>
                     <th className="p-6 text-center">Reviews</th>
                     <th className="p-6 text-center">Outliers</th>
                     <th className="p-6 text-center">Auto-Exclude</th>
                     <th className="p-6 pr-10 text-right">Details</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-white/40">
                  {results.map((res, idx) => (
                    <tr 
                      key={idx} 
                      className={cn(
                        "hover:bg-white/40 transition-all group",
                        res.outliers > 0 && "bg-amber-50/20"
                      )}
                    >
                       <td className="p-6 pl-10">
                          <div className="flex items-center gap-4">
                             <Avatar 
                              name={res.student.name} 
                              avatar={res.student.avatar} 
                              size="md" 
                              className="border-2 border-white shadow-sm group-hover:scale-105 transition-transform" 
                             />
                             <div className="flex flex-col">
                                <span className="font-[800] text-[var(--text-heading)] group-hover:text-[var(--accent)] transition-colors">{res.student.name}</span>
                                <span className="text-[11px] font-medium text-[var(--text-muted)]">ID: {res.student.id.slice(-6).toUpperCase()}</span>
                             </div>
                          </div>
                       </td>
                       <td className="p-6 text-center">
                          {res.avgScore !== null ? (
                             <div className="flex flex-col items-center gap-1">
                                <span className="text-[18px] font-[900] text-[var(--text-heading)]">{res.avgScore}</span>
                                <Badge 
                                  variant={res.avgScore >= 80 ? 'emerald' : res.avgScore >= 60 ? 'indigo' : 'red'} 
                                  className="text-[9px] py-0 px-1.5"
                                >
                                   {res.avgScore >= 80 ? 'EXCEPTIONAL' : res.avgScore >= 60 ? 'STABLE' : 'LOW PERFORMANCE'}
                                </Badge>
                             </div>
                          ) : (
                             <span className="text-[var(--text-muted)] italic text-[13px]">No Data</span>
                          )}
                       </td>
                       <td className="p-6 text-center">
                          <div className="flex flex-col items-center">
                             <span className="font-[800] text-[15px]">{res.count} received</span>
                             <div className="flex gap-0.5 mt-1">
                                {[...Array(3)].map((_, i) => (
                                   <div key={i} className={cn("w-1.5 h-1.5 rounded-full", i < res.count ? "bg-[var(--accent)]" : "bg-white/60")} />
                                ))}
                             </div>
                          </div>
                       </td>
                       <td className="p-6 text-center">
                          {res.outliers > 0 ? (
                             <div className="flex items-center justify-center gap-1.5">
                                <Badge variant="amber" className="gap-1 px-2.5 py-1 font-black">
                                   <AlertCircle size={12} /> {res.outliers} Found
                                </Badge>
                             </div>
                          ) : (
                             <span className="text-[var(--text-muted)] opacity-30 text-[20px] font-black">—</span>
                          )}
                       </td>
                       <td className="p-6 text-center">
                          <div className="flex justify-center">
                             <button className={cn(
                               "w-12 h-6 rounded-full p-1 transition-all duration-300 relative",
                               res.outliers > 0 ? "bg-[var(--grad-amber)]" : "bg-white/60"
                             )}>
                                <div className={cn(
                                  "w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-300",
                                  res.outliers > 0 ? "translate-x-6" : "translate-x-0"
                                )} />
                             </button>
                          </div>
                       </td>
                       <td className="p-6 pr-10 text-right">
                          <button className="btn-ghost p-2.5 h-auto rounded-xl hover:bg-white">
                             <MoreHorizontal size={20} className="text-[var(--text-muted)]" />
                          </button>
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>
         
         <div className="p-6 bg-white/10 border-t border-white/40 flex items-center gap-2 justify-center text-[var(--text-muted)] text-[12px] font-medium">
            <Info size={14} />
            Outliers are automatically flagged when a review score deviates by more than 1.5x IQR from the average.
         </div>
      </GlassCard>
    </div>
  )
}
