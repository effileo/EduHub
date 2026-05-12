"use client"

import { useEffect, useState } from 'react'
import { 
  Search, Filter, MoreVertical, Shield, User, GraduationCap, 
  Upload, X, CheckCircle2, AlertCircle, ChevronLeft, ChevronRight,
  Mail, Calendar, ArrowRight, UserPlus, Trash2
} from 'lucide-react'
import { format } from 'date-fns'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

export default function UserManagement() {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false)
  const [bulkFile, setBulkFile] = useState<File | null>(null)
  const [bulkResult, setBulkResult] = useState<any>(null)
  const [isUploading, setIsUploading] = useState(false)

  const fetchUsers = async () => {
    setLoading(true)
    const params = new URLSearchParams({
      query,
      page: page.toString(),
      ...(roleFilter !== 'ALL' && { role: roleFilter })
    })
    const res = await fetch(`/api/admin/users?${params}`)
    const data = await res.json()
    setUsers(data.users)
    setTotalPages(data.pages)
    setLoading(false)
  }

  useEffect(() => {
    fetchUsers()
  }, [page, roleFilter])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    fetchUsers()
  }

  const handleRoleChange = async (userId: string, newRole: string) => {
    if (!confirm(`Are you sure you want to change this user's role to ${newRole}?`)) return
    
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role: newRole })
    })
    
    if (res.ok) fetchUsers()
  }

  const handleBulkUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!bulkFile) return
    
    setIsUploading(true)
    const formData = new FormData()
    formData.append('file', bulkFile)
    
    const res = await fetch('/api/admin/users/bulk-enroll', {
      method: 'POST',
      body: formData
    })
    
    const data = await res.json()
    setBulkResult(data)
    setIsUploading(false)
    fetchUsers()
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <PageHeader 
          overline="INSTITUTIONAL CONTROL" 
          title="User Management" 
          description="Manage permissions, review accounts, and handle high-volume enrollments."
          className="mb-0"
        />
        
        <button 
          onClick={() => setIsBulkModalOpen(true)}
          className="btn-primary flex items-center gap-2 px-8 py-3.5 h-[52px] font-[800] fu fu-1 shadow-xl shadow-[rgba(99,102,241,0.2)]"
        >
          <Upload size={20} />
          Bulk Enroll
        </button>
      </div>

      {/* SEARCH + FILTER ROW */}
      <div className="flex flex-col md:flex-row items-center gap-4 fu fu-2">
         <form onSubmit={handleSearch} className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[var(--accent)] transition-colors" size={20} />
            <input 
              type="text"
              placeholder="Search by name, email, or student ID..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-[var(--accent)]/5 focus:border-[var(--accent)] outline-none font-medium transition-all shadow-sm"
            />
         </form>

         <div className="flex bg-white border border-slate-200 rounded-2xl p-1 shadow-sm">
            {(['ALL', 'STUDENT', 'LECTURER', 'ADMIN'] as const).map((r) => (
              <button 
                key={r}
                onClick={() => { setRoleFilter(r); setPage(1); }}
                className={cn(
                  "px-4 py-1.5 rounded-xl text-[12px] font-[800] transition-all",
                  roleFilter === r ? "bg-[var(--grad-primary)] text-white shadow-md" : "text-slate-500 hover:text-slate-700"
                )}
              >
                {r === 'ALL' ? 'All Roles' : r}
              </button>
            ))}
         </div>
      </div>

      {/* USER TABLE */}
      <GlassCard className="p-0 overflow-hidden border-white/60 fu fu-3">
         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead>
                  <tr className="border-b border-slate-100/50 bg-slate-50/30">
                     <th className="px-8 py-4 text-[10px] font-[900] uppercase tracking-[0.15em] text-slate-400">User Details</th>
                     <th className="px-8 py-4 text-[10px] font-[900] uppercase tracking-[0.15em] text-slate-400">System Role</th>
                     <th className="px-8 py-4 text-[10px] font-[900] uppercase tracking-[0.15em] text-slate-400">Joined Date</th>
                     <th className="px-8 py-4 text-[10px] font-[900] uppercase tracking-[0.15em] text-slate-400 text-right">Actions</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-100/40">
                  {loading ? (
                    [1,2,3,4,5].map(i => (
                      <tr key={i} className="animate-pulse">
                         <td colSpan={4} className="px-8 py-6 h-20 bg-white/10" />
                      </tr>
                    ))
                  ) : users.map((user, i) => (
                    <tr key={user.id} className={cn(
                      "group transition-colors",
                      i % 2 === 0 ? "bg-transparent" : "bg-white/10 hover:bg-[rgba(99,102,241,0.02)]"
                    )}>
                       <td className="px-8 py-5">
                          <div className="flex items-center gap-4">
                             <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 font-[800] border border-slate-200">
                                {user.name?.[0].toUpperCase()}
                             </div>
                             <div>
                                <p className="text-[14px] font-[800] text-slate-900 leading-tight mb-0.5">{user.name}</p>
                                <p className="text-[12px] font-medium text-slate-500 flex items-center gap-1">
                                   <Mail size={12} className="opacity-60" /> {user.email}
                                </p>
                             </div>
                          </div>
                       </td>
                       <td className="px-8 py-5">
                          <RoleBadge role={user.role} />
                       </td>
                       <td className="px-8 py-5">
                          <div className="flex items-center gap-2 text-[13px] font-medium text-slate-500">
                             <Calendar size={14} className="opacity-40" />
                             {format(new Date(user.createdAt), 'MMM d, yyyy')}
                          </div>
                       </td>
                       <td className="px-8 py-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                             <select 
                               onChange={(e) => handleRoleChange(user.id, e.target.value)}
                               value={user.role}
                               className="text-[11px] font-[800] bg-white border border-slate-200 px-3 py-1.5 rounded-lg cursor-pointer outline-none focus:border-[var(--accent)] transition-all shadow-sm"
                             >
                               <option value="STUDENT">Student</option>
                               <option value="LECTURER">Lecturer</option>
                               <option value="ADMIN">Admin</option>
                             </select>
                             <button className="p-2 rounded-lg hover:bg-rose-50 hover:text-rose-600 text-slate-400 transition-all">
                                <Trash2 size={16} />
                             </button>
                          </div>
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>

         {/* PAGINATION */}
         <div className="p-6 bg-slate-50/30 border-t border-slate-100/50 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-[12px] font-[700] text-slate-400 uppercase tracking-widest">
               Page {page} <span className="opacity-50">of</span> {totalPages}
            </p>
            <div className="flex items-center gap-2">
               <button 
                 disabled={page === 1}
                 onClick={() => setPage(p => p - 1)}
                 className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-[var(--accent)] hover:border-[var(--accent)]/30 disabled:opacity-50 transition-all shadow-sm"
               >
                 <ChevronLeft size={20} />
               </button>
               
               <div className="flex gap-1.5">
                  {[...Array(Math.min(5, totalPages))].map((_, i) => {
                    const pageNum = i + 1
                    return (
                      <button 
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        className={cn(
                          "w-10 h-10 rounded-xl text-[13px] font-[800] transition-all",
                          page === pageNum 
                            ? "bg-[var(--grad-primary)] text-white shadow-lg" 
                            : "bg-white border border-slate-100 text-slate-400 hover:text-slate-900"
                        )}
                      >
                        {pageNum}
                      </button>
                    )
                  })}
               </div>

               <button 
                 disabled={page === totalPages}
                 onClick={() => setPage(p => p + 1)}
                 className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-[var(--accent)] hover:border-[var(--accent)]/30 disabled:opacity-50 transition-all shadow-sm"
               >
                 <ChevronRight size={20} />
               </button>
            </div>
         </div>
      </GlassCard>

      {/* Bulk Modal (Redesigned) */}
      {isBulkModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <GlassCard className="w-full max-w-xl p-0 overflow-hidden shadow-2xl border-white/60">
            <div className="p-8 border-b border-slate-100/50 flex justify-between items-center bg-white/40">
              <div>
                <h3 className="text-[22px] font-[900] text-slate-900 font-[var(--font-display)]">Bulk Enrollment</h3>
                <p className="text-[13px] text-slate-500 font-medium">Batch process student IDs and course assignments.</p>
              </div>
              <button onClick={() => { setIsBulkModalOpen(false); setBulkResult(null); }} className="w-10 h-10 rounded-full flex items-center justify-center bg-white border border-slate-200 text-slate-400 hover:text-slate-600 transition-all">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-8">
              {!bulkResult ? (
                <form onSubmit={handleBulkUpload} className="space-y-6">
                  <div className="relative p-12 border-2 border-dashed border-slate-200 rounded-[32px] flex flex-col items-center justify-center text-center group hover:border-[var(--accent)]/50 hover:bg-white/40 transition-all cursor-pointer bg-slate-50/30">
                    <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                       <Upload size={32} className="text-slate-300 group-hover:text-[var(--accent)] transition-all" />
                    </div>
                    <p className="text-slate-900 font-[800] text-[16px] mb-1">Upload Enrollment CSV</p>
                    <p className="text-[12px] text-slate-400 font-medium">Drop your file here or click to browse</p>
                    <input 
                      type="file" 
                      accept=".csv"
                      onChange={(e) => setBulkFile(e.target.files?.[0] || null)}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </div>
                  
                  {bulkFile && (
                    <div className="flex items-center justify-between p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 animate-in slide-in-from-top-2">
                      <div className="flex items-center gap-3">
                         <div className="p-2 bg-white rounded-lg"><Upload size={14} className="text-indigo-600" /></div>
                         <p className="text-[13px] font-[800] text-indigo-700 truncate max-w-[280px]">{bulkFile.name}</p>
                      </div>
                      <button type="button" onClick={() => setBulkFile(null)} className="text-indigo-400 hover:text-indigo-600">
                        <X size={18} />
                      </button>
                    </div>
                  )}

                  <button 
                    type="submit"
                    disabled={!bulkFile || isUploading}
                    className="w-full py-4 bg-[var(--grad-primary)] text-white rounded-2xl font-[900] text-[15px] shadow-xl shadow-indigo-900/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isUploading ? <Loader2 className="animate-spin" size={20} /> : <CheckCircle2 size={20} />}
                    {isUploading ? 'Validating & Processing...' : 'Commit Enrollment'}
                  </button>
                </form>
              ) : (
                <div className="space-y-6 animate-in fade-in zoom-in-95">
                  <div className="flex items-center gap-5 p-6 bg-emerald-50 rounded-[24px] border border-emerald-100">
                    <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm text-emerald-500">
                       <CheckCircle2 size={32} />
                    </div>
                    <div>
                      <p className="text-[18px] font-[900] text-emerald-900 leading-tight">Sync Complete</p>
                      <p className="text-[13px] font-medium text-emerald-700">Database updated with batch data.</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-6 bg-white border border-slate-100 rounded-[24px] text-center">
                      <p className="text-[32px] font-[900] text-slate-900 leading-none mb-2">{bulkResult.created}</p>
                      <p className="text-[10px] font-[900] uppercase tracking-[0.15em] text-slate-400">SUCCESSFUL</p>
                    </div>
                    <div className="p-6 bg-white border border-slate-100 rounded-[24px] text-center">
                      <p className="text-[32px] font-[900] text-slate-900 leading-none mb-2">{bulkResult.skipped}</p>
                      <p className="text-[10px] font-[900] uppercase tracking-[0.15em] text-slate-400">SKIPPED</p>
                    </div>
                  </div>
                  {bulkResult.errors.length > 0 && (
                    <div className="max-h-40 overflow-y-auto p-5 bg-rose-50/50 rounded-[24px] border border-rose-100 space-y-2">
                      <div className="flex items-center gap-2 text-rose-600 mb-2">
                        <AlertCircle size={14} />
                        <span className="text-[10px] font-[900] uppercase tracking-widest">Processing Exceptions</span>
                      </div>
                      {bulkResult.errors.map((err: string, i: number) => (
                        <p key={i} className="text-[12px] text-rose-600 font-medium">• {err}</p>
                      ))}
                    </div>
                  )}
                  <button 
                    onClick={() => { setIsBulkModalOpen(false); setBulkResult(null); }}
                    className="w-full py-4 bg-slate-900 text-white rounded-2xl font-[900] text-[15px] transition-all"
                  >
                    Finish
                  </button>
                </div>
              )}
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  )
}

function RoleBadge({ role }: { role: string }) {
  const styles: any = {
    ADMIN: 'bg-rose-50 text-rose-600 border-rose-100',
    LECTURER: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    STUDENT: 'bg-indigo-50 text-indigo-600 border-indigo-100'
  }
  
  const icons: any = {
    ADMIN: Shield,
    LECTURER: GraduationCap,
    STUDENT: User
  }
  
  const Icon = icons[role] || User

  return (
    <span className={cn(
      "inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-[900] border uppercase tracking-widest transition-all",
      styles[role] || styles.STUDENT
    )}>
      <Icon size={12} />
      {role}
    </span>
  )
}

function Loader2(props: any) {
   return <Activity {...props} />
}
