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
