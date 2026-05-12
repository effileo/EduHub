import React from 'react';
import { getUserOrRedirect } from "@/lib/auth";
import prisma from "@/lib/prisma";
import Link from 'next/link';
import { MessageSquare, ChevronRight, ArrowRight, MessageCircle } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import GlassCard from '@/components/ui/GlassCard';
import Badge from '@/components/ui/Badge';

export default async function StudentDiscussionsPage() {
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
        overline="COMMUNITY" 
        title="Discussions" 
        description="Join conversations, ask questions, and collaborate with your peers and lecturers."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {enrollments.length === 0 ? (
          <GlassCard className="col-span-full p-16 text-center border-dashed border-white/60 fu fu-1">
             <div className="w-20 h-20 bg-white/40 rounded-full flex items-center justify-center mx-auto mb-6">
                <MessageCircle size={40} className="text-[var(--text-muted)] opacity-40" />
             </div>
             <h3 className="text-[18px] font-[700] text-[var(--text-heading)] mb-2 font-[var(--font-display)]">No Enrolled Courses</h3>
             <p className="text-[14px] text-[var(--text-secondary)] font-medium max-w-xs mx-auto">Enroll in courses to participate in their respective discussion boards.</p>
          </GlassCard>
        ) : (
          enrollments.map((e, i) => (
            <Link 
              key={e.courseId} 
              href={`/courses/${e.courseId}/discussion`}
              className="group fu fu-stagger"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <GlassCard className="h-full p-8 hover:translate-y-[-4px] transition-all duration-300 border-white/60 group-hover:border-[var(--accent)]/30 group-hover:shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-3.5 rounded-2xl bg-[var(--accent)]/5 text-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-white transition-all duration-300">
                      <MessageSquare size={24} />
                    </div>
                    <Badge variant="indigo" className="py-1 px-3 font-bold">{e.courseId}</Badge>
                  </div>
                  
                  <h3 className="text-[18px] font-[800] text-[var(--text-heading)] mb-2 font-[var(--font-display)] group-hover:text-[var(--accent)] transition-colors">
                    {e.course.name}
                  </h3>
                  <p className="text-[13px] text-[var(--text-secondary)] font-medium leading-relaxed">
                    Access threads, pinned announcements, and community support for this module.
                  </p>
                </div>

                <div className="mt-10 pt-6 border-t border-white/40 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[var(--accent)] font-[800] text-[13px]">
                     <span className="w-2 h-2 rounded-full bg-[var(--accent-emerald)] animate-pulse" />
                     {e.course._count.threads} Threads
                  </div>
                  <div className="flex items-center gap-2 text-[var(--text-muted)] font-[800] text-[11px] uppercase tracking-wider group-hover:text-[var(--text-heading)] transition-colors">
                    Go to Board <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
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
