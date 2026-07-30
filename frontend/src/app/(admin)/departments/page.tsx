"use client";

import { useState, useEffect } from "react";
import { Building2, Plus, Users, BookOpen, Trash2, X, Loader2 } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ name: "", institutionId: "", adminId: "" });

  const [deptToDelete, setDeptToDelete] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchDepartments = async () => {
    try {
      const res = await fetch("/api/admin/departments");
      const data = res.ok ? await res.json() : [];
      setDepartments(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setDepartments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    try {
      const res = await fetch("/api/admin/departments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setIsAdding(false);
        setFormData({ name: "", institutionId: "", adminId: "" });
        await fetchDepartments();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const confirmDelete = async () => {
    if (!deptToDelete) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/departments/${deptToDelete.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDeptToDelete(null);
        await fetchDepartments();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader
          overline="ADMINISTRATION"
          title="Departments"
          description="Organize institutional faculties, course curricula, and department heads."
        />

        <button
          type="button"
          onClick={() => setIsAdding(!isAdding)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] rounded-[8px] transition-colors cursor-pointer shrink-0"
        >
          <Plus size={16} strokeWidth={1.5} />
          <span>Add Department</span>
        </button>
      </div>

      {/* CREATE FORM CARD */}
      {isAdding && (
        <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
            <h3 className="text-[14px] font-semibold text-[#1C1917]">
              Create New Department
            </h3>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="p-1 rounded-[6px] text-[#78716C] hover:bg-[#F5F5F4] transition-colors cursor-pointer"
            >
              <X size={15} strokeWidth={1.5} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[12px] font-medium text-[#57534E]">
                Department Name <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Department of Computer Science & Software Engineering"
                className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E7E5E4]">
              <button
                type="button"
