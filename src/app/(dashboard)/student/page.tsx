import React, { Suspense } from 'react';
import prisma from "@/lib/prisma";
import { getUserOrRedirect } from "@/lib/auth";
import { 
  Calendar, 
  TrendingUp, 
  ClipboardList, 
  Users, 
  AlertTriangle,
  Clock,
  ArrowRight,
  MessageSquare,
  CheckCircle,
  FileText,
  LayoutDashboard,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import GlassCard from '@/components/ui/GlassCard';
import StatCard from '@/components/ui/StatCard';
import Badge from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import Avatar from '@/components/ui/Avatar';

// Course Color Map
const COURSE_COLORS: Record<string, string> = {
  'CS101': 'var(--accent)',
  'CS201': 'var(--accent-violet)',
  'CS301': 'var(--accent-pink)',
  'CS400': 'var(--accent-emerald)',
  'CS505': 'var(--accent-amber)',
  'default': 'var(--accent)'
};

const getCourseColor = (id: string) => COURSE_COLORS[id] || COURSE_COLORS.default;

async function StudentHomeContent() {
  const { dbUser } = await getUserOrRedirect();

  // --- DATA FETCHING ---
  const enrollments = await prisma.enrollment.findMany({
    where: { userId: dbUser.id },
    include: { course: true }
  });

  const courseIds = enrollments.map(e => e.courseId);

  const allSessions = await prisma.labSession.findMany({
    where: { courseId: { in: courseIds } }
  });
  
  const myAttendances = await prisma.attendance.findMany({
    where: { 
      studentId: dbUser.id,
      labSessionId: { in: allSessions.map(s => s.id) }
    }
  });

  const overallAttendance = allSessions.length > 0 
    ? Math.round((myAttendances.length / allSessions.length) * 100) 
    : 100;

  const upcomingDeadlines = await prisma.assignment.findMany({
    where: { 
      courseId: { in: courseIds },
      dueDate: { gt: new Date() }
    },
    orderBy: { dueDate: 'asc' },
    take: 5
  });

  const queueEntry = await prisma.officeHourQueue.findFirst({
    where: { studentId: dbUser.id, status: 'WAITING' },
    orderBy: { createdAt: 'asc' }
  });

  const studyGroups = await prisma.studyGroup.findMany({
    where: { members: { some: { userId: dbUser.id } } },
    include: {
      messages: { orderBy: { createdAt: 'desc' }, take: 1 },
      _count: { select: { members: true } }
    },
    take: 3
  });

  const lecturers = await prisma.user.findMany({
    where: { role: 'LECTURER' },
    take: 4
  });

  const attendanceRisks = enrollments.map(e => {
    const courseSessions = allSessions.filter(s => s.courseId === e.courseId);
    const courseAttendances = myAttendances.filter(a => courseSessions.some(cs => cs.id === a.labSessionId));
    const rate = courseSessions.length > 0 ? (courseAttendances.length / courseSessions.length) * 100 : 100;
    return { courseId: e.courseId, courseName: e.course.name, rate: Math.round(rate) };
  }).filter(r => r.rate < 75);

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <GlassCard className="fu fu-1 relative overflow-hidden p-[24px_28px] flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Subtle inner gradient wash */}
        <div className="absolute inset-0 bg-linear-to-tr from-[rgba(99,102,241,0.04)] to-transparent pointer-events-none" />
        {/* Decorative Blurred Orb */}
        <div className="absolute -right-10 -top-10 w-[120px] h-[120px] bg-[rgba(99,102,241,0.08)] blur-[40px] rounded-full pointer-events-none" />

        <div className="relative z-10 space-y-1.5">
          <h2 className="text-[24px] font-[700] text-[var(--text-heading)] font-[var(--font-display)] tracking-tight">
            Good morning, {dbUser.name.split(' ')[0]} 👋
          </h2>
          <p className="text-[14px] text-[var(--text-secondary)] font-[var(--font-body)] max-w-sm">
            You're currently maintaining a {overallAttendance}% attendance rate across all active courses.
          </p>
        </div>
        
        <div className="relative z-10 flex items-center gap-6 md:gap-10">
          <div className="flex flex-col items-center">
            <span className="text-[20px] font-[800] text-[var(--accent)] font-[var(--font-display)] leading-none mb-1">
              {dbUser.gpa?.toFixed(2) || '4.00'}
            </span>
            <span className="text-[10px] font-[700] text-[var(--text-muted)] uppercase tracking-wider">Current GPA</span>
          </div>
          <div className="w-[1px] h-8 bg-white/50" />
          <div className="flex flex-col items-center">
            <span className="text-[20px] font-[800] text-[var(--accent)] font-[var(--font-display)] leading-none mb-1">
              {overallAttendance}%
            </span>
            <span className="text-[10px] font-[700] text-[var(--text-muted)] uppercase tracking-wider">Attendance</span>
          </div>
          <div className="w-[1px] h-8 bg-white/50" />
          <div className="flex flex-col items-center">
            <span className="text-[20px] font-[800] text-[var(--accent)] font-[var(--font-display)] leading-none mb-1">
              {studyGroups.length}
            </span>
            <span className="text-[10px] font-[700] text-[var(--text-muted)] uppercase tracking-wider">Groups</span>
          </div>
        </div>
      </GlassCard>

      {/* Alert Banner */}
      {attendanceRisks.length > 0 && (
        <div className="fu fu-2 flex items-center justify-between p-4 rounded-[var(--r-lg)] bg-[rgba(254,243,199,0.65)] backdrop-blur-[12px] border border-[rgba(251,191,36,0.3)]">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-[#92400e]" size={16} />
            <p className="text-[13px] font-medium text-[#92400e] font-[var(--font-body)]">
              Attendance Risk — {attendanceRisks[0].courseName} is at {attendanceRisks[0].rate}%. Minimum required: 75%
            </p>
          </div>
          <button className="btn-ghost text-[12px] py-1.5 px-4 h-auto border-[rgba(251,191,36,0.4)] hover:bg-amber-100/50">
            View Details
          </button>
        </div>
      )}

      {/* Stats Row */}
      <div className="fu fu-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon="📅" label="Overall Attendance" value={`${overallAttendance}%`} accentColor="var(--accent)" />
        <StatCard icon="📈" label="Current GPA" value={dbUser.gpa?.toFixed(2) || '4.00'} accentColor="var(--accent-violet)" trend="+0.1" />
        <StatCard icon="📋" label="Pending Assignments" value={upcomingDeadlines.length} accentColor="var(--accent-amber)" />
        <StatCard icon="👥" label="Study Groups" value={studyGroups.length} accentColor="var(--accent-pink)" />
      </div>

      {/* Quick Access Panel */}
      <div className="fu fu-3.5 grid grid-cols-2 md:grid-cols-4 gap-3">
         {[
           { label: 'Peer Review', icon: UserCheck, href: '/student/peer-review', color: 'indigo' },
           { label: 'Grade Tracker', icon: GraduationCap, href: '/student/grades', color: 'emerald' },
           { label: 'Resource Hub', icon: BookOpen, href: '/student/resources', color: 'blue' },
           { label: 'Discussions', icon: MessageSquare, href: '/student/discussions', color: 'violet' }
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
        {/* Left Column */}
        <div className="fu fu-4 lg:col-span-7 space-y-[14px]">
          <GlassCard className="p-5">
            <PageHeader overline="THIS WEEK" title="Upcoming Deadlines" className="mb-4" />
            <div className="space-y-0.5">
              {upcomingDeadlines.map((a) => {
                const isUrgent = new Date(a.dueDate).getTime() - new Date().getTime() < 86400000;
                return (
                  <div key={a.id} className="group relative flex items-center justify-between py-2.5 transition-all duration-300 hover:pl-4">
                    <div className="absolute left-0 top-2 bottom-2 w-[3px] bg-[var(--accent)] scale-y-0 group-hover:scale-y-100 transition-transform origin-center rounded-full" />
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getCourseColor(a.courseId) }} />
                      <div>
                        <p className="text-[14px] font-[500] text-[var(--text-heading)]">{a.title}</p>
                        <p className="text-[11px] text-[var(--text-secondary)]">{a.courseId}</p>
                      </div>
                    </div>
                    <Badge variant={isUrgent ? 'red' : 'indigo'}>
                      {isUrgent ? 'Tomorrow' : new Date(a.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <PageHeader overline="PERFORMANCE" title="Attendance Overview" className="mb-6" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 items-center">
              <div className="flex justify-center relative">
                <svg width="80" height="80" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="34" fill="none" stroke="var(--border-glass)" strokeWidth="6" />
                  <circle 
                    cx="40" cy="40" r="34" fill="none" 
                    stroke="url(#donutGrad)" 
                    strokeWidth="6" 
                    strokeDasharray={`${(overallAttendance / 100) * 213.6} 213.6`}
                    strokeLinecap="round"
                    transform="rotate(-90 40 40)"
                  />
                  <defs>
                    <linearGradient id="donutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="var(--accent)" />
                      <stop offset="100%" stopColor="var(--accent-violet)" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[18px] font-[700] text-[var(--text-heading)]">{overallAttendance}%</span>
                </div>
              </div>
              <div className="space-y-3">
                {enrollments.slice(0, 3).map(e => {
                  const rate = 85; // Mock per-course rate
                  return (
                    <div key={e.id} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold">
                        <span className="text-[var(--text-secondary)]">{e.courseId}</span>
                        <span className={rate < 75 ? "text-[var(--accent-amber)]" : "text-[var(--text-heading)]"}>{rate}%</span>
                      </div>
                      <div className="h-[5px] w-full bg-[var(--border-soft)] rounded-full overflow-hidden">
                        <div 
                          className="h-full rounded-full" 
                          style={{ 
                            width: `${rate}%`, 
                            background: rate < 75 ? 'var(--grad-amber)' : `linear-gradient(90deg, ${getCourseColor(e.courseId)}, #fff3)` 
                          }} 
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Right Column */}
        <div className="fu fu-5 lg:col-span-5 space-y-[14px]">
          <GlassCard className={cn(
            "p-5 transition-all duration-500",
            queueEntry?.status === 'WAITING' && "ring-1 ring-[rgba(16,185,129,0.4)] bg-[rgba(16,185,129,0.06)]"
          )}>
            <PageHeader overline="OFFICE HOURS" title="Available Now" className="mb-4" />
            <div className="space-y-5">
              {lecturers.map((l) => (
                <div key={l.id} className="flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <Avatar name={l.name} avatar={l.avatar} size="md" role="LECTURER" />
                    <div>
                      <p className="text-[13px] font-bold text-[var(--text-heading)]">{l.name}</p>
                      <p className="text-[11px] text-[var(--text-secondary)] font-medium">Software Engineering</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {queueEntry?.lecturerId === l.id ? (
                      <Badge variant="indigo" className="py-1 px-2">Position #{queueEntry.position}</Badge>
                    ) : (
                      <>
                        <Badge variant="emerald" className="py-0.5">Online</Badge>
                        <button className="btn-ghost py-1 px-3 text-[11px] h-auto border-white/40">Join</button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <PageHeader overline="COMMUNITY" title="Study Groups" className="mb-4" />
            <div className="space-y-3">
              {studyGroups.map((g, i) => (
                <div key={g.id} className="group relative p-4 pl-6 rounded-[var(--r-lg)] border border-[var(--border-glass)] bg-white/20 hover:bg-white/40 hover:-translate-y-0.5 transition-all duration-300">
                  <div className="absolute left-0 top-0 bottom-0 w-[4px] rounded-l-[var(--r-lg)]" style={{ backgroundColor: getCourseColor(g.id) }} />
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-[700] text-[14px] text-[var(--text-heading)]">{g.title}</h4>
                    <span className="badge badge-emerald text-[9px] py-0 px-1.5">{g._count.members} members</span>
                  </div>
                  <p className="text-[12px] text-[var(--text-muted)] italic line-clamp-1">
                    {g.messages[0] ? `"${g.messages[0].body}"` : 'No messages yet'}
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

function StudentDashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-[160px] bg-white/20 rounded-[var(--r-xl)] border border-white/20" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-[120px] bg-white/20 rounded-[var(--r-xl)] border border-white/20" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 h-[400px] bg-white/20 rounded-[var(--r-xl)] border border-white/20" />
        <div className="lg:col-span-5 h-[400px] bg-white/20 rounded-[var(--r-xl)] border border-white/20" />
      </div>
    </div>
  );
}

export default async function StudentPage() {
  return (
    <div className="space-y-8">
      <Suspense fallback={<StudentDashboardSkeleton />}>
        <StudentHomeContent />
      </Suspense>
    </div>
  );
}



