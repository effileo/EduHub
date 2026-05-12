"use client"

import { User, Sparkles, BookOpen, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ChatMessageProps {
  role: 'user' | 'assistant'
  content: string
  sources?: string[]
  isStreaming?: boolean
}

export default function ChatMessage({ role, content, sources, isStreaming }: ChatMessageProps) {
  const isAI = role === 'assistant'

  return (
    <div className={cn(
      "flex gap-4 mb-6 animate-in fade-in slide-in-from-bottom-3 duration-500",
      isAI ? "justify-start" : "justify-end"
    )}>
      {isAI && (
        <div className="w-10 h-10 rounded-xl bg-[var(--grad-primary)] flex items-center justify-center shrink-0 shadow-lg shadow-indigo-200 mt-1">
          <Sparkles size={20} className="text-white" />
        </div>
      )}

      <div className={cn(
        "max-w-[80%] flex flex-col gap-2",
        isAI ? "items-start" : "items-end"
      )}>
        <div className={cn(
          "p-4 px-6 transition-all duration-300",
          isAI 
            ? "glass-deep rounded-[4px_22px_22px_22px] border-white/60 text-[var(--text-body)] shadow-sm" 
            : "bg-[rgba(99,102,241,0.12)] border border-[rgba(99,102,241,0.2)] text-[var(--text-heading)] rounded-[22px_22px_4px_22px]"
        )}>
          <p className="text-[14px] leading-[1.75] whitespace-pre-wrap font-medium font-[var(--font-body)]">
            {content}
            {isStreaming && (
              <span className="inline-block w-2 h-4 ml-1 bg-[var(--accent)] animate-pulse rounded-sm align-middle" />
            )}
          </p>

          {isAI && sources && sources.length > 0 && (
            <div className="mt-4 pt-4 border-t border-white/30">
               <p className="text-[10px] font-[800] text-[var(--text-muted)] uppercase tracking-[0.1em] mb-2.5 flex items-center gap-1.5">
                  <BookOpen size={12} /> Sources Cited
               </p>
               <div className="flex flex-wrap gap-2">
                  {sources.map((source, idx) => (
                    <div 
                      key={idx} 
                      className="flex items-center gap-1.5 px-3 py-1 bg-white/40 border border-white/60 rounded-full text-[11px] font-[700] text-[var(--accent)] hover:bg-white transition-all cursor-pointer shadow-sm group"
                    >
                      <FileText size={12} className="opacity-60 group-hover:opacity-100" />
                      {source}
                    </div>
                  ))}
               </div>
            </div>
          )}
        </div>
      </div>

      {!isAI && (
        <div className="w-10 h-10 rounded-xl bg-white/40 border border-white/60 flex items-center justify-center shrink-0 shadow-sm mt-1">
          <User size={20} className="text-[var(--text-muted)]" />
        </div>
      )}
    </div>
  )
}
