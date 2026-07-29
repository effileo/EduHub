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

              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">
                  Course Title <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleFieldChange("name", e.target.value)}
                  placeholder="e.g. Data Structures and Algorithms"
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] focus:outline-none focus:border-[#0F766E]"
                />
                {errors.name && <p className="text-[11px] text-[#B91C1C]">{errors.name}</p>}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[12px] font-medium text-[#57534E]">
                Description (Optional)
              </label>
              <textarea
                rows={2}
                value={formData.description}
                onChange={(e) => handleFieldChange("description", e.target.value)}
                placeholder="Course syllabus summary and learning objectives..."
                className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E7E5E4]">
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">
                  Assign Faculty Lead <span className="text-[#B91C1C]">*</span>
                </label>
                <select
                  value={formData.lecturerId}
                  onChange={(e) => handleFieldChange("lecturerId", e.target.value)}
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] focus:outline-none focus:border-[#0F766E]"
                >
                  <option value="">Select Lecturer</option>
                  {lecturers.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.email})
                    </option>
                  ))}
                </select>
                {errors.lecturerId && (
                  <p className="text-[11px] text-[#B91C1C]">{errors.lecturerId}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[12px] font-medium text-[#57534E]">
                  Enroll Student (Optional)
                </label>
                <select
                  value={formData.studentId}
                  onChange={(e) => handleFieldChange("studentId", e.target.value)}
                  className="w-full px-3 py-2 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] focus:outline-none focus:border-[#0F766E]"
                >
                  <option value="">Select Student</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.email})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E7E5E4]">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-3 py-1.5 text-[13px] font-medium text-[#57534E] hover:bg-[#F5F5F4] rounded-[8px] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-50 rounded-[8px] transition-colors cursor-pointer"
              >
                {isSubmitting && <Loader2 size={13} className="animate-spin" />}
                <span>Register Course</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* COURSES GRID */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-36 bg-white rounded-[12px] border border-[#E7E5E4] animate-pulse"
            />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses registered"
          description="Register your first course module and assign instructional faculty."
          actionLabel="Add Course"
          onAction={() => setIsAdding(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((course) => {
            const lecturerEnrollment = course.enrollments?.find(
              (e: any) => e.role === "LECTURER"
            );
            const studentEnrollments =
              course.enrollments?.filter((e: any) => e.role === "STUDENT") || [];

            const deptMatch = course.description?.match(/^\[(.*?)\]\s*(.*)$/);
            const deptTag = deptMatch ? deptMatch[1] : null;
            const cleanDesc = deptMatch ? deptMatch[2] : course.description;

            return (
              <div
                key={course.id}
                className="bg-white rounded-[12px] border border-[#E7E5E4] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col justify-between hover:border-[#0F766E]/40 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-[999px] text-[11px] font-medium bg-[#F0FDFA] text-[#0F766E] border border-[#0F766E]/20">
                        {course.id}
                      </span>
                      {deptTag && (
                        <span className="text-[11px] text-[#57534E] bg-[#FAFAF9] border border-[#E7E5E4] px-1.5 py-0.5 rounded-[4px]">
                          {deptTag}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setCourseToDelete({ id: course.id, name: course.name })}
                      className="p-1 text-[#78716C] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-[6px] transition-colors cursor-pointer"
                      title="Delete course"
                    >
                      <Trash2 size={14} strokeWidth={1.5} />
                    </button>
                  </div>

                  <h3 className="text-[15px] font-semibold text-[#1C1917] mb-1 leading-snug">
                    {course.name}
                  </h3>
                  <p className="text-[12px] text-[#57534E] line-clamp-2 leading-relaxed mb-4">
                    {cleanDesc || "No description provided."}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E7E5E4] space-y-1.5 text-[12px]">
                  <div className="flex justify-between items-center text-[#78716C]">
                    <span>Faculty Lead</span>
                    <span className="font-semibold text-[#1C1917]">
                      {lecturerEnrollment?.user?.name || "Unassigned"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[#78716C]">
                    <span>Enrolled Students</span>
                    <span className="font-semibold text-[#1C1917] tabular-nums">
                      {studentEnrollments.length}{" "}
                      {studentEnrollments.length === 1 ? "student" : "students"}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SUCCESS CONFIRMATION MODAL */}
      {createdCourseSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/40 backdrop-blur-xs">
          <div className="bg-white w-full max-w-sm rounded-[12px] p-5 shadow-lg border border-[#E7E5E4] space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-[#E7E5E4] text-[#15803D]">
              <CheckCircle2 size={18} strokeWidth={2} />
              <h3 className="text-[15px] font-semibold text-[#1C1917]">Course Registered</h3>
            </div>

            <div className="p-3 bg-[#FAFAF9] rounded-[8px] border border-[#E7E5E4] space-y-1.5 text-[12px]">
              <div className="flex justify-between">
                <span className="text-[#78716C]">Course:</span>
                <span className="font-semibold text-[#1C1917]">
                  {createdCourseSuccess.id}: {createdCourseSuccess.name}
                </span>
              </div>
              {createdCourseSuccess.department && (
                <div className="flex justify-between">
                  <span className="text-[#78716C]">Department:</span>
                  <span className="font-semibold text-[#0F766E]">
                    {createdCourseSuccess.department}
                  </span>
                </div>
              )}
              {createdCourseSuccess.lecturer && (
                <div className="flex justify-between">
                  <span className="text-[#78716C]">Faculty Lead:</span>
                  <span className="font-semibold text-[#1C1917]">
                    {createdCourseSuccess.lecturer}
                  </span>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setCreatedCourseSuccess(null)}
                className="px-3.5 py-1.5 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] rounded-[8px] transition-colors cursor-pointer"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {courseToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/40 backdrop-blur-xs">
          <div className="bg-white w-full max-w-sm rounded-[12px] p-5 shadow-lg border border-[#E7E5E4] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E7E5E4]">
              <h3 className="text-[15px] font-semibold text-[#1C1917]">Delete Course</h3>
              <button
                type="button"
                onClick={() => {
                  setCourseToDelete(null);
                  setDeleteError(null);
                }}
                className="p-1 rounded-[6px] text-[#78716C] hover:bg-[#F5F5F4] transition-colors cursor-pointer"
              >
                <X size={15} strokeWidth={1.5} />
              </button>
            </div>

            <p className="text-[13px] text-[#57534E] leading-relaxed">
              Are you sure you want to remove <strong className="text-[#1C1917]">"{courseToDelete.name}" ({courseToDelete.id})</strong>? This will remove all materials, assignments, and timetable allocations.
            </p>

            {deleteError && (
              <p className="text-[12px] text-[#B91C1C] bg-[#FEF2F2] p-2.5 rounded-[6px] border border-[#B91C1C]/20">
                {deleteError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E7E5E4]">
              <button
                type="button"
                onClick={() => {
                  setCourseToDelete(null);
                  setDeleteError(null);
                }}
                className="px-3 py-1.5 text-[13px] font-medium text-[#57534E] hover:bg-[#F5F5F4] rounded-[8px] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={isDeleting}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-white bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-50 rounded-[8px] transition-colors cursor-pointer"
              >
                {isDeleting && <Loader2 size={13} className="animate-spin" />}
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
