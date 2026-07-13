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
