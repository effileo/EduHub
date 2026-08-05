"use client"

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowRight, Eye, EyeOff, ArrowUpRight, Loader2 } from 'lucide-react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/AuthContext'

function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard'
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  
  const { login } = useAuth()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        throw error
      }

      // Bypass Next.js client router to force a hard load to refresh the middleware session
      window.location.href = callbackUrl
    } catch (err: any) {
      setError(err.message)
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white flex p-4 font-sans selection:bg-[#00f0ff] selection:text-black">
      
      {/* Left Image Panel */}
      <div className="hidden lg:flex w-1/2 relative rounded-[32px] overflow-hidden">
        {/* Abstract dark overlay gradient to ensure text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent z-10 opacity-80" />
        <div className="absolute inset-0 bg-black/30 z-10" />

        <Image 
          src="/bg-library.png" 
          alt="Library Background" 
          fill
          className="object-cover scale-105"
          priority
        />
        
        {/* Top Right "Back to website" button */}
        <div className="absolute top-8 right-8 z-20">
          <button className="flex items-center gap-2 px-6 py-2.5 bg-white/10 hover:bg-white/5 backdrop-blur-md border border-white/20 rounded-full text-xs font-bold tracking-widest uppercase transition-colors">
            Back to website <ArrowUpRight size={16} />
          </button>
        </div>

        {/* Bottom Text Content */}
        <div className="absolute bottom-12 left-12 z-20 max-w-lg">
          <h1 className="text-5xl xl:text-[64px] font-black text-white leading-[1.05] tracking-tighter" style={{ fontStretch: 'expanded' }}>
            Elevate Your <br />
            Technical <br />
            Craftsmanship
          </h1>
          <div className="flex gap-2 mt-8">
            <div className="h-1 w-12 bg-white/5 rounded-full" />
            <div className="h-1 w-12 bg-[#00f0ff] rounded-full" />
            <div className="h-1 w-12 bg-white/5 rounded-full" />
          </div>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center relative z-20">
        


        <div className="w-full max-w-[400px] px-6">
          <div className="mb-10 text-left">
            <h2 className="text-4xl xl:text-5xl font-black text-white tracking-tighter mb-4" style={{ fontStretch: 'expanded' }}>Welcome back</h2>
            <p className="text-[#888] text-sm">
              New here? <a href="#" className="text-[#00f0ff] hover:text-[#5cffff] font-semibold transition-colors">Create account</a>
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            
            <div className="relative group">
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full h-14 px-5 bg-[#0f0f13] border border-[#222] focus:border-[#00f0ff] rounded-2xl outline-none transition-all text-white placeholder:text-[#555] focus:ring-1 focus:ring-[#00f0ff] text-sm font-medium"
              />
            </div>

            <div className="relative group">
              <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full h-14 px-5 pr-12 bg-[#0f0f13] border border-[#222] focus:border-[#00f0ff] rounded-2xl outline-none transition-all text-white placeholder:text-[#555] focus:ring-1 focus:ring-[#00f0ff] text-sm font-medium"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-[#555] hover:text-[#888] transition-colors"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <div className="flex justify-end pb-2">
              <button type="button" className="text-[13px] font-medium text-[#777] hover:text-white transition-colors">
                Forgot password?
              </button>
            </div>

            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3">
                <p className="text-sm font-medium text-red-400">{error}</p>
              </div>
            )}

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full h-14 bg-[#00f0ff] hover:bg-[#00d0dd] text-black rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
              ) : (
                "Log in"
              )}
            </button>
          </form>

          <div className="mt-8 mb-6 flex items-center gap-4">
            <div className="flex-1 h-[1px] bg-[#222]" />
            <span className="text-[10px] font-bold text-[#555] uppercase tracking-widest">Or log in with</span>
            <div className="flex-1 h-[1px] bg-[#222]" />
          </div>

          <div className="flex justify-center">
            <button className="h-12 px-8 w-full max-w-[240px] bg-[#0f0f13] hover:bg-[#1a1a1a] border border-[#222] rounded-xl font-bold text-sm text-white transition-all flex items-center justify-center gap-3">
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Google
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#00f0ff]" size={48} />
      </div>
    }>
      <LoginContent />
    </Suspense>
  )
}
