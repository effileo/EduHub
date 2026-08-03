"use client";

import { useState, useRef, useEffect, use } from "react";
import ChatMessage from "@/components/assistant/ChatMessage";
import {
  Send,
  Loader2,
  ArrowLeft,
  Square,
  BookOpen,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function AIAssistantPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = use(params);
  const decodedCourseId = decodeURIComponent(courseId);

  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsTyping(false);
    }
  };

  const handleSend = async (e?: React.FormEvent, promptOverride?: string) => {
    if (e) e.preventDefault();

    const questionToAsk = promptOverride || input.trim();
    if (!questionToAsk || isTyping) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: questionToAsk }]);
    setIsTyping(true);

    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: abortControllerRef.current.signal,
        body: JSON.stringify({
          courseId: decodedCourseId,
          question: questionToAsk,
          sessionHistory: messages,
        }),
      });

      if (!response.ok) throw new Error("Failed to connect to AI assistant");

      const reader = response.body?.getReader();
      let aiResponse = "";
      let sources: string[] = [];

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "", sources: [], isStreaming: true },
      ]);

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = new TextDecoder().decode(value);

        if (chunk.startsWith("__SOURCES__:")) {
          const sourcesStr = chunk.split("\n")[0].replace("__SOURCES__:", "");
          try {
            sources = JSON.parse(sourcesStr);
          } catch {
            sources = [];
          }
          continue;
        }

        aiResponse += chunk;

        setMessages((prev) => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = {
            role: "assistant",
            content: aiResponse,
            sources,
            isStreaming: true,
          };
          return newMessages;
        });
      }

      setMessages((prev) => {
        const newMessages = [...prev];
        if (newMessages.length > 0) {
          newMessages[newMessages.length - 1].isStreaming = false;
        }
        return newMessages;
      });
    } catch (err: any) {
      if (err.name !== "AbortError") {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "Sorry, I encountered an issue connecting to the knowledge base. Please check that the server is running and try again.",
          },
        ]);
      }
    } finally {
      setIsTyping(false);
      abortControllerRef.current = null;
    }
  };

  const samplePrompts = [
    "Summarize the key concepts from Week 1",
    "Explain this week's assignment requirements",
    "Generate 3 practice questions for this course",
  ];

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-6.5rem)] flex flex-col pb-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4] shrink-0 mb-3">
        <Link
          href="/student/assistant"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#78716C] hover:text-[#1C1917] transition-colors"
        >
          <ArrowLeft size={16} strokeWidth={1.5} />
          <span>Back to Courses</span>
        </Link>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded-[999px] text-[11px] font-medium bg-[#F0FDFA] text-[#0F766E] border border-[#0F766E]/20">
            {decodedCourseId}
          </span>
          <span className="text-[12px] text-[#78716C]">Study Assistant</span>
        </div>
      </div>

      {/* Chat Workspace */}
      <div className="flex-1 bg-white rounded-[12px] border border-[#E7E5E4] shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto p-5 space-y-4 min-h-0">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 max-w-md mx-auto">
              <div className="w-10 h-10 rounded-[8px] bg-[#F0FDFA] text-[#0F766E] border border-[#0F766E]/20 flex items-center justify-center mb-3">
                <Sparkles size={20} strokeWidth={1.5} />
              </div>
              <h2 className="text-[16px] font-semibold text-[#1C1917] mb-1">
                {decodedCourseId} Study Assistant
              </h2>
              <p className="text-[13px] text-[#57534E] mb-6 leading-relaxed">
                Ask questions about slides, readings, and assignment prompts. Answers are verified against uploaded course materials.
              </p>

              <div className="w-full space-y-2">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#78716C] text-left">
                  Suggested inquiries
                </p>
                {samplePrompts.map((prompt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSend(undefined, prompt)}
                    className="w-full text-left p-2.5 text-[12px] text-[#1C1917] bg-[#FAFAF9] hover:bg-[#F5F5F4] border border-[#E7E5E4] rounded-[8px] transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, i) => (
              <ChatMessage
                key={i}
                role={msg.role}
                content={msg.content}
                sources={msg.sources}
                isStreaming={msg.isStreaming}
              />
            ))
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-[#FAFAF9] border-t border-[#E7E5E4]">
          <form onSubmit={handleSend} className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask a question about ${decodedCourseId}...`}
              className="flex-1 px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
            />
            {isTyping ? (
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex items-center justify-center p-2 text-[#B91C1C] hover:bg-[#FEF2F2] border border-[#B91C1C]/20 rounded-[8px] transition-colors cursor-pointer shrink-0"
                title="Stop generation"
              >
                <Square size={16} strokeWidth={1.5} />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="inline-flex items-center justify-center p-2 text-white bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-50 rounded-[8px] transition-colors cursor-pointer shrink-0"
                title="Send inquiry"
              >
                <Send size={16} strokeWidth={1.5} />
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
