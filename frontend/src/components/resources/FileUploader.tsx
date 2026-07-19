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
      </div>

      <div className="flex-1 space-y-8">
        {/* Drag & Drop Zone */}
        {!file ? (
          <div 
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              "relative border-2 border-dashed rounded-[20px] p-12 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 group overflow-hidden",
              isDragging 
                ? "border-[#12806B] bg-[#E3F2EF]/40 scale-[1.01]" 
                : "border-[#E3E7EE] bg-[#F5F6FA] hover:border-[#12806B]/50 hover:bg-[#E3F2EF]/20"
            )}
          >
            <div className="w-20 h-20 bg-[#E3F2EF] text-[#12806B] rounded-[16px] flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-all duration-500">
              <UploadCloud size={40} />
            </div>
            
            <div className="text-center space-y-2 relative z-10">
              <p className="font-bold text-[16px] text-[#14171F]">Drag files here</p>
              <p className="text-[13px] font-medium text-[#5E6573]">
                or <span className="text-[#12806B] font-bold hover:underline">browse locally</span>
              </p>
            </div>
            
            <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" />
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="p-6 bg-white border border-[#E3E7EE] rounded-[20px] shadow-sm relative overflow-hidden group">
               <div className="flex items-center gap-5 relative z-10">
                  <div className="w-14 h-14 bg-[#E3F2EF] text-[#12806B] rounded-[12px] flex items-center justify-center">
                     <FileText size={28} />
                  </div>
                  <div className="flex-1 min-w-0">
                     <p className="font-bold text-[#14171F] truncate text-[15px]">{file.name}</p>
                     <p className="text-[12px] text-[#5E6573] font-bold uppercase tracking-wider tabular-nums">
                       {(file.size / (1024 * 1024)).toFixed(2)} MB
                     </p>
                  </div>
                  {!isUploading && !success && (
                    <button onClick={() => setFile(null)} className="text-rose-400 hover:text-rose-600 p-2 hover:bg-rose-50 rounded-[8px] transition-all cursor-pointer">
                      <Trash2 size={20} />
                    </button>
                  )}
                  {success && (
                    <div className="text-emerald-500 animate-in zoom-in duration-300">
                       <CheckCircle size={28} className="fill-current bg-white rounded-full" />
                    </div>
                  )}
               </div>

               {isUploading && (
                 <div className="mt-6 space-y-3">
                    <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest tabular-nums">
                       <span className="text-[#12806B] animate-pulse">Syncing to Cloud...</span>
                       <span className="text-[#5E6573]">{progress}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-[#E3E7EE] rounded-full overflow-hidden">
                       <div 
                        className="h-full bg-gradient-to-r from-[#1A8F7A] to-[#0F6B5B] transition-all duration-300 ease-out"
                        style={{ width: `${progress}%` }}
                       />
                    </div>
                 </div>
               )}
            </div>
          </div>
        )}

        <div className="space-y-6 pt-4">
           <div className="space-y-2">
              <label className="text-[12px] font-bold text-[#5E6573] uppercase tracking-wider ml-1">Assign to Period</label>
              <select 
                value={selectedWeek}
                onChange={(e) => setSelectedWeek(e.target.value)}
                disabled={isUploading || success}
                className="w-full h-[44px] px-4 bg-white border border-[#E3E7EE] rounded-[8px] font-medium text-[#14171F] outline-none focus:border-[#12806B] focus:ring-4 focus:ring-[#12806B]/15"
              >
                <option value="null">General Resources</option>
                {[...Array(12)].map((_, i) => (
                  <option key={i+1} value={i+1}>Week {i+1}</option>
                ))}
              </select>
           </div>
        </div>

        {error && (
          <div className="flex items-center gap-3 p-4 bg-rose-50 text-rose-600 rounded-[8px] text-[13px] font-bold border border-rose-100">
            <AlertCircle size={20} className="shrink-0" />
            {error}
          </div>
        )}
      </div>

      <div className="pt-10 flex flex-col gap-3">
        {success ? (
          <div className="w-full h-[44px] bg-emerald-50 text-emerald-600 font-bold rounded-[8px] flex items-center justify-center gap-2">
             <CheckCircle2 size={20} />
             MATERIAL UPLOADED
          </div>
        ) : (
          <>
            <button
              onClick={uploadFile}
              disabled={isUploading || !file}
              className="w-full btn-primary h-[44px] text-[14px] font-bold shadow-[0_10px_24px_rgba(18,128,107,0.25)] disabled:opacity-50 transition-all rounded-[8px] cursor-pointer"
            >
              {isUploading ? <Loader2 size={20} className="animate-spin" /> : 'Start Hub Upload'}
            </button>
            <button
              onClick={onCancel}
              disabled={isUploading}
              className="w-full btn-ghost h-[44px] text-[14px] font-bold rounded-[8px] cursor-pointer"
            >
              Cancel
            </button>
          </>
        )}
      </div>
    </div>
  )
}
