"use client"

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { GraduationCap, Mail, Lock, Loader2, Globe, ChevronRight } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      // Sync profile to Prisma just in case signup sync failed
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: user.id,
            email: user.email,
            name: user.user_metadata.full_name || user.email?.split('@')[0],
            role: 'STUDENT' // Default to student if unknown
          })
        })
      }
      router.push('/dashboard')
      router.refresh()
    }
  }

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  return (
    <div className="p-10 sm:p-12">
      <div className="flex flex-col items-center mb-10">
        <div className="w-16 h-16 rounded-[var(--r-2xl)] bg-[var(--grad-primary)] flex items-center justify-center shadow-xl mb-6 transform hover:rotate-12 transition-transform duration-500">
          <GraduationCap size={32} className="text-white opacity-90" />
        </div>
        <h1 className="text-[32px] font-[800] text-[var(--text-heading)] font-[var(--font-display)] tracking-tight leading-tight">
          Welcome Back
        </h1>
        <p className="text-[var(--text-secondary)] font-[var(--font-body)] mt-2 font-medium">
          Sign in to your EduHub account
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-[var(--r-lg)] bg-[var(--accent-red)]/10 border border-[var(--accent-red)]/20 text-[var(--accent-red)] text-[13px] font-semibold animate-shake">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-6">
        <div className="space-y-2">
          <label className="text-[13px] font-[700] text-[var(--text-secondary)] ml-1 uppercase tracking-wider">Email Address</label>
          <div className="relative group">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] group-focus-within:text-[var(--accent)] transition-colors" size={18} />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-glass pl-12"
              placeholder="name@university.edu"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center ml-1">
            <label className="text-[13px] font-[700] text-[var(--text-secondary)] uppercase tracking-wider">Password</label>
            <a href="#" className="text-[11px] font-bold text-[var(--accent)] hover:underline uppercase tracking-wide">Forgot?</a>
          </div>
          <div className="relative group">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] group-focus-within:text-[var(--accent)] transition-colors" size={18} />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-glass pl-12"
              placeholder="••••••••"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full py-4 text-[15px] font-[700] shadow-[0_10px_20px_rgba(99,102,241,0.2)]"
        >
          {loading ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <span className="flex items-center justify-center gap-2">
              Sign In to EduHub
              <ChevronRight size={18} className="opacity-70" />
            </span>
          )}
        </button>
      </form>

      <div className="mt-10 relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[var(--border-glass)]"></div>
        </div>
        <div className="relative flex justify-center text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">
          <span className="bg-[var(--bg-glass)] px-4">Or continue with</span>
        </div>
      </div>

      <div className="mt-8">
        <button
          onClick={handleGoogleLogin}
          className="w-full flex items-center justify-center gap-3 py-3.5 px-4 rounded-[var(--r-lg)] border border-[var(--border-glass)] bg-white/40 hover:bg-white/80 text-[var(--text-heading)] font-bold text-[14px] transition-all duration-300"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
          Google
        </button>
      </div>

      <p className="mt-10 text-center text-[14px] text-[var(--text-secondary)] font-medium">
        Don't have an account?{' '}
        <a href="#" className="font-[800] text-[var(--accent)] hover:underline">Request access</a>
      </p>
    </div>
  )
}

