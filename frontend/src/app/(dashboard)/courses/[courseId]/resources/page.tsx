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

