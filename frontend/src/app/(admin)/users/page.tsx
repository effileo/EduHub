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
                <th className="py-3 px-4 text-right">Role Assignment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E5E4]">
              {loading ? (
                [1, 2, 3, 4, 5].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={4} className="h-16 px-4" />
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-[#78716C]">
                    No accounts found matching this criteria.
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const roleBadge = getRoleBadgeVariant(user.role);
                  return (
                    <tr key={user.id} className="hover:bg-[#FAFAF9] transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={user.name || "User"} src={user.avatar} size="sm" />
                          <div>
                            <p className="font-semibold text-[#1C1917] leading-tight">
                              {user.name}
                            </p>
                            <p className="text-[12px] text-[#78716C] flex items-center gap-1 mt-0.5">
                              <Mail size={12} strokeWidth={1.5} className="opacity-60" />
                              <span>{user.email}</span>
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <StatusBadge status={roleBadge.status} label={roleBadge.label} />
                      </td>

                      <td className="py-3.5 px-4 text-[#78716C] tabular-nums">
                        {user.createdAt ? format(new Date(user.createdAt), "MMM d, yyyy") : ""}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <select
                          value={user.role}
                          onChange={(e) => handleRoleChange(user.id, e.target.value)}
                          className="px-2.5 py-1 text-[12px] bg-white border border-[#E7E5E4] rounded-[6px] text-[#1C1917] focus:outline-none focus:border-[#0F766E] cursor-pointer"
                        >
                          <option value="STUDENT">Student</option>
                          <option value="LECTURER">Lecturer</option>
                          <option value="ADMIN">Admin</option>
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION BAR */}
        <div className="p-3 bg-[#FAFAF9] border-t border-[#E7E5E4] flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px]">
          <span className="text-[#78716C] tabular-nums">
            Page {page} of {totalPages}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="p-1.5 bg-white border border-[#E7E5E4] rounded-[6px] text-[#57534E] hover:text-[#1C1917] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} strokeWidth={1.5} />
            </button>

            {[...Array(Math.min(5, totalPages))].map((_, idx) => {
              const pNum = idx + 1;
              return (
                <button
                  key={pNum}
                  type="button"
                  onClick={() => setPage(pNum)}
                  className={cn(
                    "w-7 h-7 rounded-[6px] text-[12px] font-medium transition-colors tabular-nums cursor-pointer",
                    page === pNum
                      ? "bg-[#0F766E] text-white"
                      : "bg-white border border-[#E7E5E4] text-[#57534E] hover:bg-[#F5F5F4]"
                  )}
                >
                  {pNum}
                </button>
              );
            })}

            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-1.5 bg-white border border-[#E7E5E4] rounded-[6px] text-[#57534E] hover:text-[#1C1917] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronRight size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>

      {/* BULK ENROLL MODAL */}
      {isBulkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/40 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-[12px] p-6 shadow-lg border border-[#E7E5E4] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
              <div>
                <h3 className="text-[16px] font-semibold text-[#1C1917]">Bulk User Enrollment</h3>
                <p className="text-[12px] text-[#78716C]">Upload a CSV file with user details.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsBulkModalOpen(false);
                  setBulkResult(null);
                }}
                className="p-1 rounded-[6px] text-[#78716C] hover:bg-[#F5F5F4] transition-colors cursor-pointer"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleBulkUpload} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">CSV File</label>
                <input
                  type="file"
                  accept=".csv"
                  onChange={(e) => setBulkFile(e.target.files?.[0] || null)}
                  className="w-full text-[13px] border border-[#E7E5E4] rounded-[8px] p-2 bg-[#FAFAF9]"
                />
                <p className="text-[11px] text-[#78716C]">
                  Expected columns: name, email, role, department.
                </p>
              </div>

              {bulkResult && (
                <div className="p-3 bg-[#F0FDF4] border border-[#15803D]/20 rounded-[8px] text-[12px] text-[#15803D]">
                  Enrolled: {bulkResult.created || 0} accounts. Updated: {bulkResult.updated || 0}.
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E7E5E4]">
                <button
                  type="button"
                  onClick={() => {
                    setIsBulkModalOpen(false);
                    setBulkResult(null);
                  }}
                  className="px-3 py-1.5 text-[13px] font-medium text-[#57534E] hover:bg-[#F5F5F4] rounded-[8px] transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={!bulkFile || isUploading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-50 rounded-[8px] transition-colors cursor-pointer"
                >
                  {isUploading && <Loader2 size={13} className="animate-spin" />}
                  <span>Upload and Process</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
