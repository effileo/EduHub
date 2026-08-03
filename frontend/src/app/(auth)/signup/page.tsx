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
