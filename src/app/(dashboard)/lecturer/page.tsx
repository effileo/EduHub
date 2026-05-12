import React, { Suspense } from 'react';
import { getUserOrRedirect } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { 
  Users, 
  FileText, 
  Star, 
  LayoutDashboard, 
  QrCode,
  ArrowRight,
  Clock,
  CheckCircle,
  Plus,
  TrendingUp,
  MessageSquare,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import GlassCard from '@/components/ui/GlassCard';
import StatCard from '@/components/ui/StatCard';
import Badge from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import { ActivityChart } from '@/components/dashboard/DashboardCharts';

async function LecturerHomeContent() {
  const { dbUser } = await getUserOrRedirect();

  // --- DATA FETCHING ---
  const activeSession = await prisma.labSession.findFirst({
    where: { lecturerId: dbUser.id, active: true },
    include: {
      _count: {
        select: { attendances: true }
      }
    }
  });

  const queueItems = await prisma.officeHourQueue.findMany({
    where: { lecturerId: dbUser.id, status: 'WAITING' },
    include: { student: true },
    orderBy: { createdAt: 'asc' }
  });

  const evaluations = await prisma.evaluation.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' }
  });

  const avgScore = evaluations.length > 0 
    ? (evaluations.reduce((acc, curr) => acc + curr.contentScore, 0) / evaluations.length).toFixed(1)
    : '4.8';

  const assignments = await prisma.assignment.findMany({
    where: { lecturerId: dbUser.id }
  });

  const pendingGradingCount = await prisma.submission.count({
    where: { 
      assignmentId: { in: assignments.map(a => a.id) },
      score: null
    }
  });

  const activeCoursesCount = await prisma.course.count({
    where: { lecturerId: dbUser.id }
  });

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <GlassCard className="fu fu-1 relative overflow-hidden min-h-[160px] flex items-center bg-gradient-to-r from-[rgba(167,139,250,0.06)] to-transparent border-[var(--border-glass)]">
        <div className="flex-1 space-y-2">
          <h2 className="text-[24px] md:text-[30px] font-[800] text-[var(--text-heading)] font-[var(--font-display)] tracking-tight">
            Welcome back, {dbUser.name.split(' ')[0]}
          </h2>
          <p className="text-[14px] text-[var(--text-secondary)] font-[var(--font-body)] max-w-md">
            You have {activeSession ? 'an active session running' : 'no active sessions'} and {queueItems.length} students waiting in the queue.
          </p>
        </div>
        
        <div className="hidden md:flex items-center gap-10 pr-6">
          <div className="text-right">
            <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Daily Activity</p>
            <p className="text-[28px] font-[800] text-[var(--text-heading)]">75%</p>
          </div>
          <ActivityChart value={75} color="var(--accent-violet)" />
        </div>
      </GlassCard>

      {/* Active Session Card */}
      <div className="fu fu-2 w-full">
        {activeSession ? (
          <GlassCard className="glass-deep p-8 text-center space-y-8 border-[var(--accent-emerald)]/20 shadow-[0_20px_50px_rgba(16,185,129,0.08)]">
            <div className="flex justify-center">
              <span className="badge badge-emerald gap-1.5 py-1 px-3 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-emerald)] animate-pulse" />
                LIVE SESSION
              </span>
            </div>
            
            <div className="space-y-2">
              <p className="text-[10px] font-[700] text-[var(--text-muted)] uppercase tracking-[0.3em]">SESSION ACCESS CODE</p>
              <h3 className="text-6xl font-[800] text-[var(--text-heading)] font-[var(--font-mono)] tracking-[0.2em] ml-[0.2em]">
                {activeSession.code}
              </h3>
            </div>

            <div className="flex flex-col items-center gap-6">
              <div className="p-5 bg-white rounded-[var(--r-2xl)] border border-[var(--border-glass)] shadow-xl transform hover:scale-105 transition-transform duration-500">
                <QrCode size={160} className="text-[#1E1B4B]" />
              </div>
              
              <div className="w-full max-w-md space-y-3">
                <div className="flex justify-between text-[13px] font-bold">
                  <span className="text-[var(--text-secondary)]">Attendance Progress</span>
                  <span className="text-[var(--text-heading)]">{activeSession._count.attendances} students checked-in</span>
                </div>
                <div className="h-2 w-full bg-[var(--bg-page)] rounded-full overflow-hidden border border-[var(--border-glass)]">
                  <div 
                    className="h-full bg-[var(--grad-emerald)] rounded-full transition-all duration-1000" 
                    style={{ width: '45%' }} 
                  />
                </div>
              </div>
            </div>

            <div className="pt-4">
              <button className="btn-ghost text-[var(--accent-red)] hover:bg-red-50/50 hover:text-red-600 border-red-100">
                End Active Session
              </button>
            </div>
          </GlassCard>
        ) : (
          <div className="w-full h-[280px] border-2 border-dashed border-[var(--border-glass)] rounded-[var(--r-2xl)] flex flex-col items-center justify-center text-center group cursor-pointer hover:border-[var(--accent)]/30 hover:bg-white/20 transition-all duration-500">
            <div className="w-16 h-16 rounded-full bg-[var(--accent)]/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Plus size={32} className="text-[var(--accent)]" />
            </div>
            <h4 className="font-[700] text-[var(--text-heading)]">Start New Lab Session</h4>
            <p className="text-[13px] text-[var(--text-secondary)] mt-1">Generate a code and QR for student check-in</p>
          </div>
        )}
      </div>

      {/* Stats Row */}
      <div className="fu fu-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={Clock} 
          label="In Queue" 
          value={queueItems.length} 
          accentColor="var(--accent)" 
        />
        <StatCard 
          icon={FileText} 
          label="Ungraded" 
          value={pendingGradingCount} 
          accentColor="var(--accent-amber)" 
        />
        <StatCard 
          icon={Star} 
          label="Avg Rating" 
          value={avgScore} 
          accentColor="var(--accent-violet)" 
          trend="+0.2"
        />
        <StatCard 
          icon={LayoutDashboard} 
          label="Courses" 
          value={activeCoursesCount} 
          accentColor="var(--accent-emerald)" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10">
        {/* Left: Office Hour Queue */}
        <div className="fu fu-4 lg:col-span-7 space-y-6">
          <GlassCard className="space-y-6">
            <PageHeader overline="OFFICE HOURS" title="Waiting List" className="mb-0" />
            
            <div className="space-y-1">
              {queueItems.length === 0 ? (
                <div className="py-16 flex flex-col items-center text-center space-y-4">
                  <div className="w-16 h-16 bg-[var(--bg-page)] rounded-full flex items-center justify-center text-[var(--text-muted)]">
                    <Users size={32} />
                  </div>
                  <p className="text-[13px] text-[var(--text-secondary)] italic">The queue is currently empty</p>
                </div>
              ) : (
                queueItems.map((item, index) => (
                  <div key={item.id} className={cn(
                    "group flex items-center justify-between py-4 border-b border-[var(--border-glass)] last:border-0 transition-all px-2 rounded-lg",
                    index === 0 && "bg-[var(--accent)]/[0.03] ring-1 ring-[var(--accent)]/10"
                  )}>
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <img 
                          src={item.student.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.student.name)}&background=6366f1&color=fff`} 
                          className="w-10 h-10 rounded-[12px] border border-[var(--border-glass)]" 
                          alt={item.student.name} 
                        />
                        {index === 0 && (
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-[var(--accent-emerald)] border-2 border-white rounded-full animate-bounce" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-[700] text-[var(--text-heading)] text-[14px]">{item.student.name}</p>
                          {index === 0 && <span className="badge badge-emerald text-[9px] py-0">ACTIVE</span>}
                        </div>
                        <p className="text-[11px] text-[var(--text-secondary)] line-clamp-1 max-w-[200px] md:max-w-md font-medium">
                          Topic: {item.topic}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-5">
                      <p className="text-[11px] font-bold text-[var(--text-muted)] hidden md:block">
                        {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      <button className={cn(
                        "py-1.5 px-4 rounded-[var(--r-md)] text-[12px] font-[700] transition-all",
                        index === 0 
                          ? "btn-primary shadow-md" 
                          : "btn-ghost"
                      )}>
                        {index === 0 ? 'Finish' : 'Admit'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        </div>

        {/* Right: Reviews & Evaluations */}
        <div className="fu fu-5 lg:col-span-5 space-y-8">
          <GlassCard className="space-y-6">
            <PageHeader overline="TASKS" title="Grading Hub" className="mb-0" />
            <div className="space-y-3">
              {assignments.slice(0, 3).map(a => (
                <Link key={a.id} href={`/lecturer/grades/${a.id}`} className="block group p-4 rounded-[var(--r-lg)] border border-[var(--border-glass)] bg-white/20 hover:bg-white/50 transition-all">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-[700] text-[14px] text-[var(--text-heading)] group-hover:text-[var(--accent)] transition-colors">{a.title}</h4>
                    <span className="badge badge-amber">12 New</span>
                  </div>
                  <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-bold">{a.courseId}</p>
                </Link>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="space-y-6">
            <PageHeader overline="FEEDBACK" title="Student Reviews" className="mb-0" />
            <div className="flex items-center gap-5 mb-4 px-2">
              <h3 className="text-[36px] font-[800] text-[var(--text-heading)]">{avgScore}</h3>
              <div className="flex flex-col">
                <div className="flex text-[var(--accent-amber)] gap-0.5">
                  {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
                </div>
                <p className="text-[10px] text-[var(--text-muted)] mt-1 uppercase font-[700] tracking-wider">Overall Rating</p>
              </div>
            </div>
            
            <div className="space-y-4">
              {evaluations.slice(0, 2).map((e, i) => (
                <div key={i} className="p-4 rounded-[var(--r-lg)] bg-white/40 border border-[var(--border-glass)] relative group hover:bg-white/60 transition-colors">
                  <span className="absolute -top-2 -left-1 text-[32px] text-[var(--accent)]/10 font-serif font-black">"</span>
                  <p className="text-[13px] text-[var(--text-body)] italic leading-relaxed line-clamp-2 relative z-10">
                    {e.feedback}
                  </p>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

function LecturerDashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-[160px] bg-white/20 rounded-[var(--r-xl)] border border-white/20" />
      <div className="h-[280px] bg-white/20 rounded-[var(--r-xl)] border border-white/20" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-[120px] bg-white/20 rounded-[var(--r-xl)] border border-white/20" />
        ))}
      </div>
    </div>
  );
}

export default async function LecturerPage() {
  return (
    <div className="space-y-8">
      <Suspense fallback={<LecturerDashboardSkeleton />}>
        <LecturerHomeContent />
      </Suspense>
    </div>
  );
}



