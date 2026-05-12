"use client"

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { GraduationCap, Loader2 } from 'lucide-react'

export default function RootPage() {
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        router.push('/dashboard')
      } else {
        router.push('/login')
      }
    }
    checkUser()
  }, [router, supabase])

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="flex flex-col items-center gap-6 fu fu-1">
        <div className="w-20 h-20 rounded-[var(--r-2xl)] bg-[var(--grad-primary)] flex items-center justify-center shadow-2xl text-white relative">
          <div className="absolute inset-0 bg-white/20 rounded-[var(--r-2xl)] animate-pulse" />
          <GraduationCap size={40} className="relative z-10 opacity-90" />
        </div>
        <div className="flex flex-col items-center gap-2">
          <h1 className="text-[24px] font-[800] text-[var(--text-heading)] font-[var(--font-display)] tracking-tight">
            EduHub Connect
          </h1>
          <p className="text-[var(--text-secondary)] font-bold flex items-center gap-2 text-[13px] uppercase tracking-widest">
            <Loader2 size={14} className="animate-spin text-[var(--accent)]" />
            Initializing Workspace
          </p>
        </div>
      </div>
    </div>
  )
}

