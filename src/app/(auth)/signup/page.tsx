"use client"

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { GraduationCap, Mail, Lock, User, Loader2, BookOpen, Briefcase, ChevronRight } from 'lucide-react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { cn } from '@/lib/utils'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState<'STUDENT' | 'LECTURER'>('STUDENT')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // 1. Supabase Auth Signup
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        }
      }
    })

    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    if (authData.user) {
      // 2. Create profile in our Prisma-managed database via API
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: authData.user.id,
            email,
            name,
            role
          })
        })

        if (!res.ok) {
          const data = await res.json()
          throw new Error(data.error || 'Failed to create profile')
        }
        
        router.push('/dashboard')
        router.refresh()
      } catch (err: any) {
        setError(err.message)
        setLoading(false)
      }
    }
  }

  return (
    <div className="p-10 sm:p-12 max-w-md mx-auto">
      <div className="flex flex-col items-center mb-10">
        <div className="w-16 h-16 rounded-[var(--r-2xl)] bg-[var(--grad-primary)] flex items-center justify-center shadow-xl mb-6 transform hover:rotate-12 transition-transform duration-500">
          <GraduationCap size={32} className="text-white opacity-90" />
        </div>
        <h1 className="text-[32px] font-[800] text-[var(--text-heading)] font-[var(--font-display)] tracking-tight leading-tight text-center">
          Join EduHub
        </h1>
        <p className="text-[var(--text-secondary)] font-[var(--font-body)] mt-2 font-medium text-center">
          Create your academic workspace
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-[var(--r-lg)] bg-[var(--accent-red)]/10 border border-[var(--accent-red)]/20 text-[var(--accent-red)] text-[13px] font-semibold animate-shake">
          {error}
        </div>
      )}

      <form onSubmit={handleSignup} className="space-y-6">
        <div className="grid grid-cols-2 gap-4 mb-8">
          <button
            type="button"
            onClick={() => setRole('STUDENT')}
            className={cn(
              "p-4 rounded-[var(--r-xl)] border transition-all duration-300 flex flex-col items-center gap-2",
              role === 'STUDENT' 
                ? "bg-[var(--accent)]/10 border-[var(--accent)]/30 text-[var(--accent)] shadow-[0_8px_16px_rgba(99,102,241,0.12)]" 
                : "bg-white/20 border-[var(--border-glass)] text-[var(--text-muted)] hover:bg-white/40"
            )}
          >
            <BookOpen size={24} />
            <span className="text-[12px] font-[800] uppercase tracking-wider">Student</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('LECTURER')}
            className={cn(
              "p-4 rounded-[var(--r-xl)] border transition-all duration-300 flex flex-col items-center gap-2",
              role === 'LECTURER' 
                ? "bg-[var(--accent-violet)]/10 border-[var(--accent-violet)]/30 text-[var(--accent-violet)] shadow-[0_8px_16px_rgba(167,139,250,0.12)]" 
                : "bg-white/20 border-[var(--border-glass)] text-[var(--text-muted)] hover:bg-white/40"
            )}
          >
            <Briefcase size={24} />
            <span className="text-[12px] font-[800] uppercase tracking-wider">Lecturer</span>
          </button>
        </div>

        <div className="space-y-2">
          <label className="text-[13px] font-[700] text-[var(--text-secondary)] ml-1 uppercase tracking-wider">Full Name</label>
          <div className="relative group">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] group-focus-within:text-[var(--accent)] transition-colors" size={18} />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-glass pl-12"
              placeholder="John Doe"
              required
            />
          </div>
        </div>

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
          <label className="text-[13px] font-[700] text-[var(--text-secondary)] ml-1 uppercase tracking-wider">Password</label>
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
          className="btn-primary w-full py-4 text-[15px] font-[700] shadow-[0_10px_20px_rgba(99,102,241,0.2)] mt-4"
        >
          {loading ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <span className="flex items-center justify-center gap-2">
              Create {role.toLowerCase()} Account
              <ChevronRight size={18} className="opacity-70" />
            </span>
          )}
        </button>
      </form>

      <p className="mt-10 text-center text-[14px] text-[var(--text-secondary)] font-medium">
        Already have an account?{' '}
        <Link href="/login" className="font-[800] text-[var(--accent)] hover:underline">Sign in</Link>
      </p>
    </div>
  )
}

