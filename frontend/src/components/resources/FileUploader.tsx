"use client"

import { useState, useRef } from 'react'
import { 
  Upload, X, File, Loader2, CheckCircle2, 
  AlertCircle, UploadCloud, FileText, Trash2,
  CheckCircle
} from 'lucide-react'
import { cn } from '@/lib/utils'
import Badge from '@/components/ui/Badge'

interface FileUploaderProps {
  courseId: string
  week?: number | null
  onComplete: (metadata: any) => void
  onCancel: () => void
}

export default function FileUploader({ courseId, week: initialWeek, onComplete, onCancel }: FileUploaderProps) {
  const [file, setFile] = useState<File | null>(null)
  const [progress, setProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [selectedWeek, setSelectedWeek] = useState<number | string>(initialWeek ?? 'null')
  
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0]
    if (selected) validateAndSetFile(selected)
  }

  const validateAndSetFile = (selected: File) => {
    if (selected.size > 50 * 1024 * 1024) {
      setError('File size exceeds 50MB limit')
      return
    }
    setFile(selected)
    setError(null)
    setSuccess(false)
    setProgress(0)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) validateAndSetFile(droppedFile)
  }

  const uploadFile = async () => {
    if (!file) return
    setIsUploading(true)
    setError(null)

    try {
      const res = await fetch('/api/resources/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, contentType: file.type })
      })
      
      const { uploadUrl, path, error: signError } = await res.json()
      if (signError) throw new Error(signError)

      const xhr = new XMLHttpRequest()
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          setProgress(Math.round((e.loaded / e.total) * 100))
        }
      }

      const promise = new Promise((resolve, reject) => {
        xhr.onload = () => (xhr.status >= 200 && xhr.status < 300) ? resolve(xhr.response) : reject(new Error('Upload failed'))
        xhr.onerror = () => reject(new Error('Upload error'))
      })

      xhr.open('PUT', uploadUrl)
      xhr.setRequestHeader('Content-Type', file.type)
      xhr.send(file)

      await promise

      const metadataRes = await fetch('/api/resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          title: file.name,
          fileType: file.type,
          week: selectedWeek === 'null' ? null : Number(selectedWeek),
          fileUrl: path
        })
      })

      if (!metadataRes.ok) throw new Error('Failed to save file metadata')
      
      const savedResource = await metadataRes.json()
      setSuccess(true)
      setTimeout(() => onComplete(savedResource), 1000)
    } catch (err: any) {
      setError(err.message || 'An error occurred during upload')
      setIsUploading(false)
    }
  }

  return (
    <div className="flex flex-col h-full p-8 font-[var(--font-body)]">
      <div className="flex justify-between items-center mb-10">
        <div>
           <p className="text-[10px] font-bold text-[#5E6573] uppercase tracking-[0.2em] mb-1">Knowledge Hub</p>
           <h3 className="text-[20px] font-bold text-[#14171F] font-[var(--font-heading)]">Upload Material</h3>
        </div>
        <button onClick={onCancel} className="p-2.5 hover:bg-[#E3F2EF] rounded-[8px] transition-colors text-[#5E6573] cursor-pointer">
          <X size={20} />
        </button>
