"use client";

import { useState, useEffect, useRef, use } from "react";
import Link from "next/link";
import {
  UploadCloud,
  ChevronDown,
  FileText,
  Trash2,
  FileUp,
  Link2,
  FolderOpen,
  ArrowRight,
  Clock,
  Users,
  Loader2,
  AlertCircle,
  X,
  CheckCircle2,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import ResourceCard from "@/components/resources/ResourceCard";
import EmptyState from "@/components/ui/EmptyState";
import { useAuth } from "@/lib/AuthContext";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export default function CourseResourcesPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId: rawCourseId } = use(params);
  const courseId = decodeURIComponent(rawCourseId);
  const { user } = useAuth();
  const supabase = createClient();

  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<"STUDENT" | "LECTURER" | "ADMIN" | null>(null);
  const [expandedWeeks, setExpandedWeeks] = useState<Record<string, boolean>>({
    General: true,
    "Week 1": true,
    "Week 2": true,
  });

  // Upload Form State
  const [uploadMode, setUploadMode] = useState<"file" | "url">("file");
  const [title, setTitle] = useState("");
  const [selectedWeek, setSelectedWeek] = useState<string>("1");
  const [externalUrl, setExternalUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // In-App Delete Confirmation Modal
  const [resourceToDelete, setResourceToDelete] = useState<{ id: string; title: string } | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const isLecturer =
    userRole === "LECTURER" ||
    userRole === "ADMIN" ||
    user?.role === "lecturer" ||
    user?.role === "admin";

  const fetchResources = async () => {
    try {
      const res = await fetch(`/api/resources?courseId=${encodeURIComponent(courseId)}`);
      if (res.ok) {
        const data = await res.json();
        setResources(Array.isArray(data) ? data : []);
      } else {
        setResources([]);
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      const authRes = await fetch("/api/auth/me", {
        headers: session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {},
      });
      if (authRes.ok) {
        const userData = await authRes.json();
        const resolvedRole = (
          userData.dbUser?.role ||
          userData.role ||
          user?.role ||
          "LECTURER"
        ).toUpperCase();
        setUserRole(resolvedRole as any);
      } else if (user?.role) {
        setUserRole(user.role.toUpperCase() as any);
      } else {
        setUserRole("LECTURER");
      }
    } catch (err) {
      console.error("Error fetching resources:", err);
      setResources([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [courseId, user]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setSelectedFile(file);
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ""));
      }
      setFormErrors((prev) => ({ ...prev, file: "" }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ""));
      }
      setFormErrors((prev) => ({ ...prev, file: "" }));
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!title.trim()) {
      errors.title = "Material title is required";
    }

    if (uploadMode === "file" && !selectedFile) {
      errors.file = "Please select a file to upload";
    }

    if (uploadMode === "url" && !externalUrl.trim()) {
      errors.url = "Please provide a resource URL";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setServerError(null);
    setIsSubmitting(true);

    try {
      let finalFileUrl = externalUrl.trim();
      let fileType = "application/pdf";

      if (uploadMode === "file" && selectedFile) {
        fileType = selectedFile.type || "application/octet-stream";

        const base64Data = await fileToBase64(selectedFile);
        const uploadRes = await fetch("/api/resources/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filename: selectedFile.name,
            contentType: selectedFile.type,
            base64: base64Data,
          }),
        });

        if (!uploadRes.ok) {
          const errData = await uploadRes.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to upload file. Verify server is running.");
        }

        const uploadData = await uploadRes.json();
        finalFileUrl = uploadData.url || uploadData.path;
      } else {
        if (finalFileUrl.includes("youtube.com") || finalFileUrl.includes("youtu.be")) {
          fileType = "video/mp4";
        } else if (finalFileUrl.endsWith(".pdf")) {
          fileType = "application/pdf";
        } else {
          fileType = "text/html";
        }
      }

      const weekVal = selectedWeek === "null" ? null : parseInt(selectedWeek);
      const metaRes = await fetch("/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          title: title.trim(),
          fileUrl: finalFileUrl,
          fileType,
          week: weekVal,
        }),
      });

      if (!metaRes.ok) {
        const metaErr = await metaRes.json().catch(() => ({}));
        throw new Error(metaErr.error || "Failed to save course resource metadata.");
      }

      setTitle("");
      setSelectedFile(null);
      setExternalUrl("");
      if (fileInputRef.current) fileInputRef.current.value = "";

      const periodLabel = weekVal ? `Week ${weekVal}` : "General Resources";
      setSuccessMessage(`"${title}" published to ${periodLabel}.`);
      setTimeout(() => setSuccessMessage(null), 4000);

      await fetchResources();
    } catch (err: any) {
      console.error("Upload error:", err);
      setServerError(
        err.message ||
          "Could not complete upload. Please check your network connection or server status."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!resourceToDelete) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const res = await fetch(`/api/resources/${resourceToDelete.id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to delete resource");
      }
      setResourceToDelete(null);
      await fetchResources();
    } catch (err: any) {
      setDeleteError(err.message || "Could not delete resource");
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleWeek = (weekName: string) => {
    setExpandedWeeks((prev) => ({ ...prev, [weekName]: !prev[weekName] }));
  };

  const grouped = resources.reduce((acc, curr) => {
    const w = curr.week === null || curr.week === undefined ? "General" : `Week ${curr.week}`;
    if (!acc[w]) acc[w] = [];
    acc[w].push(curr);
    return acc;
  }, {} as Record<string, any[]>);

  if (!grouped["General"]) grouped["General"] = [];
  for (let i = 1; i <= 12; i++) {
    if (!grouped[`Week ${i}`]) grouped[`Week ${i}`] = [];
  }

  const sortedWeeks = (Object.entries(grouped) as [string, any[]][]).sort(([a], [b]) => {
    if (a === "General") return -1;
    if (b === "General") return 1;
    return parseInt(a.replace("Week ", "")) - parseInt(b.replace("Week ", ""));
  });

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader
          overline="RESOURCES"
          title="Course Materials"
          description={`Curriculum, lecture slides, and reference files for ${courseId}.`}
        />
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center px-2.5 py-1 rounded-[999px] text-[11px] font-medium bg-[#F0FDFA] text-[#0F766E] border border-[#0F766E]/20">
            {courseId}
          </span>
          <span className="text-[12px] text-[#78716C]">
            {isLecturer ? "Faculty View" : "Student View"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {/* UPLOAD FORM (LECTURER / ADMIN) */}
          {isLecturer && (
            <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4]">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-[6px] bg-[#F0FDFA] text-[#0F766E] border border-[#0F766E]/20">
                    <UploadCloud size={16} strokeWidth={1.5} />
                  </div>
                  <h3 className="text-[14px] font-semibold text-[#1C1917]">
                    Upload Course Material
                  </h3>
                </div>

                <div className="flex items-center bg-[#FAFAF9] p-0.5 rounded-[8px] border border-[#E7E5E4]">
                  <button
                    type="button"
                    onClick={() => setUploadMode("file")}
                    className={cn(
                      "px-2.5 py-1 text-[11px] font-medium rounded-[6px] transition-colors cursor-pointer flex items-center gap-1",
                      uploadMode === "file"
                        ? "bg-white text-[#0F766E] shadow-xs"
                        : "text-[#78716C] hover:text-[#1C1917]"
                    )}
                  >
                    <FileUp size={12} strokeWidth={1.5} /> File
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadMode("url")}
                    className={cn(
                      "px-2.5 py-1 text-[11px] font-medium rounded-[6px] transition-colors cursor-pointer flex items-center gap-1",
                      uploadMode === "url"
                        ? "bg-white text-[#0F766E] shadow-xs"
                        : "text-[#78716C] hover:text-[#1C1917]"
                    )}
                  >
                    <Link2 size={12} strokeWidth={1.5} /> Web Link
                  </button>
                </div>
              </div>

              {serverError && (
                <div className="p-3 bg-[#FEF2F2] border border-[#B91C1C]/20 rounded-[8px] flex items-start gap-2 text-[12px] text-[#B91C1C]">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <p>{serverError}</p>
                </div>
              )}

              {successMessage && (
                <div className="p-3 bg-[#F0FDF4] border border-[#15803D]/20 rounded-[8px] flex items-center gap-2 text-[12px] text-[#15803D]">
                  <CheckCircle2 size={15} className="shrink-0" />
                  <p>{successMessage}</p>
                </div>
              )}

              <form onSubmit={handleUploadSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-8 space-y-1">
                    <label className="text-[12px] font-medium text-[#57534E]">
                      Material Title <span className="text-[#B91C1C]">*</span>
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        if (formErrors.title) setFormErrors((prev) => ({ ...prev, title: "" }));
                      }}
                      placeholder="e.g. Lecture 1: Algorithm Complexity & Big-O"
                      className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                    />
                    {formErrors.title && (
                      <p className="text-[11px] text-[#B91C1C]">{formErrors.title}</p>
                    )}
                  </div>

                  <div className="sm:col-span-4 space-y-1">
                    <label className="text-[12px] font-medium text-[#57534E]">
                      Academic Period
                    </label>
                    <select
                      value={selectedWeek}
                      onChange={(e) => setSelectedWeek(e.target.value)}
                      className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                    >
                      <option value="null">General Syllabus</option>
                      {[...Array(12)].map((_, i) => (
                        <option key={i + 1} value={i + 1}>
                          Week {i + 1}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {uploadMode === "file" ? (
                  <div className="space-y-1">
                    <label className="text-[12px] font-medium text-[#57534E]">
                      Attach File (PDF, Slides, DOCX) <span className="text-[#B91C1C]">*</span>
                    </label>

                    {!selectedFile ? (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={cn(
                          "border border-dashed rounded-[8px] p-5 flex flex-col items-center justify-center cursor-pointer transition-colors text-center",
                          formErrors.file
                            ? "border-[#B91C1C] bg-[#FEF2F2]/40"
                            : isDragging
                            ? "border-[#0F766E] bg-[#F0FDFA]"
                            : "border-[#E7E5E4] bg-[#FAFAF9] hover:border-[#0F766E]/50"
                        )}
                      >
                        <UploadCloud size={20} strokeWidth={1.5} className="text-[#0F766E] mb-1" />
                        <p className="text-[12px] font-medium text-[#1C1917]">
                          Click to browse file <span className="text-[#78716C] font-normal">or drop here</span>
                        </p>
                        <p className="text-[11px] text-[#78716C] mt-0.5">
                          PDF, PPTX, DOCX, ZIP (Up to 50MB)
                        </p>
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </div>
                    ) : (
                      <div className="p-3 bg-[#FAFAF9] border border-[#E7E5E4] rounded-[8px] flex items-center justify-between">
                        <div className="flex items-center gap-2 truncate">
                          <FileText size={16} strokeWidth={1.5} className="text-[#0F766E] shrink-0" />
                          <div className="truncate text-left">
                            <p className="text-[13px] font-medium text-[#1C1917] truncate">
                              {selectedFile.name}
                            </p>
                            <p className="text-[11px] text-[#78716C] tabular-nums">
                              {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedFile(null);
                            if (fileInputRef.current) fileInputRef.current.value = "";
                          }}
                          className="p-1.5 text-[#78716C] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-[6px] transition-colors cursor-pointer"
                        >
                          <Trash2 size={14} strokeWidth={1.5} />
                        </button>
                      </div>
                    )}

                    {formErrors.file && (
                      <p className="text-[11px] text-[#B91C1C]">{formErrors.file}</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-1">
                    <label className="text-[12px] font-medium text-[#57534E]">
                      Resource Link / URL <span className="text-[#B91C1C]">*</span>
                    </label>
                    <div className="relative">
                      <Link2
                        size={15}
                        strokeWidth={1.5}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#78716C]"
                      />
                      <input
                        type="url"
                        placeholder="https://example.com/syllabus.pdf or video URL"
                        value={externalUrl}
                        onChange={(e) => {
                          setExternalUrl(e.target.value);
                          if (formErrors.url) setFormErrors((prev) => ({ ...prev, url: "" }));
                        }}
                        className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-white border border-[#E7E5E4] rounded-[8px] text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
                      />
                    </div>
                    {formErrors.url && (
                      <p className="text-[11px] text-[#B91C1C]">{formErrors.url}</p>
                    )}
                  </div>
                )}

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-50 rounded-[8px] transition-colors cursor-pointer"
                  >
                    {isSubmitting ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <UploadCloud size={14} strokeWidth={1.5} />
                    )}
                    <span>{isSubmitting ? "Uploading..." : "Publish Material"}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* CURRICULUM ACCORDION LIST */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-1">
              <h2 className="text-[14px] font-semibold text-[#1C1917]">Curriculum Library</h2>
              <span className="text-[12px] text-[#78716C] tabular-nums">
                {resources.length} {resources.length === 1 ? "resource" : "resources"} total
              </span>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-16 bg-white rounded-[12px] border border-[#E7E5E4] animate-pulse"
                  />
                ))}
              </div>
            ) : (
              sortedWeeks.map(([weekName, weekResources]) => {
                const isExpanded =
                  expandedWeeks[weekName] ??
                  (weekResources.length > 0 || weekName === "Week 1" || weekName === "General");

                return (
                  <div
                    key={weekName}
                    className="bg-white rounded-[12px] border border-[#E7E5E4] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                  >
                    <button
                      type="button"
                      onClick={() => toggleWeek(weekName)}
                      className="w-full flex items-center justify-between p-3.5 px-4 hover:bg-[#FAFAF9] transition-colors cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-[12px] font-semibold text-[#0F766E] bg-[#F0FDFA] border border-[#0F766E]/20 px-2 py-0.5 rounded-[4px] tabular-nums">
                          {weekName === "General" ? "GEN" : weekName.replace("Week ", "W")}
                        </span>
                        <div>
                          <h4 className="text-[13px] font-semibold text-[#1C1917]">
                            {weekName === "General" ? "General Syllabus & Setup" : weekName}
                          </h4>
                          <span className="text-[11px] text-[#78716C] tabular-nums">
                            {weekResources.length}{" "}
                            {weekResources.length === 1 ? "file available" : "files available"}
                          </span>
                        </div>
                      </div>

                      <ChevronDown
                        size={16}
                        strokeWidth={1.5}
                        className={cn(
                          "text-[#78716C] transition-transform duration-200",
                          isExpanded && "rotate-180"
                        )}
                      />
                    </button>

                    {isExpanded && (
                      <div className="p-4 pt-1 border-t border-[#E7E5E4] bg-[#FAFAF9]">
                        {weekResources.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
                            {weekResources.map((resource) => (
                              <ResourceCard
                                key={resource.id}
                                resource={resource}
                                isLecturer={isLecturer}
                                onDelete={(id, t) =>
                                  setResourceToDelete({ id, title: t || resource.title })
                                }
                                onUpdate={fetchResources}
                              />
                            ))}
                          </div>
                        ) : (
                          <div className="py-6 text-center text-[#78716C]">
                            <FolderOpen size={20} strokeWidth={1.5} className="mx-auto mb-1.5 text-[#A8A29E]" />
                            <p className="text-[12px]">
                              {isLecturer
                                ? `No materials posted for ${weekName}.`
                                : `No materials published for ${weekName} yet.`}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* SIDEBAR METRICS */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-3">
            <h3 className="text-[13px] font-semibold text-[#1C1917]">Repository Overview</h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-[#FAFAF9] rounded-[8px] border border-[#E7E5E4]">
                <p className="text-[11px] text-[#78716C]">Total Files</p>
                <p className="text-[20px] font-semibold text-[#1C1917] tabular-nums mt-0.5">
                  {resources.length}
                </p>
              </div>
              <div className="p-3 bg-[#FAFAF9] rounded-[8px] border border-[#E7E5E4]">
                <p className="text-[11px] text-[#78716C]">Active Weeks</p>
                <p className="text-[20px] font-semibold text-[#1C1917] tabular-nums mt-0.5">
                  {Object.keys(grouped).filter((k) => grouped[k].length > 0).length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-2">
            <h3 className="text-[13px] font-semibold text-[#1C1917] mb-2">Shortcuts</h3>
            <Link
              href={isLecturer ? "/lecturer/grades" : "/student/grades"}
              className="flex items-center justify-between p-2.5 rounded-[8px] bg-[#FAFAF9] hover:bg-[#F5F5F4] border border-[#E7E5E4] text-[12px] font-medium text-[#1C1917] transition-colors"
            >
              <span className="flex items-center gap-2">
                <Clock size={14} strokeWidth={1.5} className="text-[#0F766E]" />
                Assignments and Grading
              </span>
              <ArrowRight size={13} strokeWidth={1.5} className="text-[#78716C]" />
            </Link>

            <Link
              href={isLecturer ? "/lecturer/office-hours" : "/student/office-hours"}
              className="flex items-center justify-between p-2.5 rounded-[8px] bg-[#FAFAF9] hover:bg-[#F5F5F4] border border-[#E7E5E4] text-[12px] font-medium text-[#1C1917] transition-colors"
            >
              <span className="flex items-center gap-2">
                <Users size={14} strokeWidth={1.5} className="text-[#0F766E]" />
                Office Hours
              </span>
              <ArrowRight size={13} strokeWidth={1.5} className="text-[#78716C]" />
            </Link>
          </div>
        </div>
      </div>

      {/* DELETE MODAL */}
      {resourceToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/40 backdrop-blur-xs">
          <div className="bg-white rounded-[12px] max-w-sm w-full p-5 shadow-lg border border-[#E7E5E4] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E7E5E4]">
              <h3 className="text-[15px] font-semibold text-[#1C1917]">Delete Resource</h3>
              <button
                type="button"
                onClick={() => setResourceToDelete(null)}
                className="p-1 rounded-[6px] text-[#78716C] hover:bg-[#F5F5F4] transition-colors cursor-pointer"
              >
                <X size={15} strokeWidth={1.5} />
              </button>
            </div>

            <p className="text-[13px] text-[#57534E] leading-relaxed">
              Are you sure you want to delete <strong className="text-[#1C1917]">"{resourceToDelete.title}"</strong>? This will permanently remove the material from the syllabus.
            </p>

            {deleteError && (
              <p className="text-[12px] text-[#B91C1C] bg-[#FEF2F2] p-2.5 rounded-[6px] border border-[#B91C1C]/20">
                {deleteError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E7E5E4]">
              <button
                type="button"
                onClick={() => setResourceToDelete(null)}
                disabled={isDeleting}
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
