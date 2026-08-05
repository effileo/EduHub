"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  MessageSquare,
  Loader2,
  X,
  Pin,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import ThreadCard from "@/components/discussion/ThreadCard";
import EmptyState from "@/components/ui/EmptyState";
import Tabs from "@/components/ui/Tabs";
import { cn } from "@/lib/utils";

export default function CourseDiscussionBoard({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId: rawCourseId } = use(params);
  const courseId = decodeURIComponent(rawCourseId);

  const [threads, setThreads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<string>("All");

  // New Thread Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newThread, setNewThread] = useState({ title: "", body: "", tags: [] as string[] });
  const [tagInput, setTagInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchThreads = async () => {
    try {
      const url = new URL("/api/threads", window.location.origin);
      url.searchParams.set("courseId", courseId);
      if (searchQuery) url.searchParams.set("search", searchQuery);

      const res = await fetch(url.toString());
      const data = res.ok ? await res.json() : [];
      setThreads(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setThreads([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchThreads();
    }, 250);
    return () => clearTimeout(timer);
  }, [courseId, searchQuery]);

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newThread.title.trim() || !newThread.body.trim()) return;
    setIsSubmitting(true);
    try {
      await fetch("/api/threads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, ...newThread }),
      });
      setIsModalOpen(false);
      setNewThread({ title: "", body: "", tags: [] });
      await fetchThreads();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const addTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      if (!newThread.tags.includes(tagInput.trim())) {
        setNewThread((prev) => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      }
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => {
    setNewThread((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }));
  };

  const filteredThreads = threads.filter((t) => {
    if (filter === "Pinned") return t.isPinned;
    if (filter === "Resolved") return t.isResolved;
    if (filter === "Unanswered") return t._count?.replies === 0;
    return true;
  });

  const filterTabs = [
    { id: "All", label: "All Threads", count: threads.length },
    { id: "Pinned", label: "Pinned", count: threads.filter((t) => t.isPinned).length },
    { id: "Unanswered", label: "Unanswered", count: threads.filter((t) => t._count?.replies === 0).length },
    { id: "Resolved", label: "Resolved", count: threads.filter((t) => t.isResolved).length },
  ];

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <Link
            href="/student/discussions"
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#78716C] hover:text-[#1C1917] transition-colors mb-2"
          >
            <ArrowLeft size={14} strokeWidth={1.5} />
            <span>All Courses</span>
          </Link>
          <PageHeader
            overline="DISCUSSIONS"
            title={`${courseId} Discussion Forum`}
            description="Course forum, homework questions, announcements, and peer support."
          />
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] rounded-[8px] transition-colors cursor-pointer shrink-0"
        >
          <Plus size={16} strokeWidth={1.5} />
          <span>New Thread</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-[#E7E5E4]">
        <Tabs
          tabs={filterTabs}
          activeTab={filter}
          onChange={setFilter}
          variant="underline"
        />

        <div className="relative w-full sm:w-72">
          <Search
            size={15}
            strokeWidth={1.5}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#78716C]"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search discussions..."
            className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 bg-white rounded-[12px] border border-[#E7E5E4] animate-pulse"
            />
          ))}
        </div>
      ) : filteredThreads.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={searchQuery ? "No matching threads" : "No threads in this view"}
          description={
            searchQuery
              ? "Try searching for a different keyword or question."
              : "Post the first question or topic for this course to begin the conversation."
          }
          actionLabel="Start a Discussion"
          onAction={() => setIsModalOpen(true)}
        />
      ) : (
        <div className="space-y-3">
          {filteredThreads.map((thread) => (
            <ThreadCard key={thread.id} thread={thread} courseId={courseId} />
          ))}
        </div>
      )}

      {/* NEW THREAD MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#1C1917]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[12px] border border-[#E7E5E4] max-w-lg w-full shadow-lg p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
              <h2 className="text-[16px] font-semibold text-[#1C1917]">Start New Discussion</h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-[6px] text-[#78716C] hover:bg-[#F5F5F4] transition-colors cursor-pointer"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleCreateThread} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">
                  Topic Title <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Clarification regarding Assignment 1 question 2"
                  value={newThread.title}
                  onChange={(e) => setNewThread({ ...newThread, title: e.target.value })}
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">
                  Description / Question <span className="text-[#B91C1C]">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Provide context, code snippets, or specific questions..."
                  value={newThread.body}
                  onChange={(e) => setNewThread({ ...newThread, body: e.target.value })}
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">
                  Tags (Press enter to add)
                </label>
                <input
                  type="text"
                  placeholder="homework, exam, syllabus"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={addTag}
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                />
                {newThread.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {newThread.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 text-[11px] bg-[#FAFAF9] border border-[#E7E5E4] text-[#57534E] px-2 py-0.5 rounded-[6px]"
                      >
                        <span>{tag}</span>
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="hover:text-[#B91C1C] cursor-pointer"
                        >
                          <X size={10} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E7E5E4]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 text-[13px] font-medium text-[#57534E] hover:bg-[#F5F5F4] rounded-[8px] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-50 rounded-[8px] transition-colors cursor-pointer"
                >
                  {isSubmitting && <Loader2 size={14} className="animate-spin" />}
                  <span>Publish Thread</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
