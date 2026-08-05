"use client"

import { useEffect, useState } from 'react'
import { 
  Users, UserCheck, GraduationCap, Star, TrendingUp, 
  BarChart3, Activity, Layers, ArrowUpRight, ArrowDownRight,
  Shield, BookOpen
} from 'lucide-react'
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  AreaChart, Area, XAxis, YAxis, Tooltip, Legend 
} from 'recharts'
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import StatCard from '@/components/ui/StatCard'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

export default function AdminOverview() {
  const [metrics, setMetrics] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/metrics')
      .then(res => res.json())
      .then(data => {
        setMetrics(data)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-32 bg-white/5 rounded-[32px]" />
        <div className="grid grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-40 bg-white/5 rounded-[32px]" />)}
        </div>
      </div>
    )
  }

  const roleData = metrics ? [
    { name: 'Students', value: metrics.counts.STUDENT, color: 'var(--accent)' },
    { name: 'Lecturers', value: metrics.counts.LECTURER, color: 'var(--accent-blue)' },
    { name: 'Admins', value: metrics.counts.ADMIN, color: '#f43f5e' }
  ] : []

  // Mock weekly active user data for the AreaChart
  const activeUserData = [
    { day: 'Mon', students: 420, lecturers: 45 },
    { day: 'Tue', students: 510, lecturers: 52 },
    { day: 'Wed', students: 480, lecturers: 48 },
    { day: 'Thu', students: 610, lecturers: 60 },
    { day: 'Fri', students: 540, lecturers: 55 },
    { day: 'Sat', students: 210, lecturers: 12 },
    { day: 'Sun', students: 180, lecturers: 10 }
  ]

  return (
    <div className="space-y-8 pb-10">
      <PageHeader 
        overline="INSTITUTIONAL HUB" 
        title="Admin Overview" 
        description="Monitor system-wide engagement, user distribution, and academic performance."
      />

      {/* TOP STATS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 fu fu-1">
        <StatCard icon="👥" label="Total Students" value={metrics.counts.STUDENT} accentColor="var(--accent)" trend="+4.2%" />
        <StatCard icon="👨‍🏫" label="Total Lecturers" value={metrics.counts.LECTURER} accentColor="var(--accent-blue)" trend="+1.1%" />
        <StatCard icon="📈" label="Avg Attendance" value={`${metrics.attendanceRate.toFixed(1)}%`} accentColor="var(--accent-emerald)" trend="-0.5%" />
        <StatCard icon="⭐" label="Avg Eval Score" value={metrics.evaluationScore.toFixed(1)} accentColor="var(--accent-violet)" trend="+0.3" />
      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 fu fu-2">
        {/* User Role Distribution */}
        <GlassCard className="p-8 pb-4">
           <div className="flex items-center justify-between mb-8">
              <h3 className="text-[18px] font-[800] text-[var(--text-heading)] font-[var(--font-display)]">Users by Role</h3>
              <Badge variant="indigo">Distribution</Badge>
           </div>
           
           <div className="h-[240px] relative">
              <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie
                      data={roleData}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={85}
                      paddingAngle={5}
                      dataKey="value"
                    >
                       {roleData.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={entry.color} />
                       ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                      itemStyle={{ fontWeight: 800, fontSize: '12px' }}
                    />
                 </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                 <span className="text-[28px] font-[900] text-[var(--text-heading)]">
                    {Number(Object.values(metrics.counts).reduce((a: any, b: any) => a + b, 0))}
                 </span>
                 <span className="text-[10px] font-[800] text-[var(--text-muted)] uppercase tracking-widest">Total Users</span>
              </div>
           </div>

           <div className="grid grid-cols-3 gap-4 mt-4 pt-6 border-t border-white/10">
              {roleData.map((item) => (
                <div key={item.name} className="text-center">
                   <div className="flex items-center justify-center gap-1.5 mb-1">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-[13px] font-[700] text-[var(--text-heading)]">{item.name}</span>
                   </div>
                   <p className="text-[16px] font-[800] text-[var(--text-body)]">{item.value}</p>
                   <p className="text-[10px] font-[700] text-[var(--text-muted)]">
                      {Math.round((item.value / Number(Object.values(metrics.counts).reduce((a: any, b: any) => a + b, 0))) * 100)}%
                   </p>
                </div>
              ))}
           </div>
        </GlassCard>

        {/* Active Usage Trends */}
        <GlassCard className="p-8 pb-4">
           <div className="flex items-center justify-between mb-8">
              <h3 className="text-[18px] font-[800] text-[var(--text-heading)] font-[var(--font-display)]">Weekly Active Users</h3>
              <div className="flex items-center gap-4">
                 <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-[var(--accent)]" />
                    <span className="text-[11px] font-[700] text-[var(--text-muted)]">Students</span>
                 </div>
                 <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-[var(--accent-blue)]" />
                    <span className="text-[11px] font-[700] text-[var(--text-muted)]">Faculty</span>
                 </div>
              </div>
           </div>

           <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={activeUserData}>
                    <defs>
                       <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="var(--accent)" stopOpacity={0}/>
                       </linearGradient>
                       <linearGradient id="colorFaculty" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--accent-blue)" stopOpacity={0.15}/>
                          <stop offset="95%" stopColor="var(--accent-blue)" stopOpacity={0}/>
                       </linearGradient>
                    </defs>
                    <XAxis 
                      dataKey="day" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 11, fontWeight: 700, fill: 'var(--text-muted)' }} 
                    />
                    <YAxis hide />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                      itemStyle={{ fontWeight: 800, fontSize: '12px' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="students" 
                      stroke="var(--accent)" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorStudents)" 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="lecturers" 
                      stroke="var(--accent-blue)" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorFaculty)" 
                    />
                 </AreaChart>
              </ResponsiveContainer>
           </div>
        </GlassCard>
      </div>

      {/* TOP COURSES */}
      <GlassCard className="p-8 fu fu-3">
         <div className="flex items-center justify-between mb-8">
            <h3 className="text-[20px] font-[800] text-[var(--text-heading)] font-[var(--font-display)]">Institutional Engagement Ranking</h3>
            <div className="flex items-center gap-2 text-[13px] font-[700] text-[var(--text-muted)]">
               <Activity size={16} className="text-rose-500" />
               Live System Metrics
            </div>
         </div>

         <div className="space-y-0">
            {metrics.topCourses.map((course: any, i: number) => {
               const maxEngagement = metrics.topCourses[0]._count
               const percentage = (course._count / maxEngagement) * 100

               return (
                 <div key={i} className="flex items-center py-6 border-b border-white/45 last:border-0 group hover:bg-white/10 transition-all px-2 rounded-xl">
                    <div className="w-16 flex-shrink-0">
                       <span className="text-[32px] font-[900] bg-[var(--grad-primary)] bg-clip-text text-transparent opacity-60 group-hover:opacity-100 transition-opacity">
                          0{i + 1}
                       </span>
                    </div>
                    
                    <div className="flex-1 min-w-0 pr-8">
                       <div className="flex items-center gap-3 mb-2">
                          <h4 className="text-[16px] font-[800] text-[var(--text-heading)]">{course.courseId}</h4>
                          <Badge variant="indigo" className="text-[9px] py-0 px-1.5 uppercase">Engineering</Badge>
                       </div>
                       <div className="flex items-center gap-4">
                          <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/10">
                             <div 
                               className="h-full bg-[var(--grad-primary)] rounded-full transition-all duration-1000" 
                               style={{ width: `${percentage}%` }}
                             />
                          </div>
                          <span className="text-[13px] font-[800] text-[var(--text-body)] whitespace-nowrap">
                             {course._count} <span className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider">Engagements</span>
                          </span>
                       </div>
                    </div>

                    <div className="hidden md:flex items-center gap-12 text-right">
                       <div className="w-24">
                          <p className="text-[10px] font-[800] text-[var(--text-muted)] uppercase tracking-widest mb-0.5">Status</p>
                          <Badge variant="emerald" className="py-0">Active</Badge>
                       </div>
                       <Link href={`/admin/departments/${course.courseId}`}>
                          <button className="w-10 h-10 rounded-xl bg-white border border-white/10 flex items-center justify-center text-[var(--text-muted)] hover:text-rose-600 hover:border-rose-100 hover:bg-rose-50 transition-all shadow-sm">
                             <ArrowUpRight size={18} />
                          </button>
                       </Link>
                    </div>
                 </div>
               )
            })}
         </div>
      </GlassCard>
    </div>
  )
}
