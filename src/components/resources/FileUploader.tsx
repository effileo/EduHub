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
    <div className="flex flex-col h-full p-8">
      <div className="flex justify-between items-center mb-10">
        <div>
           <p className="text-[10px] font-[800] text-[var(--text-muted)] uppercase tracking-[0.2em] mb-1">Knowledge Hub</p>
           <h3 className="text-[20px] font-[800] text-[var(--text-heading)] font-[var(--font-display)]">Upload Material</h3>
        </div>
        <button onClick={onCancel} className="p-2.5 hover:bg-white/60 rounded-xl transition-colors text-[var(--text-muted)]">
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
              "relative border-2 border-dashed rounded-[32px] p-12 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 group overflow-hidden",
              isDragging 
                ? "border-[var(--accent)] bg-[var(--accent)]/5 scale-[1.01]" 
                : "border-white/60 bg-white/20 hover:border-[var(--accent)]/40 hover:bg-white/40"
            )}
          >
            <div className="absolute top-[-20px] right-[-20px] w-32 h-32 bg-[var(--accent)]/5 rounded-full blur-3xl group-hover:bg-[var(--accent)]/10 transition-colors" />
            
            <div className="w-20 h-20 bg-white/60 text-[var(--accent)] rounded-[24px] flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 group-hover:shadow-indigo-200/50 transition-all duration-500">
              <UploadCloud size={40} />
            </div>
            
            <div className="text-center space-y-2 relative z-10">
              <p className="font-[800] text-[16px] text-[var(--text-heading)]">Drag files here</p>
              <p className="text-[13px] font-medium text-[var(--text-muted)]">
                or <span className="text-[var(--accent)] font-[700] hover:underline">browse locally</span>
              </p>
            </div>
            
            <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" />
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="p-6 bg-white/60 border border-white rounded-[28px] shadow-sm relative overflow-hidden group">
               {success && (
                 <div className="absolute inset-0 bg-[var(--grad-emerald)] opacity-10 animate-in fade-in duration-500" />
               )}
               <div className="flex items-center gap-5 relative z-10">
                  <div className="w-14 h-14 bg-[var(--accent)]/10 text-[var(--accent)] rounded-2xl flex items-center justify-center">
                     <FileText size={28} />
                  </div>
                  <div className="flex-1 min-w-0">
                     <p className="font-[800] text-[var(--text-heading)] truncate text-[15px]">{file.name}</p>
                     <p className="text-[12px] text-[var(--text-muted)] font-[700] uppercase tracking-wider">
                       {(file.size / (1024 * 1024)).toFixed(2)} MB
                     </p>
                  </div>
                  {!isUploading && !success && (
                    <button onClick={() => setFile(null)} className="text-rose-400 hover:text-rose-600 p-2 hover:bg-rose-50 rounded-xl transition-all">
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
                    <div className="flex justify-between text-[11px] font-[800] uppercase tracking-widest">
                       <span className="text-[var(--accent)] animate-pulse">Syncing to Cloud...</span>
                       <span className="text-[var(--text-secondary)]">{progress}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/50 rounded-full overflow-hidden border border-white/40">
                       <div 
                        className="h-full bg-[var(--grad-primary)] transition-all duration-300 ease-out"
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
              <label className="text-[12px] font-[800] text-[var(--text-muted)] uppercase tracking-wider ml-1">Assign to Period</label>
              <select 
                value={selectedWeek}
                onChange={(e) => setSelectedWeek(e.target.value)}
                disabled={isUploading || success}
                className="input-glass h-[52px] px-5 font-[700] appearance-none"
              >
                <option value="null">General Resources</option>
                {[...Array(12)].map((_, i) => (
                  <option key={i+1} value={i+1}>Week {i+1}</option>
                ))}
              </select>
           </div>
        </div>

        {error && (
          <div className="flex items-center gap-3 p-4 bg-rose-50 text-rose-600 rounded-2xl text-[13px] font-[700] border border-rose-100 animate-in shake-1">
            <AlertCircle size={20} className="shrink-0" />
            {error}
          </div>
        )}
      </div>

      <div className="pt-10 flex flex-col gap-3">
        {success ? (
          <div className="w-full h-[56px] bg-emerald-50 text-emerald-600 font-[900] rounded-[22px] flex items-center justify-center gap-2 animate-in slide-in-from-bottom-4">
             <CheckCircle2 size={20} />
             MATERIAL UPLOADED
          </div>
        ) : (
          <>
            <button
              onClick={uploadFile}
              disabled={isUploading || !file}
              className="w-full btn-primary h-[56px] text-[15px] font-[800] shadow-xl shadow-[rgba(99,102,241,0.2)] disabled:opacity-50 disabled:grayscale transition-all"
            >
              {isUploading ? <Loader2 size={22} className="animate-spin" /> : 'Start Hub Upload'}
            </button>
            <button
              onClick={onCancel}
              disabled={isUploading}
              className="w-full btn-ghost h-[56px] text-[15px] font-[800]"
            >
              Cancel
            </button>
          </>
        )}
      </div>
    </div>
  )
}
