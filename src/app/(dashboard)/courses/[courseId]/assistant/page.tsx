"use client"

import { useState, useRef, useEffect, use } from 'react'
import ChatMessage from '@/components/assistant/ChatMessage'
import { 
  Send, Sparkles, Loader2, RefreshCcw, AlertCircle, 
  ArrowLeft, Square, Info, BookOpen, GraduationCap
} from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'

export default function AIAssistantPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = use(params)
  const decodedCourseId = decodeURIComponent(courseId)
  
  const [messages, setMessages] = useState<any[]>([])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [queriesUsed, setQueriesUsed] = useState(0)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
      setIsTyping(false)
    }
  }

  const handleSend = async (e?: React.FormEvent, promptOverride?: string) => {
    if (e) e.preventDefault()
    
    const questionToAsk = promptOverride || input.trim()
    if (!questionToAsk || isTyping) return

    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: questionToAsk }])
    setIsTyping(true)

    abortControllerRef.current = new AbortController()

    try {
      const response = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortControllerRef.current.signal,
        body: JSON.stringify({
          courseId: decodedCourseId,
          question: questionToAsk,
          sessionHistory: messages
        })
      })

      if (!response.ok) throw new Error('Failed to connect to AI')

      const reader = response.body?.getReader()
      const decoder = new TextEncoder()
      let aiResponse = ''
      let sources: string[] = []

      setMessages(prev => [...prev, { role: 'assistant', content: '', sources: [], isStreaming: true }])

      while (true) {
        const { done, value } = await reader!.read()
        if (done) break

        const chunk = new TextDecoder().decode(value)
        
        if (chunk.startsWith('__SOURCES__:')) {
          const sourcesStr = chunk.split('\n')[0].replace('__SOURCES__:', '')
          sources = JSON.parse(sourcesStr)
          continue
        }

        aiResponse += chunk
        
        setMessages(prev => {
          const newMessages = [...prev]
          newMessages[newMessages.length - 1] = { 
            role: 'assistant', 
            content: aiResponse,
            sources: sources,
            isStreaming: true
          }
          return newMessages
        })
      }
      
      setMessages(prev => {
        const newMessages = [...prev]
        newMessages[newMessages.length - 1].isStreaming = false
        return newMessages
      })
      
      setQueriesUsed(prev => prev + 1)
    } catch (err: any) {
      if (err.name === 'AbortError') return
      console.error(err)
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again later.' }])
    } finally {
      setIsTyping(false)
      abortControllerRef.current = null
    }
  }

  const limitReached = queriesUsed >= 20

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] -mt-4 -mx-4 lg:-mx-8 fu fu-1">
      {/* Assistant Top Bar */}
      <div className="glass-deep border-b border-white/50 px-6 py-4 flex items-center justify-between shrink-0 z-20">
         <div className="flex items-center gap-4">
            <Link href="/student/assistant" className="btn-ghost p-2 h-auto rounded-xl lg:hidden">
               <ArrowLeft size={18} />
            </Link>
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 rounded-xl bg-[var(--grad-primary)] flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                  <Sparkles size={22} />
               </div>
               <div>
                  <h1 className="text-[16px] font-[800] text-[var(--text-heading)] font-[var(--font-display)] leading-none mb-1 flex items-center gap-2">
                     AI Study Assistant
                     <Badge variant="indigo" className="py-0 px-1.5 text-[9px]">{decodedCourseId}</Badge>
                  </h1>
                  <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)] font-medium">
                     <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                     Enhanced by course knowledge base
                  </div>
               </div>
            </div>
         </div>

         <div className="hidden sm:flex flex-col items-end gap-1.5">
            <div className="flex items-center gap-3">
               <span className="text-[10px] font-[800] text-[var(--text-muted)] uppercase tracking-wider">Daily Quota</span>
               <div className="w-[100px] h-1.5 bg-white/50 rounded-full overflow-hidden border border-white/40">
                  <div 
                    className={cn(
                      "h-full transition-all duration-1000",
                      limitReached ? "bg-rose-500" : "bg-[var(--grad-primary)]"
                    )}
                    style={{ width: `${(queriesUsed / 20) * 100}%` }}
                  />
               </div>
               <span className="text-[12px] font-[800] text-[var(--text-heading)]">{queriesUsed}/20</span>
            </div>
         </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-2 custom-scrollbar relative bg-white/20">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 max-w-2xl mx-auto space-y-8 fu fu-2">
            <div className="relative">
               <div className="absolute inset-0 bg-[var(--grad-rainbow)] blur-[60px] opacity-20 animate-pulse" />
               <div className="relative w-20 h-20 bg-[var(--grad-rainbow)] rounded-[24px] flex items-center justify-center text-white shadow-2xl">
                  <Sparkles size={40} className="animate-pulse" />
               </div>
            </div>
            
            <div className="space-y-3">
               <h2 className="text-[28px] font-[800] text-[var(--text-heading)] font-[var(--font-display)] tracking-tight">
                  Ask anything about {decodedCourseId}
               </h2>
               <p className="text-[15px] text-[var(--text-secondary)] font-medium leading-relaxed">
                  I'll answer using your course materials, lecture slides, and notes. <br/>
                  Every response includes verified citations from your library.
               </p>
            </div>

            <div className="flex flex-wrap justify-center gap-3 mt-10 pt-10 border-t border-white/40 w-full">
               {[
                 "Summarize last week's lecture",
                 "Key concepts of the current unit",
                 "Create a practice quiz",
                 "Explain the connection to practical labs"
               ].map((q, i) => (
                 <button 
                  key={i}
                  onClick={() => handleSend(undefined, q)}
                  className="glass-deep px-5 py-3 rounded-2xl text-[13px] font-[700] text-[var(--text-body)] hover:border-[var(--accent)]/40 hover:bg-[var(--accent)]/5 transition-all shadow-sm active:scale-95"
                 >
                   "{q}"
                 </button>
               ))}
            </div>
          </div>
        )}

        <div className="max-w-4xl mx-auto w-full">
           {messages.map((m, idx) => (
             <ChatMessage 
              key={idx} 
              role={m.role} 
              content={m.content} 
              sources={m.sources} 
              isStreaming={m.isStreaming}
             />
           ))}
           <div ref={chatEndRef} />
        </div>
      </div>

      {/* Bottom Input Bar */}
      <div className="glass-deep border-t border-white/50 p-5 shrink-0 z-20">
         <form 
          onSubmit={handleSend}
          className="max-w-4xl mx-auto w-full relative"
         >
            <div className={cn(
              "relative flex items-center gap-3 p-1.5 rounded-[24px] border transition-all duration-300",
              limitReached ? "bg-white/20 border-white/40 opacity-75" : "bg-white/80 border-white focus-within:border-[var(--accent)] focus-within:ring-4 focus-within:ring-[var(--accent)]/5 shadow-xl shadow-indigo-900/5"
            )}>
               <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={limitReached ? "Daily quota reached" : "Ask a question about this course..."}
                disabled={isTyping || limitReached}
                className="flex-1 bg-transparent px-5 py-3 text-[14px] font-medium text-[var(--text-heading)] placeholder:text-[var(--text-muted)] outline-none"
               />
               
               {isTyping ? (
                 <button
                  type="button"
                  onClick={handleStop}
                  className="w-11 h-11 bg-rose-50 text-rose-500 rounded-[18px] flex items-center justify-center hover:bg-rose-100 transition-all active:scale-90"
                 >
                   <Square size={16} fill="currentColor" />
                 </button>
               ) : (
                 <button
                  type="submit"
                  disabled={!input.trim() || limitReached}
                  className="w-11 h-11 bg-[var(--grad-primary)] text-white rounded-[18px] flex items-center justify-center shadow-lg shadow-indigo-200 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale disabled:hover:scale-100"
                 >
                   <Send size={18} />
                 </button>
               )}
            </div>

            {limitReached && (
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex items-center gap-2 text-rose-500 font-[800] text-[11px] uppercase tracking-wider bg-white/80 backdrop-blur-md px-4 py-1.5 rounded-full border border-rose-100 shadow-sm">
                <AlertCircle size={14} /> Quota reached · Resets at midnight
              </div>
            )}
         </form>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(99,102,241,0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(99,102,241,0.2); }
      `}</style>
    </div>
  )
}
