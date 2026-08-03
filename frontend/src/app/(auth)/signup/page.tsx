"use client"

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { 
  GraduationCap, 
  Presentation, 
  ShieldCheck, 
  ArrowRight,
  ArrowUpRight, 
  Loader2, 
  Mail, 
  Lock, 
  User,
  Eye,
  EyeOff
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { APP_NAME } from '@/lib/constants'

type RoleType = 'STUDENT' | 'LECTURER' | 'ADMIN'

interface RoleConfig {
  name: string
  title: string
  badge: string
  headlineStart: string
  headlineCoral: string
  headlineEnd: string
  description: string
  icon: typeof GraduationCap
  image: string
  imageAlt: string
}

const SIGNUP_ROLES: Record<RoleType, RoleConfig> = {
  STUDENT: {
    name: 'Student',
    title: 'Student Hub',
    badge: 'Student Community',
    headlineStart: 'Create your ',
    headlineCoral: 'student account',
    headlineEnd: '.',
    description: 'Join course pods, track attendance vitals, and connect with peer review groups.',
    icon: GraduationCap,
    image: '/images/hero-ethiopia-education.jpg',
    imageAlt: 'Ethiopian university students studying together on campus',
  },
  LECTURER: {
    name: 'Lecturer',
    title: 'Faculty Portal',
    badge: 'Faculty Network',
    headlineStart: 'Create your ',
    headlineCoral: 'faculty account',
    headlineEnd: '.',
    description: 'Launch check-in codes, manage office hour lines, and inspect student sentiment.',
    icon: Presentation,
    image: '/images/cta-ethiopia-student.jpg',
    imageAlt: 'Ethiopian university students and faculty on campus',
  },
  ADMIN: {
    name: 'Administrator',
    title: 'Admin Console',
    badge: 'Campus Administration',
    headlineStart: 'Create your ',
    headlineCoral: 'admin account',
    headlineEnd: '.',
    description: 'Oversee campus departments, student-faculty enrollments, and compliance audit logs.',
    icon: ShieldCheck,
    image: '/images/about-ethiopia-students.jpg',
    imageAlt: 'Ethiopian university students collaborating at library table',
  }
}

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState<RoleType>('STUDENT')
  const [showPassword, setShowPassword] = useState(false)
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
      // 2. Create profile in our database via API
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
        
        if (!authData.session) {
          setError('Success! Please check your email to confirm your account before logging in.')
          setLoading(false)
        } else {
          if (role === 'ADMIN') {
            router.push('/overview')
          } else if (role === 'LECTURER') {
            router.push('/lecturer')
          } else {
            router.push('/student')
          }
          router.refresh()
        }
      } catch (err: any) {
        setError(err.message)
        setLoading(false)
      }
    }
  }

  const currentConfig = SIGNUP_ROLES[role]
  const ActiveIcon = currentConfig.icon
  const activeRoleIndex = role === 'STUDENT' ? 0 : role === 'LECTURER' ? 1 : 2

  return (
    <div className="h-[100dvh] min-h-[100dvh] w-screen max-w-full grid grid-cols-1 lg:grid-cols-2 overflow-hidden bg-[#FAFAF9] text-[#1C1917] p-0 m-0">
      
      {/* ========================================================
          LEFT HALF: Full-Bleed Photo Panel (Desktop >= 1024px)
          ======================================================== */}
      <div className="hidden lg:flex relative w-full h-full overflow-hidden flex-col justify-between p-10 xl:p-14 select-none bg-[#0E4F45]">
        {/* Photos with smooth cross-fade and Ken Burns slow zoom */}
        {(Object.keys(SIGNUP_ROLES) as RoleType[]).map((r) => {
          const cfg = SIGNUP_ROLES[r]
          const isSelected = role === r
          return (
            <div
              key={r}
              className={cn(
                "absolute inset-0 transition-opacity duration-700 ease-in-out pointer-events-none overflow-hidden",
                isSelected ? "opacity-100 z-0" : "opacity-0 -z-10"
              )}
            >
              <Image 
                src={cfg.image} 
                alt={cfg.imageAlt} 
                fill
                sizes="50vw"
                className="object-cover object-center animate-ken-burns will-change-transform"
                priority
              />
            </div>
          )
        })}

        {/* Deep Green Gradient + Soft Vignette Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E4F45]/98 via-[#0E4F45]/65 to-[#0E4F45]/35 z-10 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(14,79,69,0.45)_100%)] z-10 pointer-events-none" />

        {/* Top Header: Logo (Q mark + Qelem) + Back to website Glass Pill */}
        <div className="relative z-20 flex items-center justify-between">
          <Link 
            href="/" 
            className="group flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-[10px]"
          >
            <div className="w-9 h-9 rounded-[10px] bg-[#12806B] border border-white/25 flex items-center justify-center text-white text-base font-semibold shadow-md transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[0_4px_12px_rgba(18,128,107,0.4)]">
              <span>Q</span>
            </div>
            <span className="relative text-xl font-semibold text-white tracking-normal">
              {APP_NAME}
              <span className="absolute -bottom-0.5 left-0 w-0 h-[2px] bg-white rounded-full transition-all duration-300 group-hover:w-full" />
            </span>
          </Link>

          <Link 
            href="/"
            className="group inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white/12 hover:bg-white/20 backdrop-blur-md border border-white/20 hover:border-white/35 rounded-full text-xs font-medium text-white transition-all duration-200 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
          >
            <span>Back to website</span>
            <ArrowUpRight size={13} className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* Bottom Panel Copy & Frosted Glass Role Card */}
        <div className="relative z-20 space-y-4">
          <div className="bg-white/12 backdrop-blur-md p-4 sm:p-5 rounded-[18px] border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.18)] max-w-sm transition-all duration-300">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-[8px] bg-white/20 text-white flex items-center justify-center font-medium">
                <ActiveIcon size={16} />
              </div>
              <span className="text-xs font-semibold text-white">{currentConfig.badge}</span>
            </div>
            <p className="text-xs text-white/85 leading-relaxed">
              {currentConfig.description}
            </p>
          </div>

          <div className="pt-1">
            <h1 className="text-3xl xl:text-4xl font-semibold text-white leading-tight drop-shadow-sm transition-all duration-200">
              {currentConfig.headlineStart}
              <span className="text-[#F45B3B]">{currentConfig.headlineCoral}</span>
              {currentConfig.headlineEnd}
            </h1>

            {/* Quiet Trust Stats Row */}
            <div className="flex flex-wrap items-center gap-3 pt-3 text-[11px] text-white/80 font-medium">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#12806B] border border-white/40" />
                75% attendance threshold
              </span>
              <span className="text-white/30">•</span>
              <span>4-digit fast check-in</span>
              <span className="text-white/30">•</span>
              <span>100% candid feedback</span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================
          MOBILE/TABLET TOP STRIP (< 1024px)
          Compact branded header with Ken Burns photo & logo
          ======================================================== */}
      <div className="lg:hidden relative w-full h-[140px] sm:h-[160px] overflow-hidden flex flex-col justify-between p-4 sm:p-5 select-none shrink-0 bg-[#0E4F45]">
        <Image 
          src={currentConfig.image} 
          alt={currentConfig.imageAlt} 
          fill
          sizes="100vw"
          className="object-cover object-center animate-ken-burns"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E4F45]/98 via-[#0E4F45]/65 to-[#0E4F45]/30 z-10 pointer-events-none" />

        <div className="relative z-20 flex items-center justify-between">
          <Link href="/" className="group flex items-center gap-2">
            <div className="w-7 h-7 rounded-[8px] bg-[#12806B] border border-white/25 flex items-center justify-center text-white text-xs font-semibold shadow-xs">
              <span>Q</span>
            </div>
            <span className="text-base font-semibold text-white">{APP_NAME}</span>
          </Link>

          <Link 
            href="/"
            className="inline-flex items-center gap-1 px-3 py-1 bg-white/12 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-full text-[11px] font-medium text-white shadow-xs"
          >
            Website <ArrowUpRight size={12} />
          </Link>
        </div>

        <div className="relative z-20">
          <span className="text-xs font-semibold text-white/90">
            {currentConfig.badge} &middot; <span className="text-white font-medium">{currentConfig.name}</span>
          </span>
        </div>
      </div>

      {/* ========================================================
          RIGHT HALF: Premium Form Panel
          Soft off-white, faint green glow, subtle texture
          ======================================================== */}
      <div className="relative w-full h-full flex flex-col items-center justify-center overflow-y-auto px-6 sm:px-10 lg:px-12 py-8 sm:py-10 bg-[#FAFAF9]">
        {/* Soft Radial Green Corner Glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#12806B]/[0.045] rounded-full blur-3xl pointer-events-none" />
        
        {/* Subtle grid pattern overlay */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.35] bg-[radial-gradient(#1C1917_0.75px,transparent_0.75px)] [background-size:20px_20px]" />

        <div className="w-full max-w-[420px] my-auto relative z-10 fu">
          
          {/* Header */}
          <div className="mb-4 fu-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEEDE8] text-[#F45B3B] text-[11px] font-semibold border border-[#F45B3B]/15 mb-2.5">
              Fast Registration
            </span>
            <h2 className="text-[26px] sm:text-[30px] font-semibold text-[#1C1917] tracking-tight leading-tight">
              Create your account
            </h2>
            <p className="text-[13px] text-[#57534E] mt-1 font-normal">
              Already registered?{' '}
              <Link 
                href="/login" 
                className="group inline-flex items-center font-medium text-[#12806B] relative"
              >
                <span>Sign in here</span>
                <span className="absolute -bottom-0.5 left-0 w-0 h-[1.5px] bg-[#12806B] rounded-full transition-all duration-200 group-hover:w-full" />
              </Link>
            </p>
          </div>

          {/* Thin Animated Accent Progress Bar */}
          <div className="w-full bg-[#E7E5E4] h-1 rounded-full overflow-hidden mb-5">
            <div className="h-full bg-gradient-to-r from-[#12806B] to-[#0F6B5B] w-full rounded-full transition-all duration-500" />
          </div>

          {/* Segmented Control Role Selector with Sliding Active Indicator */}
          <div className="mb-5 fu-2">
            <label className="block text-xs font-medium text-[#57534E] mb-2 ml-0.5">
              Registering as
            </label>
            <div className="relative flex items-center p-1 rounded-[10px] bg-[#E7E5E4]/60 border border-[#E7E5E4]">
              {/* Sliding Active Pill */}
              <div 
                className="absolute top-1 bottom-1 rounded-[7px] bg-gradient-to-r from-[#12806B] to-[#0F6B5B] shadow-[0_2px_8px_rgba(18,128,107,0.28)] transition-all duration-300 ease-out"
                style={{
                  width: 'calc((100% - 8px) / 3)',
                  left: `calc(4px + ${activeRoleIndex} * ((100% - 8px) / 3))`
                }}
              />
              {/* Role Buttons */}
              {(['STUDENT', 'LECTURER', 'ADMIN'] as RoleType[]).map((r) => {
                const Icon = SIGNUP_ROLES[r].icon
                const isActive = role === r
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={cn(
                      "relative z-10 flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium transition-colors duration-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#12806B]/50 rounded-[6px]",
                      isActive ? "text-white font-semibold" : "text-[#57534E] hover:text-[#1C1917]"
                    )}
                  >
                    <Icon size={14} className={isActive ? "text-white" : "text-[#78716C]"} />
                    <span>{SIGNUP_ROLES[r].name}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSignup} className="space-y-4 fu-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#57534E] ml-0.5">
                Full Name
              </label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78716C] pointer-events-none" />
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  required
                  className="w-full h-[46px] pl-10 pr-4 rounded-[8px] bg-white border border-[#E7E5E4] text-sm text-[#1C1917] placeholder-[#A8A29E] shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)] focus:outline-none focus:border-[#12806B] focus:ring-2 focus:ring-[#12806B]/20 transition-all duration-200"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#57534E] ml-0.5">
                University Email
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78716C] pointer-events-none" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu"
                  required
                  className="w-full h-[46px] pl-10 pr-4 rounded-[8px] bg-white border border-[#E7E5E4] text-sm text-[#1C1917] placeholder-[#A8A29E] shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)] focus:outline-none focus:border-[#12806B] focus:ring-2 focus:ring-[#12806B]/20 transition-all duration-200"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#57534E] ml-0.5">
                Create Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78716C] pointer-events-none" />
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  required
                  className="w-full h-[46px] pl-10 pr-10 rounded-[8px] bg-white border border-[#E7E5E4] text-sm text-[#1C1917] placeholder-[#A8A29E] shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)] focus:outline-none focus:border-[#12806B] focus:ring-2 focus:ring-[#12806B]/20 transition-all duration-200"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#12806B] transition-colors cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-[8px] text-xs font-medium text-[#B91C1C] leading-relaxed animate-in fade-in">
                {error}
              </div>
            )}

            {/* Primary Submit Button */}
            <button 
              type="submit"
              disabled={loading}
              className="group relative w-full h-[46px] mt-2 rounded-[8px] bg-gradient-to-r from-[#12806B] to-[#0F6B5B] text-white text-sm font-semibold shadow-[0_4px_14px_rgba(18,128,107,0.25)] hover:shadow-[0_6px_20px_rgba(18,128,107,0.35)] hover:brightness-105 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-white" />
              ) : (
                <>
                  <span>Create {role.toLowerCase()} account</span>
                  <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          {/* Institutional standards note */}
          <p className="mt-4 text-center text-[11px] text-[#78716C] font-normal fu-4">
            By registering you agree to {APP_NAME} institutional terms and privacy standards.
          </p>

          {/* Protected Session Note */}
          <div className="flex items-center justify-center gap-1.5 text-xs text-[#78716C] mt-4 fu-5">
            <ShieldCheck size={14} className="text-[#12806B] shrink-0" />
            <span>Your session is protected, and each role sees only what it should.</span>
          </div>
        </div>
      </div>

    </div>
  )
}
