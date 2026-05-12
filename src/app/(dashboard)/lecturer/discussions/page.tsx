import React from 'react';
import { getUserOrRedirect } from "@/lib/auth";
import prisma from "@/lib/prisma";
import Link from 'next/link';
import { MessageSquare, ArrowRight, ShieldCheck, Clock } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import GlassCard from '@/components/ui/GlassCard';
import Badge from '@/components/ui/Badge';

export default async function LecturerDiscussionsPage() {
  const { dbUser } = await getUserOrRedirect();

  const enrollments = await prisma.enrollment.findMany({
    where: { userId: dbUser.id },
    include: {
      course: {
        include: {
          _count: {
            select: { threads: true }
          }
        }
      }
    }
  });

  return (
    <div className="space-y-8 pb-10">
      <PageHeader 
        overline="FACULTY HUB" 
        title="Forum Management" 
        description="Monitor student inquiries, provide official answers, and manage academic discussions."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {enrollments.length === 0 ? (
          <GlassCard className="col-span-full p-16 text-center border-dashed border-white/60 fu fu-1">
             <div className="w-20 h-20 bg-white/40 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShieldCheck size={40} className="text-[var(--text-muted)] opacity-40" />
             </div>
             <h3 className="text-[18px] font-[700] text-[var(--text-heading)] mb-2 font-[var(--font-display)]">No Assigned Courses</h3>
             <p className="text-[14px] text-[var(--text-secondary)] font-medium max-w-xs mx-auto">You are not currently managing any course discussion boards.</p>
          </GlassCard>
        ) : (
          enrollments.map((e, i) => (
            <Link 
              key={e.courseId} 
              href={`/courses/${e.courseId}/discussion`}
              className="group fu fu-stagger"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <GlassCard className="h-full p-8 hover:translate-y-[-4px] transition-all duration-300 border-white/60 group-hover:border-[var(--accent-violet)]/30 group-hover:shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-3.5 rounded-2xl bg-violet-50 text-violet-600 group-hover:bg-violet-600 group-hover:text-white transition-all duration-300">
                      <MessageSquare size={24} />
                    </div>
                    <Badge variant="violet" className="py-1 px-3 font-bold">{e.courseId}</Badge>
                  </div>
                  
                  <h3 className="text-[18px] font-[800] text-[var(--text-heading)] mb-2 font-[var(--font-display)] group-hover:text-violet-600 transition-colors">
                    {e.course.name}
                  </h3>
                  <p className="text-[13px] text-[var(--text-secondary)] font-medium leading-relaxed">
                    Manage student questions, pin important resources, and resolve academic threads.
                  </p>
                </div>

                <div className="mt-10 pt-6 border-t border-white/40 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                     <div className="flex items-center gap-1.5 text-violet-600 font-[800] text-[13px]">
                        <Clock size={14} className="opacity-60" />
                        {e.course._count.threads} active
                     </div>
                  </div>
                  <div className="flex items-center gap-2 text-[var(--text-muted)] font-[800] text-[11px] uppercase tracking-wider group-hover:text-[var(--text-heading)] transition-colors">
                    Open Dashboard <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </GlassCard>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
