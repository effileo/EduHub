"use client"

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { 
  Eye, 
  EyeOff, 
  ArrowRight,
  ArrowUpRight, 
  Loader2, 
  ShieldCheck, 
  GraduationCap, 
  Presentation,
  Mail,
  Lock
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { APP_NAME } from '@/lib/constants'

type RoleType = 'student' | 'lecturer' | 'admin'

interface RoleConfig {
  name: string
  title: string
  badge: string
  headlineStart: string
  headlineCoral: string
  headlineEnd: string
  email: string
  password: string
  defaultPath: string
  description: string
  icon: typeof GraduationCap
  image: string
  imageAlt: string
}

const ROLES: Record<RoleType, RoleConfig> = {
  student: {
    name: 'Student',
    title: 'Student Hub',
    badge: 'Student Portal',
    headlineStart: 'Pick up where you ',
    headlineCoral: 'left off',
    headlineEnd: '.',
    email: 'student@eduhub.edu',
    password: 'Password123!',
    defaultPath: '/student',
    description: 'Your attendance vitals, deadlines and study pods are ready.',
    icon: GraduationCap,
    image: '/images/hero-ethiopia-education.jpg',
    imageAlt: 'Ethiopian university students studying together on campus',
  },
  lecturer: {
    name: 'Lecturer',
    title: 'Faculty Portal',
    badge: 'Lecturer Portal',
    headlineStart: 'Your room is ',
    headlineCoral: 'ready',
    headlineEnd: '.',
    email: 'dr.selam@eduhub.edu',
    password: 'Password123!',
    defaultPath: '/lecturer',
    description: 'Launch check-in codes, manage office hour lines, and inspect student sentiment.',
    icon: Presentation,
    image: '/images/cta-ethiopia-student.jpg',
    imageAlt: 'Ethiopian university students and faculty on campus',
  },
  admin: {
    name: 'Administrator',
    title: 'Admin Console',
    badge: 'Admin Portal',
    headlineStart: 'The whole campus, at a ',
    headlineCoral: 'glance',
    headlineEnd: '.',
    email: 'admin@eduhub.edu',
    password: 'Password123!',
    defaultPath: '/overview',
    description: 'Metrics, user accounts and the compliance audit trail in one place.',
    icon: ShieldCheck,
    image: '/images/about-ethiopia-students.jpg',
    imageAlt: 'Ethiopian university students collaborating at library table',
  }
}

function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const rawRole = searchParams.get('role')?.toLowerCase()
  const initialRole: RoleType = (rawRole === 'lecturer' || rawRole === 'admin') ? rawRole : 'student'
  const callbackUrl = searchParams.get('callbackUrl')

  const [activeRole, setActiveRole] = useState<RoleType>(initialRole)
  const [email, setEmail] = useState(ROLES[initialRole].email)
  const [password, setPassword] = useState(ROLES[initialRole].password)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [demoLoggingIn, setDemoLoggingIn] = useState<RoleType | null>(null)

  const handleRoleSelect = (role: RoleType) => {
    setActiveRole(role)
    setEmail(ROLES[role].email)
    setPassword(ROLES[role].password)
    setError(null)
  }

  const handleLogin = async (e?: React.FormEvent, customEmail?: string, customPass?: string, targetRole?: RoleType) => {
    if (e) e.preventDefault()
    setIsLoading(true)
    setError(null)
    
    const roleToUse = targetRole || activeRole
    const loginEmail = customEmail || email
    const loginPass = customPass || password

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: loginPass,
      })

      if (error) {
        throw error
      }

      const destination = callbackUrl && !callbackUrl.includes('/dashboard') 
        ? callbackUrl 
        : ROLES[roleToUse].defaultPath

      window.location.href = destination
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check credentials.')
      setIsLoading(false)
      setDemoLoggingIn(null)
    }
  }

  const handleQuickDemoLogin = (role: RoleType) => {
    setDemoLoggingIn(role)
    setActiveRole(role)
    setEmail(ROLES[role].email)
    setPassword(ROLES[role].password)
    handleLogin(undefined, ROLES[role].email, ROLES[role].password, role)
  }

  const currentConfig = ROLES[activeRole]
  const ActiveIcon = currentConfig.icon
  const activeRoleIndex = activeRole === 'student' ? 0 : activeRole === 'lecturer' ? 1 : 2

  return (
    <div className="h-[100dvh] min-h-[100dvh] w-screen max-w-full grid grid-cols-1 lg:grid-cols-2 overflow-hidden bg-[#FAFAF9] text-[#1C1917] p-0 m-0">
      
      {/* ========================================================
          LEFT HALF: Full-Bleed Photo Panel (Desktop >= 1024px)
          ======================================================== */}
      <div className="hidden lg:flex relative w-full h-full overflow-hidden flex-col justify-between p-10 xl:p-14 select-none bg-[#0E4F45]">
        {/* Photos with smooth cross-fade and Ken Burns slow zoom */}
        {(Object.keys(ROLES) as RoleType[]).map((r) => {
          const cfg = ROLES[r]
          const isSelected = activeRole === r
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
          <div className="mb-5 fu-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEEDE8] text-[#F45B3B] text-[11px] font-semibold border border-[#F45B3B]/15 mb-2.5">
              Welcome back
            </span>
            <h2 className="text-[26px] sm:text-[30px] font-semibold text-[#1C1917] tracking-tight leading-tight">
              Good to see you again.
            </h2>
            <p className="text-[13px] text-[#57534E] mt-1 font-normal">
              New here?{' '}
              <Link 
                href="/signup" 
                className="group inline-flex items-center font-medium text-[#12806B] relative"
              >
                <span>Create your account</span>
                <span className="absolute -bottom-0.5 left-0 w-0 h-[1.5px] bg-[#12806B] rounded-full transition-all duration-200 group-hover:w-full" />
              </Link>
            </p>
          </div>

          {/* Segmented Control Role Selector with Sliding Active Indicator */}
          <div className="mb-5 fu-2">
            <label className="block text-xs font-medium text-[#57534E] mb-2 ml-0.5">
              Select portal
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
              {(['student', 'lecturer', 'admin'] as RoleType[]).map((r) => {
                const Icon = ROLES[r].icon
                const isActive = activeRole === r
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleRoleSelect(r)}
                    className={cn(
                      "relative z-10 flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium transition-colors duration-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#12806B]/50 rounded-[6px]",
                      isActive ? "text-white font-semibold" : "text-[#57534E] hover:text-[#1C1917]"
                    )}
                  >
                    <Icon size={14} className={isActive ? "text-white" : "text-[#78716C]"} />
                    <span>{ROLES[r].name}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={(e) => handleLogin(e)} className="space-y-4 fu-3">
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
                  placeholder="you@university.edu"
                  required
                  className="w-full h-[46px] pl-10 pr-4 rounded-[8px] bg-white border border-[#E7E5E4] text-sm text-[#1C1917] placeholder-[#A8A29E] shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)] focus:outline-none focus:border-[#12806B] focus:ring-2 focus:ring-[#12806B]/20 transition-all duration-200"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center ml-0.5">
                <label className="text-xs font-medium text-[#57534E]">
                  Password
                </label>
                <Link 
                  href="/reset-password" 
                  className="text-xs text-[#12806B] hover:text-[#0F6B5B] font-medium transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78716C] pointer-events-none" />
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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
              disabled={isLoading}
              className="group relative w-full h-[46px] mt-2 rounded-[8px] bg-gradient-to-r from-[#12806B] to-[#0F6B5B] text-white text-sm font-semibold shadow-[0_4px_14px_rgba(18,128,107,0.25)] hover:shadow-[0_6px_20px_rgba(18,128,107,0.35)] hover:brightness-105 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading && !demoLoggingIn ? (
                <Loader2 className="w-5 h-5 animate-spin text-white" />
              ) : (
                <>
                  <span>Sign in as {currentConfig.name}</span>
                  <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          {/* Clean Demo Accounts Section */}
          <div className="mt-6 pt-5 border-t border-[#E7E5E4] fu-4">
            <div className="text-center mb-3">
              <span className="text-[11px] font-medium text-[#78716C]">
                Just looking around? Try a demo account
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { role: 'student' as RoleType, initials: 'AM', name: 'Alex Morgan', label: 'Student', email: 'student@eduhub.edu' },
                { role: 'lecturer' as RoleType, initials: 'DS', name: 'Dr. Selam', label: 'Lecturer', email: 'dr.selam@eduhub.edu' },
                { role: 'admin' as RoleType, initials: 'SA', name: 'System Admin', label: 'Admin', email: 'admin@eduhub.edu' },
              ].map((demo) => {
                const isThisDemo = demoLoggingIn === demo.role
                return (
                  <button
                    key={demo.role}
                    type="button"
                    onClick={() => handleQuickDemoLogin(demo.role)}
                    disabled={isLoading}
                    className="p-2.5 rounded-[10px] bg-white border border-[#E7E5E4] hover:border-[#12806B]/50 hover:shadow-[0_4px_12px_rgba(18,128,107,0.08)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex flex-col items-center text-center cursor-pointer group disabled:opacity-50"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#E3F2EF] text-[#12806B] text-[11px] font-semibold flex items-center justify-center group-hover:scale-105 transition-transform">
                      {isThisDemo ? <Loader2 size={13} className="animate-spin" /> : demo.initials}
                    </div>
                    <span className="text-xs font-semibold text-[#1C1917] mt-1.5 truncate max-w-full">
                      {demo.name}
                    </span>
                    <span className="text-[10px] text-[#78716C]">
                      {demo.label}
                    </span>
                    <span className="text-[9px] text-[#12806B] font-mono truncate max-w-full opacity-80 mt-0.5">
                      {demo.email}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Protected Session Note */}
          <div className="flex items-center justify-center gap-1.5 text-xs text-[#78716C] mt-5 fu-5">
            <ShieldCheck size={14} className="text-[#12806B] shrink-0" />
            <span>Your session is protected, and each role sees only what it should.</span>
          </div>
        </div>
      </div>

    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="h-screen w-screen bg-[#FAFAF9] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#12806B]" size={36} />
      </div>
    }>
      <LoginContent />
    </Suspense>
  )
}
