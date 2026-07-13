"use client";

import React from "react";
import { User, Bot, BookOpen, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  isStreaming?: boolean;
}

export default function ChatMessage({
  role,
  content,
  sources,
  isStreaming,
}: ChatMessageProps) {
  const isAI = role === "assistant";

  return (
    <div
      className={cn(
        "flex gap-3 mb-4",
        isAI ? "justify-start" : "justify-end"
      )}
    >
      {isAI && (
        <div className="w-8 h-8 rounded-[8px] bg-[#F0FDFA] border border-[#0F766E]/20 text-[#0F766E] flex items-center justify-center shrink-0 mt-0.5">
          <Bot size={16} strokeWidth={1.5} />
        </div>
      )}

      <div
        className={cn(
          "max-w-[80%] flex flex-col gap-1.5",
          isAI ? "items-start" : "items-end"
        )}
      >
        <div
          className={cn(
            "p-3.5 px-4 rounded-[12px] text-[13px] leading-relaxed",
            isAI
              ? "bg-white border border-[#E7E5E4] text-[#1C1917] shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
              : "bg-[#0F766E] text-white"
          )}
        >
          <p className="whitespace-pre-wrap">{content}</p>
          {isStreaming && (
            <span className="inline-block w-1.5 h-3.5 ml-1 bg-[#0F766E] animate-pulse rounded-xs align-middle" />
          )}

          {isAI && sources && sources.length > 0 && (
            <div className="mt-3 pt-3 border-t border-[#E7E5E4]">
              <p className="text-[11px] font-medium text-[#78716C] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <BookOpen size={12} strokeWidth={1.5} />
                <span>Sources Cited</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {sources.map((source, idx) => (
                  <div
                    key={idx}
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#FAFAF9] border border-[#E7E5E4] rounded-[6px] text-[11px] text-[#57534E]"
                  >
                    <FileText size={11} strokeWidth={1.5} className="text-[#78716C]" />
                    <span>{source}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {!isAI && (
        <div className="w-8 h-8 rounded-[8px] bg-[#FAFAF9] border border-[#E7E5E4] text-[#57534E] flex items-center justify-center shrink-0 mt-0.5">
          <User size={16} strokeWidth={1.5} />
        </div>
      )}
    </div>
  );
}
