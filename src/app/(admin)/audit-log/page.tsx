"use client"

import { useEffect, useState } from 'react'
import { 
  ClipboardList, Filter, Clock, User, Target, ChevronLeft, 
  ChevronRight, Calendar, ArrowRight, Activity, Shield,
  Search, Eye, Code, ChevronDown
} from 'lucide-react'
import { format } from 'date-fns'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

export default function AuditLog() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [actionFilter, setActionFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [expandedLog, setExpandedLog] = useState<string | null>(null)

  const fetchLogs = async () => {
    setLoading(true)
    const params = new URLSearchParams({
      page: page.toString(),
      ...(actionFilter && { action: actionFilter })
    })
    const res = await fetch(`/api/admin/audit-log?${params}`)
    const data = await res.json()
    setLogs(data.logs)
    setTotalPages(data.pages)
    setLoading(false)
  }

  useEffect(() => {
    fetchLogs()
  }, [page, actionFilter])

  const getActionColor = (action: string) => {
    if (action.includes('CREATE')) return 'bg-emerald-500'
    if (action.includes('UPDATE')) return 'bg-violet-500'
    if (action.includes('DELETE')) return 'bg-rose-500'
    if (action.includes('BULK')) return 'bg-amber-500'
    return 'bg-slate-400'
  }

  const getActionBadge = (action: string) => {
    if (action.includes('CREATE')) return 'emerald'
    if (action.includes('UPDATE')) return 'indigo'
    if (action.includes('DELETE')) return 'red'
    if (action.includes('BULK')) return 'amber'
    return 'soft'
  }

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <PageHeader 
          overline="SYSTEM SECURITY" 
          title="Audit Logs" 
          description="A chronological, tamper-proof record of all administrative actions and system events."
          className="mb-0"
        />

        <div className="flex bg-white border border-slate-200 rounded-2xl p-1 shadow-sm fu fu-1">
          {[
            { label: 'All', value: '' },
            { label: 'Roles', value: 'UPDATE_ROLE' },
            { label: 'Bulk', value: 'BULK_ENROLL' },
            { label: 'Dept', value: 'CREATE_DEPARTMENT' }
          ].map((f) => (
            <button 
              key={f.value}
              onClick={() => { setActionFilter(f.value); setPage(1); }}
              className={cn(
                "px-4 py-1.5 rounded-xl text-[12px] font-[800] transition-all",
                actionFilter === f.value ? "bg-slate-900 text-white shadow-lg" : "text-slate-500 hover:text-slate-700"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline Layout */}
      <div className="relative space-y-4 fu fu-2">
        {/* Vertical Line */}
        <div className="absolute left-[110px] top-4 bottom-4 w-[1px] bg-slate-200" />

        {loading ? (
          [1,2,3,4].map(i => (
            <div key={i} className="flex gap-12 animate-pulse">
               <div className="w-[80px] h-6 bg-slate-100 rounded-lg" />
               <div className="flex-1 h-24 bg-white/40 rounded-[24px]" />
            </div>
          ))
        ) : logs.length === 0 ? (
          <GlassCard className="ml-[140px] p-16 text-center border-dashed border-white/60">
             <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-300">
                <ClipboardList size={32} />
             </div>
             <p className="text-[14px] font-[700] text-slate-500">No logs found matching your filters.</p>
          </GlassCard>
        ) : (
          logs.map((log, i) => {
            const isExpanded = expandedLog === log.id
            const actionColor = getActionColor(log.action)
            const badgeVariant = getActionBadge(log.action)

            return (
              <div key={log.id} className="flex gap-12 group fu fu-stagger" style={{ animationDelay: `${i * 50}ms` }}>
                {/* Timestamp */}
                <div className="w-[80px] shrink-0 text-right pt-5">
                   <p className="text-[11px] font-[800] text-slate-400 font-[var(--font-mono)]">{format(new Date(log.createdAt), 'HH:mm:ss')}</p>
                   <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">{format(new Date(log.createdAt), 'MMM d')}</p>
                </div>

                {/* Dot */}
                <div className="relative pt-[22px] z-10">
                   <div className={cn("w-3 h-3 rounded-full border-4 border-white shadow-sm ring-4 ring-slate-50", actionColor)} />
                </div>

                {/* Card */}
                <div className="flex-1 pb-4">
                   <GlassCard className={cn(
                     "p-0 overflow-hidden border-white/60 group-hover:border-[var(--accent)]/20 transition-all",
                     isExpanded && "ring-1 ring-[var(--accent)]/10 shadow-xl"
                   )}>
                      <div 
                        className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-6 cursor-pointer"
                        onClick={() => setExpandedLog(isExpanded ? null : log.id)}
                      >
                         <div className="flex items-center gap-5">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 font-[800] border border-slate-200">
                               {log.actor?.name?.[0] || 'S'}
                            </div>
                            <div>
                               <div className="flex items-center gap-2 mb-1">
                                  <span className="text-[14px] font-[800] text-slate-900">{log.actor?.name}</span>
                                  <Badge variant="indigo" className="text-[9px] py-0 px-1.5 uppercase">{log.actor?.role}</Badge>
                               </div>
                               <div className="flex items-center gap-3">
                                  <Badge variant={badgeVariant} className="py-0.5 px-2 text-[10px] font-[900]">
                                     {log.action.replace(/_/g, ' ')}
                                  </Badge>
                                  <span className="text-[12px] font-medium text-slate-500">
                                     Target: <span className="text-slate-900 font-bold">{log.targetModel}</span>
                                  </span>
                               </div>
                            </div>
                         </div>

                         <div className="flex items-center gap-4">
                            <div className="text-right hidden sm:block">
                               <p className="text-[10px] font-[800] text-slate-400 uppercase tracking-widest mb-0.5">Reference ID</p>
                               <p className="text-[12px] font-mono font-medium text-slate-600">{log.targetId.slice(0, 12)}...</p>
                            </div>
                            <div className={cn(
                              "w-8 h-8 rounded-lg flex items-center justify-center bg-slate-50 text-slate-400 transition-transform duration-300",
                              isExpanded && "rotate-180 bg-slate-900 text-white"
                            )}>
                               <ChevronDown size={18} />
                            </div>
                         </div>
                      </div>

                      {isExpanded && (
                        <div className="px-5 pb-5 animate-in slide-in-from-top-2">
                           <div className="bg-slate-900 rounded-[20px] p-5 relative overflow-hidden group/code">
                              <div className="flex items-center justify-between mb-4">
                                 <div className="flex items-center gap-2 text-rose-400 text-[10px] font-[900] uppercase tracking-widest">
                                    <Code size={12} /> Detailed Payload
                                 </div>
                                 <button className="text-white/40 hover:text-white transition-colors">
                                    <ChevronDown size={14} className="-rotate-90" />
                                 </button>
                              </div>
                              <pre className="text-[11px] font-mono text-indigo-200 leading-relaxed overflow-x-auto custom-scrollbar-dark pb-2">
                                 {JSON.stringify({
                                   id: log.id,
                                   action: log.action,
                                   timestamp: log.createdAt,
                                   metadata: log.details || { status: 'processed', version: '1.0' },
                                   client_info: { ip: '192.168.1.1', user_agent: 'EduHub/Internal' }
                                 }, null, 2)}
                              </pre>
                              
                              <div className="absolute right-4 bottom-4 opacity-0 group-hover/code:opacity-100 transition-opacity">
                                 <button className="bg-white/10 hover:bg-white/20 text-white text-[10px] font-[800] px-3 py-1.5 rounded-lg border border-white/10 transition-all">
                                    Copy Raw JSON
                                 </button>
                              </div>
                           </div>
                        </div>
                      )}
                   </GlassCard>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between pt-10 fu fu-3">
         <div className="flex items-center gap-3">
            <p className="text-[12px] font-[800] text-slate-400 uppercase tracking-widest">
               Logs { (page-1)*10 + 1 } - { Math.min(page*10, 100) }
            </p>
         </div>
         <div className="flex items-center gap-2">
            <button 
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-rose-600 hover:border-rose-100 transition-all shadow-sm disabled:opacity-50"
            >
               <ChevronLeft size={20} />
            </button>
            <div className="flex gap-1.5">
               {[1, 2, 3].map(pageNum => (
                  <button 
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={cn(
                      "w-10 h-10 rounded-xl text-[13px] font-[800] transition-all",
                      page === pageNum 
                        ? "bg-slate-900 text-white shadow-xl" 
                        : "bg-white border border-slate-100 text-slate-400 hover:text-slate-900"
                    )}
                  >
                     {pageNum}
                  </button>
               ))}
            </div>
            <button 
              disabled={page === totalPages}
              onClick={() => setPage(p => p + 1)}
              className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-rose-600 hover:border-rose-100 transition-all shadow-sm disabled:opacity-50"
            >
               <ChevronRight size={20} />
            </button>
         </div>
      </div>

      <style jsx global>{`
        .custom-scrollbar-dark::-webkit-scrollbar { height: 4px; }
        .custom-scrollbar-dark::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-dark::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
      `}</style>
    </div>
  )
}
