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
