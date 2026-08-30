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
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-44 bg-white rounded-[12px] border border-[#E7E5E4] p-5 animate-pulse"
            />
          ))}
        </div>
      ) : activeTab === "find_group" ? (
        discoverGroups.length === 0 ? (
          <EmptyState
            icon={Users}
            title={searchQuery ? "No matching groups" : "No open study groups"}
            description={
              searchQuery
                ? "Try searching for a different course code or keyword."
                : "Create the first study group for your class to start collaborating."
            }
            actionLabel="Create a Group"
            onAction={() => setIsModalOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {discoverGroups.map((group) => (
              <GroupMatchCard
                key={group.id}
                group={group}
                onJoin={handleJoin}
                isJoining={joiningId === group.id}
              />
            ))}
          </div>
        )
      ) : myGroups.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No joined groups"
          description="You are not currently participating in any study groups. Join an existing team or launch your own."
          actionLabel="Browse Groups"
          onAction={() => setActiveTab("find_group")}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {myGroups.map((group) => (
            <GroupMatchCard key={group.id} group={group} />
          ))}
        </div>
      )}

      {/* CREATE GROUP MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#1C1917]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[12px] border border-[#E7E5E4] max-w-md w-full shadow-lg p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
              <h2 className="text-[16px] font-semibold text-[#1C1917]">Create Study Group</h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-[6px] text-[#78716C] hover:bg-[#F5F5F4] transition-colors cursor-pointer"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4 mt-4">
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">
                  Course Code <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CS101"
                  value={newGroup.courseId}
                  onChange={(e) => setNewGroup({ ...newGroup, courseId: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">
                  Group Title <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Midterm Preparation & Practice"
                  value={newGroup.title}
                  onChange={(e) => setNewGroup({ ...newGroup, title: e.target.value })}
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">
                  Focus Tags (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="Algorithms, Dynamic Programming, Review"
                  value={newGroup.tags}
                  onChange={(e) => setNewGroup({ ...newGroup, tags: e.target.value })}
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                />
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
                  disabled={creating}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-50 rounded-[8px] transition-colors cursor-pointer"
                >
                  {creating && <Loader2 size={14} className="animate-spin" />}
                  <span>Create Group</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
