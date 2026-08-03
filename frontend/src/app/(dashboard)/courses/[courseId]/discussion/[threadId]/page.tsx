"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Pin,
  CheckCircle2,
  ThumbsUp,
  Send,
  Loader2,
  Check,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import Avatar from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

export default function ThreadDetailPage({
  params,
}: {
  params: Promise<{ courseId: string; threadId: string }>;
}) {
  const { courseId: rawCourseId, threadId } = use(params);
  const courseId = decodeURIComponent(rawCourseId);

  const [thread, setThread] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Reply state
  const [newReply, setNewReply] = useState("");
  const [isReplying, setIsReplying] = useState(false);

  const fetchData = async () => {
    try {
      const userRes = await fetch("/api/auth/me");
      if (userRes.ok) setCurrentUser(await userRes.json());

      const res = await fetch(`/api/threads/${threadId}`);
      if (res.ok) setThread(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [threadId]);

  const handleTogglePin = async () => {
    if (!thread) return;
    await fetch(`/api/threads/${threadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPinned: !thread.isPinned }),
    });
    fetchData();
  };

  const handleToggleResolve = async () => {
    if (!thread) return;
    await fetch(`/api/threads/${threadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isResolved: !thread.isResolved }),
    });
    fetchData();
  };

  const handleUpvote = async (replyId: string) => {
    await fetch(`/api/threads/${threadId}/replies/${replyId}/upvote`, { method: "POST" });
    fetchData();
  };

  const handleAcceptAnswer = async (replyId: string) => {
    await fetch(`/api/threads/${threadId}/replies/${replyId}/accept`, { method: "PATCH" });
    fetchData();
  };

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReply.trim() || isReplying) return;
    setIsReplying(true);
    try {
      await fetch(`/api/threads/${threadId}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: newReply.trim() }),
      });
      setNewReply("");
      fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsReplying(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center">
        <Loader2 size={24} className="animate-spin mx-auto text-[#0F766E] mb-2" />
        <p className="text-[13px] text-[#78716C]">Loading conversation thread...</p>
      </div>
    );
  }

  if (!thread) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center">
        <p className="text-[14px] text-[#57534E]">Conversation thread not found.</p>
        <Link
          href={`/courses/${courseId}/discussion`}
          className="inline-flex items-center gap-1.5 mt-4 text-[13px] text-[#0F766E] hover:underline"
        >
          <ArrowLeft size={14} /> Back to discussions
        </Link>
      </div>
    );
  }

  const isAuthorOrLecturer =
    currentUser?.id === thread.authorId ||
    currentUser?.role === "LECTURER" ||
    currentUser?.role === "ADMIN";

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      {/* Top Nav */}
      <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
        <Link
          href={`/courses/${courseId}/discussion`}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#78716C] hover:text-[#1C1917] transition-colors"
        >
          <ArrowLeft size={16} strokeWidth={1.5} />
          <span>Back to {courseId} Discussions</span>
        </Link>

        {isAuthorOrLecturer && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePin}
              className={cn(
                "inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-medium rounded-[6px] border transition-colors cursor-pointer",
                thread.isPinned
                  ? "bg-[#F0FDFA] text-[#0F766E] border-[#0F766E]/20"
                  : "bg-white text-[#57534E] border-[#E7E5E4] hover:bg-[#F5F5F4]"
              )}
            >
              <Pin size={12} strokeWidth={1.5} className={thread.isPinned ? "fill-current" : ""} />
              <span>{thread.isPinned ? "Pinned" : "Pin Thread"}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleResolve}
              className={cn(
                "inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-medium rounded-[6px] border transition-colors cursor-pointer",
                thread.isResolved
                  ? "bg-[#F0FDF4] text-[#15803D] border-[#15803D]/20"
                  : "bg-white text-[#57534E] border-[#E7E5E4] hover:bg-[#F5F5F4]"
              )}
            >
              <CheckCircle2 size={12} strokeWidth={1.5} />
              <span>{thread.isResolved ? "Resolved" : "Mark Resolved"}</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Question Card */}
      <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Avatar name={thread.author?.name || "Author"} src={thread.author?.avatar} size="md" />
            <div>
              <p className="text-[13px] font-semibold text-[#1C1917]">{thread.author?.name}</p>
              <p className="text-[11px] text-[#78716C] tabular-nums">
                {thread.createdAt
                  ? formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })
                  : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {thread.isPinned && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0F766E] bg-[#F0FDFA] border border-[#0F766E]/20 px-2 py-0.5 rounded-[999px]">
                <Pin size={11} className="fill-current" />
                Pinned
              </span>
            )}
            {thread.isResolved && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#15803D] bg-[#F0FDF4] border border-[#15803D]/20 px-2 py-0.5 rounded-[999px]">
                <CheckCircle2 size={11} />
                Resolved
              </span>
            )}
          </div>
        </div>

        <div>
          <h1 className="text-[18px] font-semibold text-[#1C1917] mb-2 leading-snug">
            {thread.title}
          </h1>
          <p className="text-[13px] text-[#57534E] whitespace-pre-wrap leading-relaxed">
            {thread.body}
          </p>
        </div>

        {Array.isArray(thread.tags) && thread.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#E7E5E4]">
            {thread.tags.map((tag: string, i: number) => (
              <span
                key={i}
                className="text-[11px] text-[#57534E] bg-[#FAFAF9] border border-[#E7E5E4] px-2 py-0.5 rounded-[6px]"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Replies Header */}
      <div className="space-y-3">
        <h3 className="text-[14px] font-semibold text-[#1C1917]">
          Responses ({thread.replies?.length || 0})
        </h3>

        {thread.replies && thread.replies.length > 0 ? (
          <div className="space-y-3">
            {thread.replies.map((reply: any) => {
              const isAccepted = reply.isAccepted;
              return (
                <div
                  key={reply.id}
                  className={cn(
                    "p-4 rounded-[12px] border transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
                    isAccepted
                      ? "bg-[#F0FDF4] border-[#15803D]/30"
                      : "bg-white border-[#E7E5E4]"
                  )}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <Avatar
                        name={reply.author?.name || "Participant"}
                        src={reply.author?.avatar}
                        size="sm"
                      />
                      <div>
                        <span className="text-[12px] font-semibold text-[#1C1917]">
                          {reply.author?.name}
                        </span>
                        <span className="text-[11px] text-[#78716C] ml-2 tabular-nums">
                          {reply.createdAt
                            ? formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })
                            : ""}
                        </span>
                      </div>
                    </div>

                    {isAccepted && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#15803D] bg-white border border-[#15803D]/30 px-2 py-0.5 rounded-[999px]">
                        <Check size={11} strokeWidth={2} />
                        Accepted Answer
                      </span>
                    )}
                  </div>

                  <p className="text-[13px] text-[#57534E] whitespace-pre-wrap leading-relaxed mb-3">
                    {reply.body}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-[#E7E5E4]/60">
                    <button
                      type="button"
                      onClick={() => handleUpvote(reply.id)}
                      className="inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium text-[#57534E] hover:text-[#0F766E] hover:bg-[#FAFAF9] rounded-[6px] border border-[#E7E5E4] transition-colors cursor-pointer"
                    >
                      <ThumbsUp size={12} strokeWidth={1.5} />
                      <span className="tabular-nums">{reply.upvotes || 0}</span>
                    </button>

                    {isAuthorOrLecturer && !isAccepted && (
                      <button
                        type="button"
                        onClick={() => handleAcceptAnswer(reply.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#15803D] hover:underline cursor-pointer"
                      >
                        <CheckCircle2 size={12} />
                        <span>Accept as answer</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 bg-white rounded-[12px] border border-[#E7E5E4] text-center text-[#78716C]">
            <p className="text-[13px] font-medium text-[#1C1917]">No responses yet</p>
            <p className="text-[12px]">Be the first to provide insight or answer this question.</p>
          </div>
        )}
      </div>

      {/* Reply Input Box */}
      <form onSubmit={handleSubmitReply} className="bg-white rounded-[12px] border border-[#E7E5E4] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-3">
        <label className="text-[12px] font-medium text-[#57534E]">Post a Response</label>
        <textarea
          rows={3}
          value={newReply}
          onChange={(e) => setNewReply(e.target.value)}
          placeholder="Write a clear and constructive reply..."
          className="w-full p-3 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isReplying || !newReply.trim()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-50 rounded-[8px] transition-colors cursor-pointer"
          >
            {isReplying ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} strokeWidth={1.5} />}
            <span>Reply</span>
          </button>
        </div>
      </form>
    </div>
  );
}
