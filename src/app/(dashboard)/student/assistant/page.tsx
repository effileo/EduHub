import React from 'react';
import { getUserOrRedirect } from "@/lib/auth";
import prisma from "@/lib/prisma";
import Link from 'next/link';
import { Sparkles, ArrowRight, Bot, BookOpen, MessageSquare } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import GlassCard from '@/components/ui/GlassCard';
import Badge from '@/components/ui/Badge';

export default async function GlobalAssistantPage() {
  const { dbUser } = await getUserOrRedirect();

  const enrollments = await prisma.enrollment.findMany({
    where: { userId: dbUser.id },
    include: {
      course: true
    }
  });

  return (
    <div className="space-y-8 pb-10">
      <PageHeader 
        overline="AI COMPANION" 
        title="Study Assistant" 
        description="Choose a course to start a conversation with your AI tutor. I've read all your materials and I'm ready to help."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {enrollments.length === 0 ? (
          <GlassCard className="col-span-full p-16 text-center border-dashed border-white/60 fu fu-1">
             <div className="w-20 h-20 bg-white/40 rounded-full flex items-center justify-center mx-auto mb-6">
                <Bot size={40} className="text-[var(--text-muted)] opacity-40" />
             </div>
             <h3 className="text-[18px] font-[700] text-[var(--text-heading)] mb-2 font-[var(--font-display)]">No Active Courses</h3>
             <p className="text-[14px] text-[var(--text-secondary)] font-medium max-w-xs mx-auto">You are not currently enrolled in any courses with AI assistant support.</p>
          </GlassCard>
        ) : (
          enrollments.map((e, i) => (
            <Link 
              key={e.courseId} 
              href={`/courses/${e.courseId}/assistant`}
              className="group fu fu-stagger"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <GlassCard className="h-full p-8 hover:translate-y-[-4px] transition-all duration-300 border-white/60 group-hover:border-[var(--accent)]/30 group-hover:shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-[var(--grad-primary)] text-white flex items-center justify-center shadow-lg shadow-indigo-100 group-hover:scale-110 transition-transform">
                      <Sparkles size={28} />
                    </div>
                    <Badge variant="indigo" className="py-1 px-3 font-bold">{e.courseId}</Badge>
                  </div>
                  
                  <h3 className="text-[18px] font-[800] text-[var(--text-heading)] mb-2 font-[var(--font-display)] group-hover:text-[var(--accent)] transition-colors">
                    {e.course.name} AI
                  </h3>
                  <p className="text-[13px] text-[var(--text-secondary)] font-medium leading-relaxed">
                    Ask questions about lectures, request summaries, or generate practice quizzes for this module.
                  </p>
                </div>

                <div className="mt-10 pt-6 border-t border-white/40 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[var(--accent)] font-[800] text-[13px]">
                     <BookOpen size={14} className="opacity-60" />
                     Knowledge Base Ready
                  </div>
                  <div className="flex items-center gap-2 text-[var(--accent)] font-[800] text-[11px] uppercase tracking-wider group-hover:translate-x-1 transition-all">
                    Start Chat <ArrowRight size={14} />
                  </div>
                </div>
              </GlassCard>
            </Link>
          ))
        )}
      </div>

      <GlassCard className="p-8 bg-white/20 border-white/60 fu fu-2">
         <div className="flex flex-col md:flex-row gap-8 items-center">
            <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center shrink-0">
               <Bot size={32} className="text-[var(--accent)]" />
            </div>
            <div className="flex-1 text-center md:text-left">
               <h3 className="text-[18px] font-[800] text-[var(--text-heading)] font-[var(--font-display)] mb-1">How it works</h3>
               <p className="text-[14px] text-[var(--text-secondary)] font-medium">
                  The AI Assistant is powered by RAG (Retrieval-Augmented Generation). It scans your course materials in real-time to provide accurate, verified answers with direct citations.
               </p>
            </div>
         </div>
      </GlassCard>
    </div>
  );
}
