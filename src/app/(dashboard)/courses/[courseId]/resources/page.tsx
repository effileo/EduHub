"use client"

import { useState, useEffect, use } from 'react'
import { 
  Plus, BookOpen, ChevronRight, Loader2, FolderOpen, 
  ChevronDown, FileText, UploadCloud, Search, Calendar,
  TrendingUp, Layers
} from 'lucide-react'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import ResourceCard from '@/components/resources/ResourceCard'
import FileUploader from '@/components/resources/FileUploader'
import { cn } from '@/lib/utils'

export default function CourseResourcesPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId: rawCourseId } = use(params)
  const courseId = decodeURIComponent(rawCourseId)
  
  const [resources, setResources] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [userRole, setUserRole] = useState<'STUDENT' | 'LECTURER' | null>(null)
  const [expandedWeeks, setExpandedWeeks] = useState<Record<string, boolean>>({})
  
  // UI State
  const [uploadingToWeek, setUploadingToWeek] = useState<number | null | undefined>(undefined)

  const fetchResources = async () => {
    try {
      const res = await fetch(`/api/resources?courseId=${encodeURIComponent(courseId)}`)
      const data = await res.json()
      setResources(data)
      
      const authRes = await fetch('/api/auth/me')
      if (authRes.ok) {
        const userData = await authRes.json()
        setUserRole(userData.dbUser.role)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchResources()
  }, [courseId])

  const handleDelete = async (id: string) => {
    await fetch(`/api/resources/${id}`, { method: 'DELETE' })
    fetchResources()
  }

  const toggleWeek = (weekName: string) => {
    setExpandedWeeks(prev => ({ ...prev, [weekName]: !prev[weekName] }))
  }

  // Group resources by week
  const grouped = resources.reduce((acc, curr) => {
    const w = curr.week === null ? 'General' : `Week ${curr.week}`
    if (!acc[w]) acc[w] = []
    acc[w].push(curr)
    return acc
  }, {} as Record<string, any[]>)

  // Ensure weeks 1-12 are visible for lecturers
  if (userRole === 'LECTURER') {
    for (let i = 1; i <= 12; i++) {
      if (!grouped[`Week ${i}`]) grouped[`Week ${i}`] = []
    }
    if (!grouped['General']) grouped['General'] = []
  }

  const sortedWeeks = (Object.entries(grouped) as [string, any[]][])
    .sort(([a], [b]) => {
      if (a === 'General') return -1
      if (b === 'General') return 1
      return parseInt(a.replace('Week ', '')) - parseInt(b.replace('Week ', ''))
    })

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center fu fu-1">
         <Loader2 className="w-12 h-12 text-[var(--accent)] animate-spin mb-4" />
         <p className="text-[14px] font-[700] text-[var(--text-secondary)] uppercase tracking-widest">Organizing Library...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-32">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <PageHeader 
          overline="KNOWLEDGE BASE" 
          title="Course Materials" 
          description={`Access academic resources, lecture notes, and assignments for ${courseId}.`}
          className="mb-0"
        />
        
        {userRole === 'LECTURER' && (
          <button 
            onClick={() => setUploadingToWeek(null)}
            className="btn-primary flex items-center gap-2 px-8 py-3.5 h-[52px] font-[800] fu fu-1"
          >
            <UploadCloud size={20} />
            Upload Resource
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4 fu fu-2">
          {sortedWeeks.map(([weekName, weekResources], i) => {
            const isExpanded = expandedWeeks[weekName] ?? true
            const weekNum = weekName === 'General' ? null : parseInt(weekName.replace('Week ', ''))
            
            return (
              <div key={weekName} className="space-y-2">
                <button 
                  onClick={() => toggleWeek(weekName)}
                  className="w-full flex items-center justify-between p-4 px-2 hover:bg-white/40 rounded-2xl transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center font-[var(--font-mono)] text-[14px] font-[800] transition-colors",
                      weekName === 'General' ? "bg-indigo-50 text-indigo-600" : "bg-white/60 text-[var(--text-muted)] group-hover:text-[var(--accent)]"
                    )}>
                      {weekName === 'General' ? 'G' : weekName.split(' ')[1]}
                    </div>
                    <div className="text-left">
                       <h3 className="text-[16px] font-[800] text-[var(--text-heading)] font-[var(--font-display)]">
                         {weekName}
                       </h3>
                       <p className="text-[12px] text-[var(--text-muted)] font-medium">Core Concepts & Materials</p>
                    </div>
                    <Badge variant="indigo" className="ml-2 py-0 px-2 text-[10px]">{weekResources.length}</Badge>
                  </div>
                  
                  <div className="flex items-center gap-4">
                     {userRole === 'LECTURER' && (
                       <button 
                        onClick={(e) => { e.stopPropagation(); setUploadingToWeek(weekNum); }}
                        className="opacity-0 group-hover:opacity-100 p-2 hover:bg-white rounded-lg text-[var(--accent)] transition-all"
                       >
                         <Plus size={18} />
                       </button>
                     )}
                     <ChevronDown className={cn("text-[var(--text-muted)] transition-transform duration-300", isExpanded && "rotate-180")} size={20} />
                  </div>
                </button>

                <div className="h-px w-full bg-gradient-to-r from-[var(--accent)] to-transparent opacity-[0.15]" />

                {isExpanded && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 pt-4 pb-8 animate-in slide-in-from-top-2 duration-300">
                    {weekResources.length > 0 ? (
                      weekResources.map(resource => (
                        <ResourceCard 
                          key={resource.id} 
                          resource={resource} 
                          isLecturer={userRole === 'LECTURER'}
                          onDelete={handleDelete}
                          onUpdate={fetchResources}
                        />
                      ))
                    ) : (
                      <div className="col-span-full border-2 border-dashed border-white/40 rounded-[28px] p-10 flex flex-col items-center justify-center text-center">
                        <FolderOpen size={32} className="text-[var(--text-muted)] opacity-20 mb-3" />
                        <p className="text-[14px] text-[var(--text-muted)] font-medium italic">
                          {userRole === 'LECTURER' ? 'Drop materials here to organize your course library' : 'No materials posted yet for this period'}
                        </p>
                        {userRole === 'LECTURER' && (
                          <button 
                            onClick={() => setUploadingToWeek(weekNum)}
                            className="text-[var(--accent)] font-[700] text-[13px] mt-2 hover:underline"
                          >
                            Upload the first resource →
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="lg:col-span-4 space-y-6 fu fu-3">
           <GlassCard className="p-8">
              <h3 className="text-[17px] font-[800] text-[var(--text-heading)] mb-6 font-[var(--font-display)]">Knowledge Hub Stats</h3>
              <div className="space-y-6">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                       <FileText size={24} />
                    </div>
                    <div>
                       <p className="text-[12px] font-[800] text-[var(--text-muted)] uppercase">Total Files</p>
                       <p className="text-[20px] font-[900] text-[var(--text-heading)]">{resources.length}</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                       <Layers size={24} />
                    </div>
                    <div>
                       <p className="text-[12px] font-[800] text-[var(--text-muted)] uppercase">Active Weeks</p>
                       <p className="text-[20px] font-[900] text-[var(--text-heading)]">
                         {Object.keys(grouped).filter(k => grouped[k].length > 0).length}
                       </p>
                    </div>
                 </div>
              </div>
           </GlassCard>

           <GlassCard className="p-8 bg-[var(--grad-primary)] text-white relative overflow-hidden">
              <div className="absolute top-[-20px] right-[-20px] w-32 h-32 bg-white/10 rounded-full blur-3xl" />
              <h4 className="text-[16px] font-[800] mb-2 font-[var(--font-display)]">Weekly Target</h4>
              <p className="text-[13px] opacity-90 leading-relaxed font-medium">
                Ensure you've reviewed all materials for <strong>Week {Math.max(1, resources.filter(r => r.week).length)}</strong> before the upcoming seminar.
              </p>
           </GlassCard>
        </div>
      </div>

      {/* Upload Drawer Style Overlay */}
      {uploadingToWeek !== undefined && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div className="absolute inset-0 bg-[rgba(15,10,40,0.2)] backdrop-blur-[4px] animate-in fade-in duration-300" onClick={() => setUploadingToWeek(undefined)} />
          <div className="relative w-full max-w-[440px] bg-white/80 backdrop-blur-3xl border-l border-white shadow-2xl animate-in slide-in-from-right duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] p-0 overflow-y-auto">
            <FileUploader 
              courseId={courseId}
              week={uploadingToWeek}
              onCancel={() => setUploadingToWeek(undefined)}
              onComplete={() => {
                setUploadingToWeek(undefined)
                fetchResources()
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
