"use client";

import { useState, useEffect } from "react";
import {
  BookOpen,
  Plus,
  Users,
  Trash2,
  AlertTriangle,
  Loader2,
  GraduationCap,
  Building2,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import StatusBadge from "@/components/ui/StatusBadge";
import { cn } from "@/lib/utils";

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [lecturers, setLecturers] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    id: "",
    name: "",
    description: "",
    department: "",
    lecturerId: "",
    studentId: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const [createdCourseSuccess, setCreatedCourseSuccess] = useState<{
    id: string;
    name: string;
    department?: string;
    lecturer?: string;
    student?: string;
  } | null>(null);

  const [courseToDelete, setCourseToDelete] = useState<{ id: string; name: string } | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const [coursesRes, usersRes, deptsRes] = await Promise.all([
        fetch("/api/admin/courses"),
        fetch("/api/admin/users?limit=100"),
        fetch("/api/admin/departments"),
      ]);

      const coursesData = coursesRes.ok ? await coursesRes.json() : [];
      const usersData = usersRes.ok ? await usersRes.json() : { users: [] };
      const deptsData = deptsRes.ok ? await deptsRes.json() : [];

      setCourses(Array.isArray(coursesData) ? coursesData : []);
      setDepartments(Array.isArray(deptsData) ? deptsData : []);

      const allUsers = usersData.users || [];
      const faculty = allUsers.filter((u: any) => u.role === "LECTURER");
      const pupils = allUsers.filter((u: any) => u.role === "STUDENT");

      setLecturers(faculty);
      setStudents(pupils);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleFieldChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    setServerError(null);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.department.trim()) {
      newErrors.department = "Please select an academic department";
    }
    if (!formData.id.trim()) {
      newErrors.id = "Course code is required (e.g. CS101)";
    }
    if (!formData.name.trim()) {
      newErrors.name = "Course title is required (e.g. Data Structures)";
    }
    if (!formData.lecturerId.trim()) {
      newErrors.lecturerId = "Please assign a lecturer to lead this course";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const finalDescription = formData.department.trim()
        ? `[${formData.department.trim()}] ${formData.description.trim()}`.trim()
        : formData.description.trim();

      const payload = {
        id: formData.id.trim().toUpperCase(),
        name: formData.name.trim(),
        description: finalDescription,
        department: formData.department.trim(),
        lecturerId: formData.lecturerId,
        studentId: formData.studentId || undefined,
      };

      const res = await fetch("/api/admin/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        const selectedLecturer = lecturers.find((l) => l.id === formData.lecturerId)?.name;
        const selectedStudent = students.find((s) => s.id === formData.studentId)?.name;

        setCreatedCourseSuccess({
          id: data.id || formData.id.trim().toUpperCase(),
          name: data.name || formData.name.trim(),
          department: formData.department.trim(),
          lecturer: selectedLecturer,
          student: selectedStudent,
        });

        setIsAdding(false);
        setFormData({
          id: "",
          name: "",
          description: "",
          department: "",
          lecturerId: "",
          studentId: "",
        });
        await fetchData();
      } else {
        const errData = await res.json().catch(() => ({}));
        setServerError(errData.error || "Failed to create course.");
      }
    } catch (err: any) {
      setServerError(err.message || "Network error submitting course.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!courseToDelete) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/admin/courses/${courseToDelete.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCourseToDelete(null);
        await fetchData();
      } else {
        const errData = await res.json().catch(() => ({}));
        setDeleteError(errData.error || "Failed to delete course.");
      }
    } catch (err: any) {
      setDeleteError(err.message || "Failed to delete course.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader
          overline="ADMINISTRATION"
          title="Courses & Curricula"
          description="Create and organize academic modules, assign faculty leads, and enroll students."
        />

        <button
          type="button"
          onClick={() => {
            setIsAdding(!isAdding);
            setErrors({});
            setServerError(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] rounded-[8px] transition-colors cursor-pointer shrink-0"
        >
          <Plus size={16} strokeWidth={1.5} />
          <span>Add Course</span>
        </button>
      </div>

      {/* CREATE COURSE FORM */}
      {isAdding && (
        <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
            <h3 className="text-[14px] font-semibold text-[#1C1917]">Register New Course</h3>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="p-1 rounded-[6px] text-[#78716C] hover:bg-[#F5F5F4] transition-colors cursor-pointer"
            >
              <X size={15} strokeWidth={1.5} />
            </button>
          </div>

          {serverError && (
            <div className="p-3 bg-[#FEF2F2] border border-[#B91C1C]/20 rounded-[8px] text-[12px] text-[#B91C1C] flex items-center gap-2">
              <AlertCircle size={14} className="shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[12px] font-medium text-[#57534E]">
                Department <span className="text-[#B91C1C]">*</span>
              </label>
              <select
                value={formData.department}
                onChange={(e) => handleFieldChange("department", e.target.value)}
                className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] focus:outline-none focus:border-[#0F766E]"
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
              {errors.department && (
                <p className="text-[11px] text-[#B91C1C]">{errors.department}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">
                  Course Code <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  value={formData.id}
                  onChange={(e) => handleFieldChange("id", e.target.value.toUpperCase())}
                  placeholder="e.g. CS101, MATH201"
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] focus:outline-none focus:border-[#0F766E]"
                />
                {errors.id && <p className="text-[11px] text-[#B91C1C]">{errors.id}</p>}
              </div>
