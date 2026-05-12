import React, { Suspense } from 'react';
import { getUserOrRedirect } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { 
  Users, 
  FileText, 
  Star, 
  LayoutDashboard, 
  QrCode,
  Clock,
  Plus,
  ArrowRight,
  CheckCircle,
  Play
} from 'lucide-react';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import GlassCard from '@/components/ui/GlassCard';
import StatCard from '@/components/ui/StatCard';
import Badge from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import Avatar from '@/components/ui/Avatar';

async function LecturerHomeContent() {
  const { dbUser } = await getUserOrRedirect();

  // --- DATA FETCHING ---
  const activeSession = await prisma.labSession.findFirst({
    where: { lecturerId: dbUser.id, active: true },
    include: { _count: { select: { attendances: true } } }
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
    <div className="space-y-6">
      {/* Hero Section */}
      <GlassCard className="fu fu-1 relative overflow-hidden p-[24px_28px] flex flex-col md:flex-row md:items-center justify-between gap-6 border-[var(--border-glass)]">
        <div className="absolute inset-0 bg-linear-to-tr from-[rgba(167,139,250,0.04)] to-transparent pointer-events-none" />
        <div className="absolute -right-10 -top-10 w-[120px] h-[120px] bg-[rgba(167,139,250,0.08)] blur-[40px] rounded-full pointer-events-none" />
        
        <div className="relative z-10 space-y-1.5">
          <h2 className="text-[24px] font-[700] text-[var(--text-heading)] font-[var(--font-display)] tracking-tight">
            Welcome back, {dbUser.name.split(' ')[0]} 👋
          </h2>
          <p className="text-[14px] text-[var(--text-secondary)] font-[var(--font-body)] max-w-sm">
            {activeSession ? 'Your lab session is currently live.' : "No active sessions. You're set for the day."}
          </p>
        </div>
        
        <div className="relative z-10 flex items-center gap-10">
          <div className="text-right">
            <p className="text-[10px] font-[700] text-[var(--text-muted)] uppercase tracking-widest mb-1">Queue Status</p>
            <p className="text-[24px] font-[800] text-[var(--text-heading)] font-[var(--font-display)]">{queueItems.length} Waiting</p>
          </div>
        </div>
      </GlassCard>

      {/* Active Session Card */}
      <div className="fu fu-2 w-full">
        {activeSession ? (
          <GlassCard className="p-8 text-center space-y-8 border-[rgba(16,185,129,0.35)] bg-[rgba(16,185,129,0.04)] shadow-[0_20px_50px_rgba(16,185,129,0.06)] relative overflow-hidden">
            <div className="absolute top-4 right-4">
              <Badge variant="emerald" className="gap-1.5 py-1 px-3 shadow-sm border-[rgba(16,185,129,0.2)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-emerald)] animate-pulse" />
                🟢 LIVE
              </Badge>
            </div>
            
            <div className="space-y-1">
              <p className="text-[10px] font-[700] text-[var(--text-muted)] uppercase tracking-[0.25em]">SESSION ACCESS CODE</p>
              <h3 className="text-[52px] font-[500] text-[var(--accent)] font-[var(--font-mono)] tracking-[0.18em] ml-[0.18em] leading-tight">
                {activeSession.code}
              </h3>
            </div>

            <div className="flex flex-col items-center gap-8">
              <div className="p-5 bg-white rounded-[24px] border border-white shadow-xl">
                <QrCode size={180} className="text-[#1E1B4B]" />
              </div>
              
              <div className="w-full max-w-md space-y-3">
                <div className="flex justify-between text-[13px] font-[700]">
                  <span className="text-[var(--text-secondary)]">Check-in Progress</span>
                  <span className="text-[var(--text-heading)]">{activeSession._count.attendances} / 30 Students</span>
                </div>
                <div className="h-[6px] w-full bg-white/40 rounded-full overflow-hidden border border-white/50">
                  <div 
                    className="h-full bg-[var(--accent-emerald)] rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(16,185,129,0.4)]" 
                    style={{ width: `${(activeSession._count.attendances / 30) * 100}%` }} 
                  />
                </div>
              </div>
            </div>

            <div className="pt-4">
              <button className="btn-ghost text-[#dc2626] border-[rgba(239,68,68,0.3)] hover:bg-red-50/50 hover:text-red-600 px-8">
                Close Session
              </button>
            </div>
          </GlassCard>
        ) : (
          <div className="w-full h-[240px] border-[1px] border-dashed border-[rgba(99,102,241,0.25)] rounded-[24px] flex flex-col items-center justify-center text-center group cursor-pointer hover:border-[var(--accent)]/50 hover:bg-white/20 transition-all duration-500 bg-white/10">
            <div className="w-14 h-14 rounded-full bg-[var(--accent)]/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-inner">
              <Plus size={28} className="text-[var(--accent)]" />
            </div>
            <h4 className="font-[700] text-[var(--text-heading)] text-[16px]">Start New Lab Session</h4>
            <p className="text-[13px] text-[var(--text-secondary)] mt-1 font-[var(--font-body)]">Generate a new access code and QR for student entry</p>
          </div>
        )}
      </div>

      {/* Stats Row */}
      <div className="fu fu-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon="👥" label="Queue Count" value={queueItems.length} accentColor="var(--accent)" />
        <StatCard icon="📋" label="Ungraded" value={pendingGradingCount} accentColor="var(--accent-amber)" />
        <StatCard icon="⭐" label="Avg Eval Score" value={avgScore} accentColor="var(--accent-violet)" trend="+0.2" />
        <StatCard icon="📚" label="Active Courses" value={activeCoursesCount} accentColor="var(--accent-emerald)" />
      </div>

      {/* Quick Access Panel */}
      <div className="fu fu-3.5 grid grid-cols-2 md:grid-cols-4 gap-3">
         {[
           { label: 'Evaluation Reports', icon: Star, href: '/lecturer/evaluations', color: 'violet' },
           { label: 'Grade Overview', icon: FileText, href: '/lecturer/grades', color: 'indigo' },
           { label: 'Resource Library', icon: BookOpen, href: '/lecturer/resources', color: 'emerald' },
           { label: 'Discussion Board', icon: MessageSquare, href: '/lecturer/discussions', color: 'blue' }
         ].map((item) => (
           <Link key={item.label} href={item.href}>
             <GlassCard className="p-4 flex items-center gap-3 hover:translate-y-[-2px] transition-all group border-white/60">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center transition-all",
                  `bg-${item.color}-50 text-${item.color}-600 group-hover:bg-${item.color}-600 group-hover:text-white`
                )}>
                   <item.icon size={20} />
                </div>
                <span className="text-[13px] font-[800] text-[var(--text-heading)]">{item.label}</span>
             </GlassCard>
           </Link>
         ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-[14px] pb-10">
        {/* Left: Office Hour Queue */}
        <div className="fu fu-4 lg:col-span-7 space-y-6">
          <GlassCard className="p-5">
            <PageHeader overline="OFFICE HOURS" title="Queue Management" className="mb-4" />
            <div className="space-y-0.5">
              {queueItems.length === 0 ? (
                <div className="py-16 flex flex-col items-center text-center space-y-3">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center text-[var(--text-muted)]">
                    <Users size={24} />
                  </div>
                  <p className="text-[13px] text-[var(--text-secondary)] italic">The queue is currently empty</p>
                </div>
              ) : (
                queueItems.map((item, index) => (
                  <div key={item.id} className={cn(
                    "group flex items-center justify-between py-3.5 border-b border-white/40 last:border-0 transition-all px-2 rounded-xl",
                    index === 0 && "bg-white/60 shadow-sm border-white/80"
                  )}>
                    <div className="flex items-center gap-4">
                      <Avatar name={item.student.name} avatar={item.student.avatar} size="md" role="STUDENT" />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-[700] text-[var(--text-heading)] text-[14px]">{item.student.name}</p>
                          {index === 0 && <Badge variant="emerald" className="text-[9px] py-0">NEXT</Badge>}
                        </div>
                        <p className="text-[11px] text-[var(--text-secondary)] font-medium line-clamp-1">{item.topic}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button className={cn(
                        "py-1.5 px-4 rounded-[10px] text-[12px] font-[700] transition-all",
                        index === 0 ? "btn-primary shadow-sm" : "btn-ghost border-white/50"
                      )}>
                        {index === 0 ? 'Admit Next' : 'Admit'}
                      </button>
                      {index === 0 && (
                        <button className="p-2 text-[var(--text-muted)] hover:text-red-500 transition-colors">
                          <CheckCircle size={18} />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        </div>

        {/* Right Column */}
        <div className="fu fu-5 lg:col-span-5 space-y-[14px]">
          <GlassCard className="p-5">
            <PageHeader overline="TASKS" title="Pending Grading" className="mb-4" />
            <div className="space-y-2.5">
              {assignments.slice(0, 3).map(a => (
                <div key={a.id} className="block group p-4 rounded-[16px] border border-white/60 bg-white/20 hover:bg-white/40 transition-all cursor-pointer">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-[700] text-[14px] text-[var(--text-heading)]">{a.title}</h4>
                    <Badge variant="amber">12 New</Badge>
                  </div>
                  <p className="text-[10px] text-[var(--text-muted)] font-[800] uppercase tracking-wider">{a.courseId}</p>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <PageHeader overline="FEEDBACK" title="Recent Reviews" className="mb-4" />
            <div className="space-y-4">
              {evaluations.slice(0, 2).map((e, i) => (
                <div key={i} className="p-4 rounded-[16px] bg-white/40 border border-white/60 relative group hover:bg-white/60 transition-colors">
                  <div className="flex items-center gap-0.5 text-[var(--accent-amber)] mb-2">
                    {[...Array(5)].map((_, star) => <Star key={star} size={10} fill={star < e.contentScore ? "currentColor" : "none"} />)}
                  </div>
                  <p className="text-[12px] text-[var(--text-body)] italic leading-relaxed line-clamp-2">
                    "{e.feedback}"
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
      <div className="h-[160px] bg-white/20 rounded-[24px] border border-white/20" />
      <div className="h-[280px] bg-white/20 rounded-[24px] border border-white/20" />
    </div>
  );
}

export default async function LecturerPage() {
  return (
    <div className="space-y-8 pb-10">
      <Suspense fallback={<LecturerDashboardSkeleton />}>
        <LecturerHomeContent />
      </Suspense>
    </div>
  );
}




