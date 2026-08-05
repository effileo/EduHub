"use client"

import { useState, useEffect, use } from 'react'
import Link from 'next/link'
import { 
  Search, Plus, MessageSquare, Loader2, X, ChevronUp, 
  Pin, CheckCircle2, ListFilter, ArrowLeft, Clock, TrendingUp
} from 'lucide-react'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import Avatar from '@/components/ui/Avatar'
import { cn } from '@/lib/utils'
import Skeleton, { SkeletonCard } from '@/components/ui/Skeleton'
import { formatDistanceToNow } from 'date-fns'

export default function CourseDiscussionBoard({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId: rawCourseId } = use(params)
  const courseId = decodeURIComponent(rawCourseId)
  
  const [threads, setThreads] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState<'All' | 'Pinned' | 'Unanswered' | 'Resolved'>('All')
  
  // Drawer State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [newThread, setNewThread] = useState({ title: '', body: '', tags: [] as string[] })
  const [tagInput, setTagInput] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchThreads = async () => {
    try {
      const url = new URL('/api/threads', window.location.origin)
      url.searchParams.set('courseId', courseId)
      if (searchQuery) url.searchParams.set('search', searchQuery)
      
      const res = await fetch(url.toString())
      const data = await res.json()
      setThreads(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchThreads()
    }, 300)
    return () => clearTimeout(timer)
  }, [courseId, searchQuery])

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await fetch('/api/threads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId, ...newThread }),
      })
      setIsDrawerOpen(false)
      setNewThread({ title: '', body: '', tags: [] })
      fetchThreads()
    } catch (err) {
      console.error(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const addTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault()
      if (!newThread.tags.includes(tagInput.trim())) {
        setNewThread(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }))
      }
      setTagInput('')
    }
  }

  const removeTag = (tag: string) => {
    setNewThread(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }))
  }

  const filteredThreads = threads.filter(t => {
    if (filter === 'Pinned') return t.isPinned
    if (filter === 'Resolved') return t.isResolved
    if (filter === 'Unanswered') return t._count?.replies === 0
    return true
  })

  return (
    <div className="flex h-[calc(100vh-100px)] -m-4 overflow-hidden">
      {/* Left Panel */}
      <aside className="w-[280px] glass-deep border-r border-[var(--border-glass)] flex flex-col p-4 overflow-y-auto fu fu-1">
        <div className="flex items-center justify-between mb-6 px-1">
          <h2 className="text-[16px] font-[700] text-[var(--text-heading)] font-[var(--font-display)]">Discussion</h2>
          <button 
            onClick={() => setIsDrawerOpen(true)}
            className="text-[var(--accent)] hover:underline text-[13px] font-[700] flex items-center gap-1"
          >
            <Plus size={14} /> New Thread
          </button>
        </div>

        <div className="space-y-6">
          <div className="space-y-1">
            <p className="px-2 text-[10px] font-[800] text-[var(--text-muted)] uppercase tracking-widest mb-2">Filters</p>
            {[
              { id: 'All', icon: MessageSquare },
              { id: 'Pinned', icon: Pin },
              { id: 'Unanswered', icon: Clock },
              { id: 'Resolved', icon: CheckCircle2 },
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id as any)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium transition-all",
                  filter === f.id 
                    ? "bg-white/10 text-[var(--accent)] shadow-sm font-[700]" 
                    : "text-[var(--text-secondary)] hover:bg-white/5"
                )}
              >
                <f.icon size={16} />
                {f.id}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <p className="px-2 text-[10px] font-[800] text-[var(--text-muted)] uppercase tracking-widest">Search</p>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={14} />
              <input
                type="text"
                placeholder="Find threads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-glass h-[38px] pl-9 text-[13px]"
              />
            </div>
          </div>

          <div className="space-y-3">
            <p className="px-2 text-[10px] font-[800] text-[var(--text-muted)] uppercase tracking-widest">Recent Activity</p>
            <div className="space-y-1">
              {threads.slice(0, 5).map(t => (
                <Link key={t.id} href={`/courses/${courseId}/discussion/${t.id}`}>
                  <div className="px-3 py-2 rounded-xl hover:bg-white/5 transition-all group">
                    <p className="text-[13px] font-medium text-[var(--text-heading)] line-clamp-1 group-hover:text-[var(--accent)] transition-colors">{t.title}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{t._count?.replies || 0} replies</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 overflow-y-auto p-6 custom-scrollbar fu fu-2">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="flex items-center gap-2 mb-6 text-[var(--text-muted)] text-[13px] font-medium">
             <Link href="/student" className="hover:text-[var(--accent)]">Dashboard</Link>
             <span>/</span>
             <Link href={`/courses/${courseId}`} className="hover:text-[var(--accent)]">{courseId}</Link>
             <span>/</span>
             <span className="text-[var(--text-heading)] font-[700]">Community</span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-4">
              {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
            </div>
          ) : filteredThreads.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-[var(--accent)]/5 rounded-full flex items-center justify-center mb-4">
                <MessageSquare size={32} className="text-[var(--accent)] opacity-20" />
              </div>
              <h3 className="text-[18px] font-[700] text-[var(--text-heading)] mb-2">No conversations found</h3>
              <p className="text-[14px] text-[var(--text-secondary)] font-medium mb-6">Be the first to start a conversation in this course.</p>
              <button 
                onClick={() => setIsDrawerOpen(true)}
                className="btn-primary px-8 py-3 h-12"
              >
                Post New Thread
              </button>
            </div>
          ) : (
            <div className="space-y-3 animate-in fade-in duration-500">
              {filteredThreads.map((thread, i) => (
                <Link key={thread.id} href={`/courses/${courseId}/discussion/${thread.id}`}>
                  <GlassCard 
                    className="p-0 overflow-hidden hover:translate-y-[-1px] transition-all duration-300 fu fu-stagger group"
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <div className="p-[18px] px-[22px] flex items-start gap-5">
                      {/* Voting Column */}
                      <div className="flex flex-col items-center gap-1 min-w-[42px] pt-1">
                        <button className="text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors">
                          <ChevronUp size={24} />
                        </button>
                        <span className="text-[14px] font-[700] text-[var(--text-heading)] font-[var(--font-display)]">
                          {thread.upvotes || 0}
                        </span>
                      </div>

                      {/* Content Column */}
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          {thread.isPinned && <Badge variant="amber" className="text-[9px] py-0 px-1.5"><Pin size={10} className="mr-1 fill-current" /> Pinned</Badge>}
                          {thread.isResolved && <Badge variant="emerald" className="text-[9px] py-0 px-1.5"><CheckCircle2 size={10} className="mr-1" /> Resolved</Badge>}
                          <h3 className="text-[16px] font-[700] text-[var(--text-heading)] font-[var(--font-display)] group-hover:text-[var(--accent)] transition-colors duration-200">
                            {thread.title}
                          </h3>
                        </div>
                        <p className="text-[13px] text-[var(--text-secondary)] font-medium line-clamp-2 leading-relaxed">
                          {thread.body}
                        </p>
                        <div className="flex gap-2 flex-wrap pt-1">
                          {['Question', 'Lab'].map(tag => (
                            <span key={tag} className="text-[10px] font-[700] px-2 py-0.5 bg-white/5 border border-white/10 rounded-full text-[var(--text-muted)]">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Info Column */}
                      <div className="hidden sm:flex flex-col items-end gap-3 min-w-[120px]">
                         <div className="flex items-center gap-2">
                            <div className="text-right">
                               <p className="text-[11px] font-[700] text-[var(--text-secondary)] leading-tight">{thread.author.name}</p>
                               <p className="text-[10px] text-[var(--text-muted)] font-medium">
                                 {formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })}
                               </p>
                            </div>
                            <Avatar name={thread.author.name} avatar={thread.author.avatar} size="xs" role="STUDENT" />
                         </div>
                         <div className="flex items-center gap-1.5 text-[var(--text-secondary)] font-[700] text-[12px]">
                            <MessageSquare size={14} className="opacity-40" />
                            {thread._count?.replies || 0}
                         </div>
                      </div>
                    </div>
                  </GlassCard>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* New Thread Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div className="absolute inset-0 bg-[rgba(15,10,40,0.2)] backdrop-blur-[4px] animate-in fade-in duration-300" onClick={() => setIsDrawerOpen(false)} />
          <div className="relative w-full max-w-[480px] bg-white/10 backdrop-blur-3xl border-l border-white shadow-2xl animate-in slide-in-from-right duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] p-8 overflow-y-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-[20px] font-[800] text-[var(--text-heading)] font-[var(--font-display)]">Create Thread</h2>
              <button onClick={() => setIsDrawerOpen(false)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                <X size={20} className="text-[var(--text-muted)]" />
              </button>
            </div>

            <form onSubmit={handleCreateThread} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[13px] font-[700] text-[var(--text-secondary)] ml-1 uppercase tracking-wider">Title</label>
                <input
                  type="text"
                  required
                  value={newThread.title}
                  onChange={e => setNewThread({...newThread, title: e.target.value})}
                  placeholder="What's your question or topic?"
                  className="input-glass h-[52px] px-5 font-[600] text-[16px] text-[var(--text-heading)]"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[13px] font-[700] text-[var(--text-secondary)] ml-1 uppercase tracking-wider">Details</label>
                <textarea
                  required
                  value={newThread.body}
                  onChange={e => setNewThread({...newThread, body: e.target.value})}
                  placeholder="Provide context, code snippets, or specific questions..."
                  className="input-glass min-h-[240px] p-5 leading-relaxed resize-y"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[13px] font-[700] text-[var(--text-secondary)] ml-1 uppercase tracking-wider">Tags</label>
                <div className="space-y-3">
                   <div className="flex flex-wrap gap-2 min-h-[30px]">
                      {newThread.tags.map(tag => (
                        <Badge key={tag} variant="indigo" className="pr-1.5 flex items-center gap-1.5 py-1">
                          {tag}
                          <button onClick={() => removeTag(tag)} className="hover:text-white/60">
                            <X size={12} />
                          </button>
                        </Badge>
                      ))}
                   </div>
                   <input
                    type="text"
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={addTag}
                    placeholder="Type tag and press Enter..."
                    className="input-glass h-[44px] px-5"
                   />
                </div>
              </div>

              <div className="pt-8 flex flex-col gap-3">
                <button 
                  type="submit" 
                  disabled={isSubmitting || !newThread.title.trim()} 
                  className="btn-primary w-full h-[52px] font-[800] text-[15px]"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : 'Post Thread'}
                </button>
                <button 
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  className="btn-ghost w-full h-[52px] font-[800] text-[15px]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx global>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(99,102,241,0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(99,102,241,0.2); }
      `}</style>
    </div>
  )
}
