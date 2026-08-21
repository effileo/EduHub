"use client";

import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { Send, Hash, MessageSquare, StickyNote, ArrowLeft, Loader2, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/AuthContext";
import Avatar from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

export default function StudyGroupWorkspace() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : Array.isArray(params.id) ? params.id[0] : "";
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"chat" | "notes">("chat");
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [notes, setNotes] = useState("");
  const [isSavingNotes, setIsSavingNotes] = useState(false)
  const [notesSavedSuccess, setNotesSavedSuccess] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  useEffect(() => {
    if (!id) return;

    fetch(`/api/study-groups/${id}/messages`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setMessages(Array.isArray(data) ? data : []))
      .catch(console.error);

    fetch(`/api/study-groups/${id}/notes`)
      .then((res) => (res.ok ? res.json() : { notes: "" }))
      .then((data) => setNotes(data?.notes || ""))
      .catch(console.error);

    const channel = supabase
      .channel(`room_${id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "Message",
          filter: `studyGroupId=eq.${id}`,
        },
        async () => {
          const res = await fetch(`/api/study-groups/${id}/messages`);
          if (res.ok) {
            const data = await res.json();
            setMessages(Array.isArray(data) ? data : []);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id, supabase]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || isSending) return;
    setIsSending(true);

    try {
      await fetch(`/api/study-groups/${id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: newMessage.trim() }),
      });
      setNewMessage("");
      const res = await fetch(`/api/study-groups/${id}/messages`);
      if (res.ok) {
        const data = await res.json();
        setMessages(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  const handleSaveNotes = async () => {
    setIsSavingNotes(true);
    setNotesSavedSuccess(false);
    try {
      await fetch(`/api/study-groups/${id}/notes`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      setNotesSavedSuccess(true);
      setTimeout(() => setNotesSavedSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingNotes(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-6.5rem)] flex flex-col pb-6">
      <div className="flex items-center justify-between pb-4">
        <Link
          href="/student/study-groups"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#78716C] hover:text-[#1C1917] transition-colors"
        >
          <ArrowLeft size={16} strokeWidth={1.5} />
          <span>Back to Study Groups</span>
        </Link>
        <span className="text-[12px] text-[#78716C] font-mono">ID: {id}</span>
      </div>

      <div className="flex-1 bg-white rounded-[12px] border border-[#E7E5E4] shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col md:flex-row min-h-0">
        {/* Left Sidebar */}
        <aside className="w-full md:w-60 bg-[#FAFAF9] border-r border-[#E7E5E4] p-4 flex flex-col justify-between shrink-0">
          <div>
            <div className="pb-3 mb-3 border-b border-[#E7E5E4]">
              <h2 className="text-[14px] font-semibold text-[#1C1917]">Workspace</h2>
              <p className="text-[12px] text-[#78716C]">Shared collaboration</p>
            </div>

            <nav className="space-y-1">
              <button
                type="button"
                onClick={() => setActiveTab("chat")}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2 text-[13px] font-medium rounded-[8px] transition-colors cursor-pointer",
                  activeTab === "chat"
                    ? "bg-white text-[#0F766E] border border-[#E7E5E4] shadow-xs"
                    : "text-[#57534E] hover:bg-[#F5F5F4]"
                )}
              >
