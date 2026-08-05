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

