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
  LayoutDashboard
} from 'lucide-react';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import GlassCard from '@/components/ui/GlassCard';
import StatCard from '@/components/ui/StatCard';
import Badge from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import { ActivityChart } from '@/components/dashboard/DashboardCharts';

// Helper to get relative time for deadlines
const getDeadlineLabel = (date: Date) => {
  const diffDays = Math.ceil((new Date(date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) return { label: 'Due tomorrow', variant: 'danger' as const };
  if (diffDays <= 3) return { label: `Due in ${diffDays} days`, variant: 'warning' as const };
  return { label: `Due in ${diffDays} days`, variant: 'default' as const };
};

async function StudentHomeContent() {
  const { dbUser } = await getUserOrRedirect();

  // --- DATA FETCHING ---
  const enrollments = await prisma.enrollment.findMany({
    where: { userId: dbUser.id },
    include: {
      course: true
    }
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

  const allAssignments = await prisma.assignment.findMany({
    where: { courseId: { in: courseIds } }
  });

  const mySubmissions = await prisma.submission.findMany({
    where: { studentId: dbUser.id }
  });

  const pendingAssignmentsCount = allAssignments.length - mySubmissions.length;

  const queueEntry = await prisma.officeHourQueue.findFirst({
    where: { studentId: dbUser.id, status: 'WAITING' },
    orderBy: { createdAt: 'asc' }
  });

  const upcomingDeadlines = await prisma.assignment.findMany({
    where: { 
      courseId: { in: courseIds },
      dueDate: { gt: new Date() }
    },
    orderBy: { dueDate: 'asc' },
    take: 5
  });

  const studyGroups = await prisma.studyGroup.findMany({
    where: { 
      members: { some: { userId: dbUser.id } }
    },
    include: {
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1
      },
      _count: {
        select: { members: true }
      }
    },
    take: 3
  });

  const lecturers = await prisma.user.findMany({
    where: { role: 'LECTURER' },
    take: 4
  });

  const attendanceRisks = [];
  for (const courseId of courseIds) {
    const courseSessions = allSessions.filter(s => s.courseId === courseId);
    const courseAttendances = myAttendances.filter(a => courseSessions.some(cs => cs.id === a.labSessionId));
    const rate = courseSessions.length > 0 ? (courseAttendances.length / courseSessions.length) * 100 : 100;
    
    if (rate < 75) {
      const courseName = enrollments.find(e => e.courseId === courseId)?.course.name;
      attendanceRisks.push({ courseName, rate: Math.round(rate) });
    }
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <GlassCard className="fu fu-1 relative overflow-hidden min-h-[160px] flex items-center bg-gradient-to-r from-[rgba(99,102,241,0.06)] to-transparent border-[var(--border-glass)]">
        <div className="flex-1 space-y-2">
          <h2 className="text-[24px] md:text-[30px] font-[800] text-[var(--text-heading)] font-[var(--font-display)] tracking-tight">
            Good morning, {dbUser.name.split(' ')[0]} 👋
          </h2>
          <p className="text-[14px] text-[var(--text-secondary)] font-[var(--font-body)] max-w-md">
            You have {pendingAssignmentsCount} pending assignments and {allSessions.filter(s => s.active).length} active classes today.
          </p>
        </div>
        
        <div className="hidden md:flex items-center gap-10 pr-6">
          <div className="text-right">
            <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Overall Attendance</p>
            <p className="text-[28px] font-[800] text-[var(--text-heading)]">{overallAttendance}%</p>
          </div>
          <ActivityChart value={overallAttendance} color="var(--accent)" />
          <div className="text-right border-l border-[var(--border-soft)] pl-10">
            <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Today</p>
            <p className="text-[20px] font-[700] text-[var(--text-heading)]">
              {new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </p>
          </div>
        </div>
      </GlassCard>

      {/* Alert Banner */}
      {attendanceRisks.length > 0 && (
        <div className="fu fu-2 flex items-center justify-between p-4 rounded-[var(--r-lg)] bg-[rgba(245,158,11,0.08)] border border-[rgba(245,158,11,0.2)]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[var(--accent-amber)]/20 flex items-center justify-center">
              <AlertTriangle className="text-[var(--accent-amber)]" size={16} />
            </div>
            <p className="text-[13px] font-semibold text-[var(--text-heading)]">
              Attendance Risk — {attendanceRisks[0].courseName} is at {attendanceRisks[0].rate}%.
            </p>
          </div>
          <Link href="/student/attendance">
            <span className="badge badge-amber cursor-pointer hover:scale-105 transition-transform">Take Action</span>
          </Link>
        </div>
      )}

      {/* Stats Row */}
      <div className="fu fu-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={Calendar} 
          label="Attendance" 
          value={`${overallAttendance}%`} 
          accentColor="var(--accent)" 
        />
        <StatCard 
          icon={TrendingUp} 
          label="Current GPA" 
          value={dbUser.gpa?.toFixed(2) || 'N/A'} 
          accentColor="var(--accent-violet)" 
          trend="+0.1"
        />
        <StatCard 
          icon={ClipboardList} 
          label="Pending Work" 
          value={pendingAssignmentsCount} 
          accentColor="var(--accent-amber)" 
        />
        <StatCard 
          icon={Users} 
          label="Study Groups" 
          value={studyGroups.length} 
          accentColor="var(--accent-emerald)" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10">
        {/* Left Column: Deadlines & Activity */}
        <div className="fu fu-4 lg:col-span-7 space-y-8">
          <GlassCard className="space-y-6">
            <div className="flex items-center justify-between">
              <PageHeader overline="ACADEMIC" title="Upcoming Deadlines" className="mb-0" />
              <Link href="/student/grades" className="btn-ghost py-1.5 px-4 h-auto">View All</Link>
            </div>
            
            <div className="space-y-1">
              {upcomingDeadlines.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <div className="w-12 h-12 bg-[var(--bg-page)] rounded-full flex items-center justify-center mx-auto mb-2">
                    <ClipboardList className="text-[var(--text-muted)]" size={24} />
                  </div>
                  <h4 className="font-semibold text-[var(--text-heading)]">All caught up!</h4>
                  <p className="text-[12px] text-[var(--text-secondary)]">No upcoming deadlines found.</p>
                </div>
              ) : (
                upcomingDeadlines.map((a, i) => {
                  const deadline = getDeadlineLabel(a.dueDate);
                  return (
                    <div key={a.id} className={cn(
                      "group flex items-center justify-between py-4 border-b border-[var(--border-glass)] last:border-0 hover:bg-[rgba(99,102,241,0.02)] transition-colors px-2 rounded-lg",
                      i % 2 === 0 ? "bg-white/[0.15]" : "bg-transparent"
                    )}>
                      <div className="flex items-center gap-4">
                        <div className="w-2 h-2 rounded-full bg-[var(--accent)] shadow-[0_0_8px_var(--accent)]" />
                        <div>
                          <p className="font-bold text-[var(--text-heading)] text-[14px]">{a.title}</p>
                          <p className="text-[11px] text-[var(--text-secondary)] font-medium">{a.courseId}</p>
                        </div>
                      </div>
                      <Badge variant={deadline.variant}>{deadline.label}</Badge>
                    </div>
                  );
                })
              )}
            </div>
          </GlassCard>

          <GlassCard>
            <PageHeader overline="TIMELINE" title="Recent Progress" className="mb-6" />
            <div className="relative pl-6 space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-[var(--border-soft)]">
              <div className="relative">
                <div className="absolute -left-[19px] top-1 w-[10px] h-[10px] rounded-full bg-[var(--accent-emerald)] border-2 border-white shadow-sm" />
                <p className="text-[14px] font-[600] text-[var(--text-heading)]">Attended Software Engineering Lab</p>
                <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">Today • 2:45 PM</p>
              </div>
              <div className="relative">
                <div className="absolute -left-[19px] top-1 w-[10px] h-[10px] rounded-full bg-[var(--accent)] border-2 border-white shadow-sm" />
                <p className="text-[14px] font-[600] text-[var(--text-heading)]">Joined 'Algorithm Prep' study group</p>
                <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">Yesterday • 10:15 AM</p>
              </div>
              <div className="relative">
                <div className="absolute -left-[19px] top-1 w-[10px] h-[10px] rounded-full bg-[var(--accent-violet)] border-2 border-white shadow-sm" />
                <p className="text-[14px] font-[600] text-[var(--text-heading)]">Submitted Data Structures Assignment</p>
                <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">May 9, 2026 • 11:30 PM</p>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Right Column: Office Hours & Groups */}
        <div className="fu fu-5 lg:col-span-5 space-y-8">
          <GlassCard className={cn(
            "space-y-6 transition-all duration-500",
            queueEntry?.status === 'WAITING' && "ring-2 ring-[var(--accent-emerald)]/30"
          )}>
            <PageHeader overline="LIVE SUPPORT" title="Live Queues" className="mb-0" />
            
            <div className="space-y-5">
              {lecturers.map((l) => (
                <div key={l.id} className="flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img 
                        src={l.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(l.name)}&background=6366f1&color=fff`} 
                        className="w-10 h-10 rounded-[12px] border border-[var(--border-glass)]" 
                        alt={l.name} 
                      />
                      <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-[var(--accent-emerald)] border-2 border-white rounded-full animate-pulse" />
                    </div>
                    <div>
                      <p className="text-[13px] font-bold text-[var(--text-heading)]">{l.name}</p>
                      <p className="text-[11px] text-[var(--text-secondary)] font-medium">CS400 • Software Eng</p>
                    </div>
                  </div>
                  {queueEntry?.lecturerId === l.id ? (
                    <div className="text-center bg-[var(--accent)]/10 px-3 py-1 rounded-xl">
                      <p className="text-[10px] font-bold text-[var(--accent)] uppercase">Position</p>
                      <p className="text-[18px] font-[800] text-[var(--accent)] leading-none">#{queueEntry.position}</p>
                    </div>
                  ) : (
                    <button className="btn-ghost py-1 px-3 text-[11px] h-8 group-hover:bg-[var(--accent)] group-hover:text-white transition-all">Join</button>
                  )}
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="space-y-6">
            <PageHeader overline="COMMUNITY" title="My Study Groups" className="mb-0" />
            
            <div className="space-y-4">
              {studyGroups.map((g, i) => (
                <div key={g.id} className="group relative p-4 rounded-[var(--r-lg)] border border-[var(--border-glass)] bg-white/30 hover:bg-white/60 transition-all">
                  <div className={cn(
                    "absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full",
                    i % 4 === 0 ? "bg-[var(--accent)]" : i % 4 === 1 ? "bg-[var(--accent-pink)]" : i % 4 === 2 ? "bg-[var(--accent-emerald)]" : "bg-[var(--accent-amber)]"
                  )} />
                  <div className="flex justify-between items-start mb-2 pl-2">
                    <h4 className="font-[700] text-[14px] text-[var(--text-heading)] group-hover:text-[var(--accent)] transition-colors">{g.title}</h4>
                    <span className="text-[10px] font-bold text-[var(--text-muted)]">{g._count.members} Members</span>
                  </div>
                  <p className="text-[12px] text-[var(--text-secondary)] italic line-clamp-1 pl-2">
                    {g.messages[0] ? `"${g.messages[0].body}"` : 'No messages yet'}
                  </p>
                  
                  <div className="mt-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity pl-2">
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-emerald)] animate-pulse" />
                      <span className="text-[10px] text-[var(--accent-emerald)] font-bold">ACTIVE NOW</span>
                    </div>
                    <Link href={`/student/study-groups/${g.id}`} className="text-[11px] font-bold text-[var(--accent)] flex items-center gap-1">
                      OPEN <ChevronRight size={12} />
                    </Link>
                  </div>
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



