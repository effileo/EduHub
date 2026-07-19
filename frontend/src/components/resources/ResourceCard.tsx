"use client";

import { useState } from "react";
import {
  FileText,
  File,
  Download,
  Trash2,
  Loader2,
  FileArchive,
  PlayCircle,
  ImageIcon,
  FileCode,
  ExternalLink,
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface ResourceCardProps {
  resource: any;
  isLecturer: boolean;
  onDelete: (id: string, title?: string) => void;
  onUpdate: (resource: any) => void;
}

export default function ResourceCard({
  resource,
  isLecturer,
  onDelete,
}: ResourceCardProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  const getFileTypeConfig = (type: string) => {
    const t = (type || "").toLowerCase();
    if (t.includes("pdf"))
      return {
        icon: FileText,
        color: "text-[#B91C1C]",
        bg: "bg-[#FEF2F2]",
        label: "PDF",
      };
    if (t.includes("video") || t.includes("mp4"))
      return {
        icon: PlayCircle,
        color: "text-[#0F766E]",
        bg: "bg-[#F0FDFA]",
        label: "Video",
      };
    if (t.includes("image"))
      return {
        icon: ImageIcon,
        color: "text-[#15803D]",
        bg: "bg-[#F0FDF4]",
        label: "Image",
      };
    if (t.includes("zip") || t.includes("archive") || t.includes("rar"))
      return {
        icon: FileArchive,
        color: "text-[#B45309]",
        bg: "bg-[#FFFBEB]",
        label: "Archive",
      };
    if (t.includes("code") || t.includes("js") || t.includes("py"))
      return {
        icon: FileCode,
        color: "text-[#0F766E]",
        bg: "bg-[#F0FDFA]",
        label: "Code",
      };
    return {
      icon: File,
      color: "text-[#57534E]",
      bg: "bg-[#FAFAF9]",
      label: "File",
    };
  };

  const config = getFileTypeConfig(resource.fileType);
  const Icon = config.icon;

