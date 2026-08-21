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
                <MessageSquare size={15} strokeWidth={1.5} />
                <span>Discussion</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("notes")}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2 text-[13px] font-medium rounded-[8px] transition-colors cursor-pointer",
                  activeTab === "notes"
                    ? "bg-white text-[#0F766E] border border-[#E7E5E4] shadow-xs"
                    : "text-[#57534E] hover:bg-[#F5F5F4]"
                )}
              >
                <StickyNote size={15} strokeWidth={1.5} />
                <span>Shared Notes</span>
              </button>
            </nav>
          </div>

          <div className="text-[11px] text-[#78716C] pt-3 border-t border-[#E7E5E4]">
            Changes in notes are preserved for all members.
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-h-0 bg-white">
          {activeTab === "chat" ? (
            <>
              {/* Message Feed */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4 min-h-0">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-[#78716C] p-8">
                    <MessageSquare size={28} strokeWidth={1.5} className="mb-2 text-[#A8A29E]" />
                    <p className="text-[13px] font-medium text-[#1C1917]">No messages yet</p>
                    <p className="text-[12px]">Post a message to begin collaborating.</p>
                  </div>
                ) : (
                  messages.map((msg: any) => {
                    const isMe = msg.authorId === user?.id;
                    const authorName = msg.author?.name || "Participant";
                    return (
                      <div
                        key={msg.id}
                        className={cn("flex gap-2.5", isMe ? "flex-row-reverse" : "flex-row")}
                      >
                        <Avatar
                          name={authorName}
                          src={msg.author?.avatar}
                          size="sm"
                          className="shrink-0 mt-0.5"
                        />
                        <div
                          className={cn(
                            "flex flex-col max-w-[75%]",
                            isMe ? "items-end" : "items-start"
                          )}
                        >
                          <div className="flex items-center gap-2 mb-1 px-1">
                            <span className="text-[12px] font-medium text-[#57534E]">
                              {authorName}
                            </span>
                            <span className="text-[10px] text-[#A8A29E] tabular-nums">
                              {msg.createdAt
                                ? format(new Date(msg.createdAt), "h:mm a")
                                : ""}
                            </span>
                          </div>
                          <div
                            className={cn(
                              "px-3.5 py-2 rounded-[10px] text-[13px] leading-relaxed",
                              isMe
                                ? "bg-[#0F766E] text-white"
                                : "bg-[#F5F5F4] text-[#1C1917] border border-[#E7E5E4]"
                            )}
                          >
                            <p className="whitespace-pre-wrap">{msg.body}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="p-3 bg-[#FAFAF9] border-t border-[#E7E5E4]">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                  />
                  <button
                    type="submit"
                    disabled={isSending || !newMessage.trim()}
                    className="inline-flex items-center justify-center p-2 text-white bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-50 rounded-[8px] transition-colors cursor-pointer shrink-0"
                    title="Send message"
                  >
                    {isSending ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Send size={16} strokeWidth={1.5} />
                    )}
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="p-3 bg-[#FAFAF9] border-b border-[#E7E5E4] flex items-center justify-between">
                <span className="text-[12px] font-medium text-[#57534E]">
                  Collaborative Notes
                </span>
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  disabled={isSavingNotes}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-50 rounded-[6px] transition-colors cursor-pointer"
                >
                  {isSavingNotes ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Save size={13} strokeWidth={1.5} />
                  )}
                  <span>{notesSavedSuccess ? "Saved" : "Save Notes"}</span>
                </button>
              </div>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Write shared study notes, problem summaries, or meeting records..."
                className="flex-1 w-full p-4 text-[13px] leading-relaxed text-[#1C1917] placeholder:text-[#78716C] bg-white resize-none focus:outline-none font-mono"
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
