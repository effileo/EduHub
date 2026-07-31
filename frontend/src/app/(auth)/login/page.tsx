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
