"use client"

import { useState } from 'react'
import { 
  FileText, Video, Image, File, Download, 
  MoreVertical, Trash2, Edit2, Loader2, FileArchive,
  PlayCircle, ImageIcon, FileCode, ExternalLink
} from 'lucide-react'
import { format } from 'date-fns'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

interface ResourceCardProps {
  resource: any
  isLecturer: boolean
  onDelete: (id: string) => void
  onUpdate: (resource: any) => void
}

export default function ResourceCard({ resource, isLecturer, onDelete, onUpdate }: ResourceCardProps) {
  const [isDownloading, setIsDownloading] = useState(false)
  const [showActions, setShowActions] = useState(false)

  const getFileTypeConfig = (type: string) => {
    const t = type.toLowerCase()
    if (t.includes('pdf')) return { 
      icon: FileText, 
      color: 'text-rose-500', 
      bg: 'bg-rose-50',
      label: 'PDF Document'
    }
    if (t.includes('video') || t.includes('mp4')) return { 
      icon: PlayCircle, 
      color: 'text-violet-500', 
      bg: 'bg-violet-50',
      label: 'Video Lecture'
    }
    if (t.includes('image')) return { 
      icon: ImageIcon, 
      color: 'text-emerald-500', 
      bg: 'bg-emerald-50',
      label: 'Image Resource'
    }
    if (t.includes('zip') || t.includes('archive') || t.includes('rar')) return { 
      icon: FileArchive, 
      color: 'text-amber-500', 
      bg: 'bg-amber-50',
      label: 'Compressed Archive'
    }
    if (t.includes('code') || t.includes('js') || t.includes('py')) return { 
      icon: FileCode, 
      color: 'text-blue-500', 
      bg: 'bg-blue-50',
      label: 'Code Sample'
    }
    return { 
      icon: File, 
      color: 'text-[var(--accent)]', 
      bg: 'bg-indigo-50',
      label: 'Material'
    }
  }

  const config = getFileTypeConfig(resource.fileType)

  const handleDownload = async () => {
    setIsDownloading(true)
    try {
      const res = await fetch(`/api/resources/${resource.id}`)
      const { downloadUrl } = await res.json()
      window.open(downloadUrl, '_blank')
    } catch (err) {
      console.error('Download failed:', err)
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <GlassCard 
      className="p-6 bg-white/30 border-white/40 hover:translate-y-[-4px] hover:shadow-xl hover:border-[var(--accent)]/20 transition-all duration-300 group flex flex-col items-center text-center relative overflow-hidden"
      draggable={isLecturer}
      onDragStart={(e) => e.dataTransfer.setData('resourceId', resource.id)}
    >
      {/* Background Decor */}
      <div className={cn("absolute -top-10 -right-10 w-24 h-24 rounded-full blur-2xl opacity-20 transition-opacity group-hover:opacity-40", config.bg)} />

      {/* Action Buttons (Lecturer Only) */}
      {isLecturer && (
        <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-[-4px] group-hover:translate-y-0">
          <button 
            onClick={() => {/* Rename Logic */}}
            className="p-2 bg-white/80 hover:bg-white rounded-lg text-[var(--text-muted)] hover:text-[var(--accent)] shadow-sm transition-all"
          >
            <Edit2 size={14} />
          </button>
          <button 
            onClick={() => onDelete(resource.id)}
            className="p-2 bg-white/80 hover:bg-rose-50 rounded-lg text-[var(--text-muted)] hover:text-rose-500 shadow-sm transition-all"
          >
            <Trash2 size={14} />
          </button>
        </div>
      )}

      {/* File Icon Zone */}
      <div className={cn(
        "w-16 h-16 rounded-[22px] flex items-center justify-center mb-5 shadow-inner transition-transform duration-500 group-hover:scale-110",
        config.bg, config.color
      )}>
        <config.icon size={32} />
      </div>

      {/* Metadata */}
      <div className="space-y-2 mb-6 flex-1">
        <h4 className="text-[15px] font-[800] text-[var(--text-heading)] line-clamp-2 leading-snug px-2">
          {resource.title}
        </h4>
        <div className="flex flex-col items-center gap-1">
           <Badge variant="indigo" className="text-[9px] py-0 px-2 bg-white/40 border-white/60">
              {resource.week ? `Week ${resource.week}` : 'General'}
           </Badge>
           <p className="text-[11px] font-[700] text-[var(--text-muted)] mt-1">
              {resource.uploader.name} • {format(new Date(resource.createdAt), 'MMM d')}
           </p>
        </div>
      </div>

      {/* Download Action */}
      <button 
        onClick={handleDownload}
        disabled={isDownloading}
        className="w-full btn-ghost py-2.5 rounded-xl text-[13px] font-[800] flex items-center justify-center gap-2 group-hover:bg-[var(--accent)] group-hover:text-white group-hover:border-transparent transition-all"
      >
        {isDownloading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <>
            <span>Download</span>
            <Download size={16} className="group-hover:translate-y-0.5 transition-transform" />
          </>
        )}
      </button>

      {/* File Detail Tag (Optional/Visual) */}
      <div className="absolute bottom-[-20px] left-[-20px] opacity-[0.03] pointer-events-none group-hover:opacity-[0.07] transition-opacity">
         <config.icon size={80} />
      </div>
    </GlassCard>
  )
}
