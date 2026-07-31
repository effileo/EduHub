"use client";

import { useEffect, useState } from "react";
import {
  Search,
  Upload,
  X,
  ChevronLeft,
  ChevronRight,
  Mail,
  Calendar,
  Trash2,
  Loader2,
  Users,
} from "lucide-react";
import { format } from "date-fns";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import StatusBadge from "@/components/ui/StatusBadge";
import Avatar from "@/components/ui/Avatar";
import Tabs from "@/components/ui/Tabs";
import { cn } from "@/lib/utils";

export default function UserManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [bulkResult, setBulkResult] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    const params = new URLSearchParams({
      query,
      page: page.toString(),
      ...(roleFilter !== "ALL" && { role: roleFilter }),
    });
    try {
      const res = await fetch(`/api/admin/users?${params}`);
      const data = res.ok ? await res.json() : { users: [], pages: 1 };
      setUsers(Array.isArray(data.users) ? data.users : []);
      setTotalPages(data.pages || 1);
    } catch (err) {
      console.error(err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, roleFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    if (!confirm(`Are you sure you want to change this user's role to ${newRole}?`))
      return;

    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role: newRole }),
    });

    if (res.ok) fetchUsers();
  };

  const handleBulkUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkFile) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", bulkFile);

    try {
      const res = await fetch("/api/admin/users/bulk-enroll", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setBulkResult(data);
      fetchUsers();
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  const filterTabs = [
    { id: "ALL", label: "All Users" },
    { id: "STUDENT", label: "Students" },
    { id: "LECTURER", label: "Faculty" },
    { id: "ADMIN", label: "Admins" },
  ];

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "ADMIN":
        return { status: "neutral" as const, label: "Admin" };
      case "LECTURER":
        return { status: "success" as const, label: "Lecturer" };
      case "STUDENT":
      default:
        return { status: "brand" as const, label: "Student" };
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader
          overline="ADMINISTRATION"
          title="User Accounts"
          description="Manage institutional access, assign lecturer and student roles, and batch-enroll accounts."
        />

        <button
          type="button"
          onClick={() => setIsBulkModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] rounded-[8px] transition-colors cursor-pointer shrink-0"
        >
          <Upload size={15} strokeWidth={1.5} />
          <span>Bulk Enroll CSV</span>
        </button>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-[#E7E5E4]">
        <Tabs
          tabs={filterTabs}
          activeTab={roleFilter}
          onChange={(tab) => {
            setRoleFilter(tab);
            setPage(1);
          }}
          variant="underline"
        />

        <form onSubmit={handleSearch} className="relative w-full sm:w-72">
          <Search
            size={15}
            strokeWidth={1.5}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#78716C]"
          />
          <input
            type="text"
            placeholder="Search name, email..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
          />
        </form>
      </div>

      {/* USERS DATA TABLE */}
      <div className="bg-white rounded-[12px] border border-[#E7E5E4] shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E7E5E4] text-[11px] font-medium uppercase tracking-wider text-[#78716C]">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Created Date</th>
