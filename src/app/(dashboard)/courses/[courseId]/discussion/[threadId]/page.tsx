"use client"

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  ChevronLeft, CheckCircle2, Pin, MessageSquare, 
  ChevronUp, Send, Loader2, User, ThumbsUp, MoreVertical,
  Flag, Share2
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import Avatar from '@/components/ui/Avatar'
import { cn } from '@/lib/utils'

export default function ThreadDetailPage({ params }: { params: Promise<{ courseId: string, threadId: string }> }) {
  const router = useRouter()
  const { courseId: rawCourseId, threadId } = use(params)
  const courseId = decodeURIComponent(rawCourseId)

  const [thread, setThread] = useState<any>(null)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  
  // Reply input state
  const [newReply, setNewReply] = useState('')
  const [isReplying, setIsReplying] = useState(false)
  const [isInputFocused, setIsInputFocused] = useState(false)

  const fetchData = async () => {
    try {
      const userRes = await fetch('/api/auth/me')
      if (userRes.ok) setCurrentUser(await userRes.json())

      const res = await fetch(`/api/threads/${threadId}`)
      if (res.ok) setThread(await res.json())
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [threadId])

  const handleTogglePin = async () => {
    await fetch(`/api/threads/${threadId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPinned: !thread.isPinned })
    })
    fetchData()
  }

  const handleToggleResolve = async () => {
    await fetch(`/api/threads/${threadId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isResolved: !thread.isResolved })
    })
    fetchData()
  }

  const handleUpvote = async (replyId: string) => {
    await fetch(`/api/threads/${threadId}/replies/${replyId}/upvote`, { method: 'POST' })
    fetchData()
  }

  const handleAcceptAnswer = async (replyId: string) => {
    await fetch(`/api/threads/${threadId}/replies/${replyId}/accept`, { method: 'PATCH' })
    fetchData()
  }

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newReply.trim()) return
    setIsReplying(true)
    try {
      await fetch(`/api/threads/${threadId}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: newReply })
      })
      setNewReply('')
      fetchData()
    } catch (err) {
      console.error(err)
    } finally {
      setIsReplying(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center fu fu-1">
         <Loader2 className="w-12 h-12 text-[var(--accent)] animate-spin mb-4" />
         <p className="text-[14px] font-[700] text-[var(--text-secondary)] uppercase tracking-widest">Loading Thread...</p>
      </div>
    )
  }

  if (!thread) return <div className="p-12 text-center text-slate-500">Thread not found</div>

  const isOP = currentUser?.id === thread.authorId
  const isLecturer = currentUser?.dbUser?.role === 'LECTURER'
  const canModerate = isOP || isLecturer
  
  const acceptedAnswer = thread.replies.find((r: any) => r.isAcceptedAnswer)
  const otherReplies = thread.replies.filter((r: any) => !r.isAcceptedAnswer)

  return (
    <div className="max-w-4xl mx-auto pb-32">
      <Link 
        href={`/courses/${courseId}/discussion`} 
        className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--accent)] font-[700] text-[13px] mb-8 transition-all group"
      >
        <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        Back to Discussions
      </Link>

      {/* Original Post */}
      <GlassCard className={cn(
        "p-8 border-white/60 fu fu-1 shadow-xl",
        thread.isPinned && "border-l-4 border-l-[var(--accent-amber)]"
      )}>
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-4">
             <Avatar name={thread.author.name} avatar={thread.author.avatar} size="lg" role="STUDENT" />
             <div>
                <div className="flex items-center gap-2">
                   <p className="text-[16px] font-[800] text-[var(--text-heading)] font-[var(--font-display)]">{thread.author.name}</p>
                   {thread.author.role === 'LECTURER' && <Badge variant="violet" className="text-[9px] py-0 px-1.5">Staff</Badge>}
                </div>
                <p className="text-[13px] text-[var(--text-muted)] font-medium">
                  Asked {formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })}
                </p>
             </div>
          </div>
          <div className="flex gap-2">
             {canModerate && (
               <>
                 <button 
                  onClick={handleTogglePin}
                  className={cn(
                    "btn-ghost p-2 rounded-xl transition-all",
                    thread.isPinned ? "text-amber-500 bg-amber-50" : "text-[var(--text-muted)]"
                  )}
                  title="Toggle Pin"
                 >
                   <Pin size={18} className={thread.isPinned ? "fill-current" : ""} />
                 </button>
                 <button 
                  onClick={handleToggleResolve}
                  className={cn(
                    "btn-ghost p-2 rounded-xl transition-all",
                    thread.isResolved ? "text-emerald-500 bg-emerald-50" : "text-[var(--text-muted)]"
                  )}
                  title="Toggle Resolve"
                 >
                   <CheckCircle2 size={18} />
                 </button>
               </>
             )}
             <button className="btn-ghost p-2 text-[var(--text-muted)] rounded-xl">
                <Share2 size={18} />
             </button>
          </div>
        </div>

        <div className="space-y-4">
           <div className="flex items-center gap-2">
              {thread.isResolved && <Badge variant="emerald" className="text-[10px] font-bold">Resolved ✓</Badge>}
              <h1 className="text-[26px] font-[800] text-[var(--text-heading)] font-[var(--font-display)] leading-tight">
                {thread.title}
              </h1>
           </div>
           <div className="prose prose-slate max-w-none text-[15px] font-medium text-[var(--text-body)] leading-[1.75] whitespace-pre-wrap font-[var(--font-body)]">
             {thread.body}
           </div>
        </div>

        <div className="flex items-center gap-6 mt-10 pt-6 border-t border-white/40">
           <button className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--accent)] font-[700] text-[14px] transition-colors">
              <ChevronUp size={22} className="opacity-40" />
              <span>{thread.upvotes || 0} Upvotes</span>
           </button>
           <div className="flex items-center gap-2 text-[var(--text-muted)] font-medium text-[14px]">
              <MessageSquare size={18} className="opacity-40" />
              <span>{thread.replies.length} Replies</span>
           </div>
        </div>
      </GlassCard>

      {/* Replies Section */}
      <div className="mt-12 space-y-6 fu fu-2">
        <div className="flex items-center justify-between px-2 mb-8">
           <h2 className="text-[18px] font-[800] text-[var(--text-heading)] font-[var(--font-display)]">Discussion Thread</h2>
           <button className="btn-ghost px-4 py-2 text-[13px] font-[700] flex items-center gap-2">
              Latest First <ChevronLeft size={16} className="-rotate-90" />
           </button>
        </div>

        {/* Accepted Answer */}
        {acceptedAnswer && (
          <div className="relative animate-in slide-in-from-top-4 duration-500">
            <div className="absolute -top-3 right-8 z-10">
               <Badge variant="emerald" className="py-1 px-4 shadow-lg shadow-emerald-200/50 border-emerald-400/30">
                  <CheckCircle2 size={12} className="mr-2" />
                  ACCEPTED ANSWER
               </Badge>
            </div>
            <GlassCard className="p-8 border-[rgba(16,185,129,0.3)] bg-[rgba(16,185,129,0.04)] shadow-xl shadow-emerald-500/5">
              <div className="flex gap-5">
                 <div className="flex flex-col items-center">
                    <Avatar name={acceptedAnswer.author.name} avatar={acceptedAnswer.author.avatar} size="md" role="STUDENT" />
                    <div className="flex-1 w-px bg-emerald-200/50 my-2" />
                 </div>
                 <div className="flex-1">
                    <div className="flex justify-between items-baseline mb-3">
                       <div className="flex items-center gap-2">
                          <span className="text-[15px] font-[700] text-[var(--text-heading)]">{acceptedAnswer.author.name}</span>
                          {acceptedAnswer.author.role === 'LECTURER' && <Badge variant="violet" className="text-[9px] py-0 px-1.5">Staff</Badge>}
                       </div>
                       <span className="text-[12px] text-[var(--text-muted)] font-medium">
                          {formatDistanceToNow(new Date(acceptedAnswer.createdAt), { addSuffix: true })}
                       </span>
                    </div>
                    <div className="text-[14px] text-[var(--text-body)] font-medium leading-relaxed mb-6">
                       {acceptedAnswer.body}
                    </div>
                    <div className="flex items-center gap-4">
                       <button 
                        onClick={() => handleUpvote(acceptedAnswer.id)}
                        className="btn-ghost py-1 px-3 border-emerald-200/40 text-emerald-700 bg-white/40 flex items-center gap-2 font-[700] text-[13px]"
                       >
                          <ThumbsUp size={14} className="fill-current" />
                          {acceptedAnswer.upvotes}
                       </button>
                    </div>
                 </div>
              </div>
            </GlassCard>
          </div>
        )}

        {/* Regular Replies */}
        <div className="space-y-4">
          {otherReplies.map((reply: any, i: number) => (
            <GlassCard 
              key={reply.id} 
              className={cn(
                "p-6 border-white/60 fu fu-stagger",
                reply.authorId === currentUser?.id && "border-r-4 border-r-[var(--accent-violet)]"
              )}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="flex gap-5">
                 <div className="flex flex-col items-center">
                    <Avatar name={reply.author.name} avatar={reply.author.avatar} size="sm" role="STUDENT" />
                    <div className="flex-1 w-px bg-white/50 my-2" />
                 </div>
                 <div className="flex-1">
                    <div className="flex justify-between items-baseline mb-2">
                       <div className="flex items-center gap-2">
                          <span className="text-[14px] font-[700] text-[var(--text-heading)]">{reply.author.name}</span>
                          {reply.author.role === 'LECTURER' && <Badge variant="violet" className="text-[9px] py-0 px-1.5">Staff</Badge>}
                          {reply.author.id === thread.authorId && <Badge variant="indigo" className="text-[9px] py-0 px-1.5">Author</Badge>}
                       </div>
                       <span className="text-[11px] text-[var(--text-muted)] font-medium">
                          {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
                       </span>
                    </div>
                    <div className="text-[14px] text-[var(--text-body)] font-medium leading-relaxed mb-5">
                       {reply.body}
                    </div>
                    <div className="flex items-center gap-4">
                       <button 
                        onClick={() => handleUpvote(reply.id)}
                        className="btn-ghost py-1 px-3 text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--accent)]/5 flex items-center gap-2 font-[700] text-[12px] border-transparent"
                       >
                          <ChevronUp size={18} />
                          {reply.upvotes}
                       </button>
                       {canModerate && !acceptedAnswer && (
                        <button 
                          onClick={() => handleAcceptAnswer(reply.id)}
                          className="btn-ghost text-emerald-600 hover:bg-emerald-50 font-[800] text-[11px] uppercase tracking-wider px-3 border-transparent"
                        >
                          Mark as Answer
                        </button>
                       )}
                    </div>
                 </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* Sticky Reply Input Bar */}
      <div className="fixed bottom-10 inset-x-0 z-[60] px-6 fu fu-4">
         <div className="max-w-4xl mx-auto">
            <GlassCard className="p-3 border-white/80 shadow-2xl rounded-full bg-white/70 flex items-center gap-4 ring-1 ring-white/50">
               <div className="hidden sm:block pl-2">
                  <Avatar name={currentUser?.dbUser?.name || 'User'} avatar={currentUser?.dbUser?.avatar} size="sm" role="STUDENT" />
               </div>
               <div className="flex-1 relative group">
                  <textarea
                    value={newReply}
                    onChange={e => setNewReply(e.target.value.slice(0, 1000))}
                    onFocus={() => setIsInputFocused(true)}
                    onBlur={() => setIsInputFocused(false)}
                    placeholder="Contribute to the conversation..."
                    className="w-full h-11 bg-white/40 border-transparent rounded-[22px] py-2.5 px-5 text-[14px] font-medium outline-none transition-all resize-none overflow-hidden group-hover:bg-white/60 focus:bg-white/80 focus:ring-1 focus:ring-[var(--accent)]/20"
                    rows={1}
                  />
                  {isInputFocused && (
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[var(--text-muted)] uppercase">
                      {newReply.length}/1000
                    </span>
                  )}
               </div>
               <button
                onClick={handleSubmitReply}
                disabled={isReplying || !newReply.trim()}
                className="btn-primary h-11 px-8 rounded-full font-[800] text-[14px] flex items-center gap-2 shadow-lg shadow-[rgba(99,102,241,0.2)] disabled:opacity-40"
               >
                  {isReplying ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                  <span className="hidden sm:inline">Reply</span>
               </button>
            </GlassCard>
         </div>
      </div>
    </div>
  )
}
