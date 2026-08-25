"use client";

import { useState, useEffect } from "react";
import GroupMatchCard from "@/components/study-groups/GroupMatchCard";
import { Plus, Search, Users, Loader2, X } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import Tabs from "@/components/ui/Tabs";
import { cn } from "@/lib/utils";

export default function StudyGroupsPage() {
  const [groups, setGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>("find_group");
  const [searchQuery, setSearchQuery] = useState("");
  const [joiningId, setJoiningId] = useState<string | null>(null);

  // Create Group Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newGroup, setNewGroup] = useState({ courseId: "", title: "", tags: "" });
  const [creating, setCreating] = useState(false);

  const fetchGroups = async () => {
    try {
      const res = await fetch("/api/study-groups");
      if (res.ok) {
        const data = await res.json();
        setGroups(Array.isArray(data) ? data : []);
      } else {
        setGroups([]);
      }
    } catch (err) {
      console.error(err);
      setGroups([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleJoin = async (id: string) => {
    setJoiningId(id);
    try {
      await fetch(`/api/study-groups/${id}/join`, { method: "POST" });
      await fetchGroups();
      setActiveTab("my_groups");
    } catch (err) {
      console.error(err);
    } finally {
      setJoiningId(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    const tagsArray = newGroup.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    try {
      await fetch("/api/study-groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newGroup, tags: tagsArray }),
      });
      setIsModalOpen(false);
      setNewGroup({ courseId: "", title: "", tags: "" });
      await fetchGroups();
      setActiveTab("my_groups");
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  const safeGroups = Array.isArray(groups) ? groups : [];
  const myGroups = safeGroups.filter((g) => g.isMember);
  const discoverGroups = safeGroups.filter(
    (g) => !g.isMember && g.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const tabOptions = [
    { id: "find_group", label: "Discover Groups", count: discoverGroups.length },
    { id: "my_groups", label: "My Groups", count: myGroups.length },
  ];

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader
          overline="CONNECT"
          title="Study Groups"
          description="Form or join collaborative peer study teams organized by course module."
        />
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] rounded-[8px] transition-colors cursor-pointer shrink-0"
        >
          <Plus size={16} strokeWidth={1.5} />
          <span>New Group</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-[#E7E5E4]">
        <Tabs
          tabs={tabOptions}
          activeTab={activeTab}
          onChange={setActiveTab}
          variant="underline"
        />

        {activeTab === "find_group" && (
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
              placeholder="Search by topic or group..."
              className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
            />
          </div>
        )}
