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

  const handleDownload = async () => {
    if (resource.fileUrl) {
      window.open(resource.fileUrl, "_blank");
      return;
    }
    setIsDownloading(true);
    try {
      const res = await fetch(`/api/resources/${resource.id}`);
      const data = await res.json();
      const url = data.downloadUrl || data.fileUrl;
      if (url) {
        window.open(url, "_blank");
      }
    } catch (err) {
      console.error("Download failed:", err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-[#0F766E]/40 transition-colors flex flex-col justify-between group relative">
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div
            className={cn(
              "w-8 h-8 rounded-[6px] flex items-center justify-center shrink-0 border border-[#E7E5E4]",
              config.bg,
              config.color
            )}
          >
            <Icon size={16} strokeWidth={1.5} />
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-medium text-[#78716C] uppercase tracking-wider bg-[#FAFAF9] border border-[#E7E5E4] px-1.5 py-0.5 rounded-[4px]">
              {config.label}
            </span>
            {isLecturer && (
              <button
                type="button"
                onClick={() => onDelete(resource.id, resource.title)}
                className="p-1 text-[#78716C] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-[6px] transition-colors cursor-pointer"
                title="Delete resource"
              >
                <Trash2 size={13} strokeWidth={1.5} />
              </button>
            )}
          </div>
        </div>

        <h4 className="text-[14px] font-semibold text-[#1C1917] mb-1 line-clamp-2 leading-snug">
          {resource.title}
        </h4>

        <p className="text-[11px] text-[#78716C] tabular-nums">
          {resource.createdAt
            ? format(new Date(resource.createdAt), "MMM d, yyyy")
            : ""}
        </p>
      </div>

      <div className="pt-3 mt-3 border-t border-[#E7E5E4] flex items-center justify-end">
        <button
          type="button"
          onClick={handleDownload}
          disabled={isDownloading}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-medium text-[#0F766E] hover:bg-[#F0FDFA] rounded-[6px] transition-colors cursor-pointer"
        >
          {isDownloading ? (
            <Loader2 size={13} className="animate-spin" />
          ) : (
            <Download size={13} strokeWidth={1.5} />
          )}
          <span>Download</span>
        </button>
      </div>
    </div>
  );
}
