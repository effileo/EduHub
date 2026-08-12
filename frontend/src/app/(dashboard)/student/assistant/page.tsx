import React from "react";
import { getUserOrRedirect } from "@/lib/auth";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { Bot, ArrowRight, BookOpen, Sparkles } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";

export default async function GlobalAssistantPage() {
  const { dbUser } = await getUserOrRedirect();

  const enrollments = await prisma.enrollment.findMany({
    where: { userId: dbUser.id },
    include: {
      course: true,
    },
  });

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        overline="RESOURCES"
        title="AI Study Assistant"
        description="Select a course module to query lecture materials, generate revision notes, and test comprehension."
      />

      {enrollments.length === 0 ? (
        <EmptyState
          icon={Bot}
          title="No active courses"
          description="Enroll in a course to access the AI study companion and syllabus knowledge base."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {enrollments.map((e) => (
            <Link
              key={e.courseId}
              href={`/courses/${e.courseId}/assistant`}
              className="bg-white rounded-[12px] border border-[#E7E5E4] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-[#0F766E]/40 transition-colors flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-[999px] text-[11px] font-medium bg-[#F0FDFA] text-[#0F766E] border border-[#0F766E]/20">
                    {e.courseId}
                  </span>
                  <div className="inline-flex items-center gap-1 text-[11px] text-[#0F766E]">
                    <Sparkles size={12} strokeWidth={1.5} />
                    <span>Knowledge base active</span>
                  </div>
                </div>

                <h3 className="text-[15px] font-semibold text-[#1C1917] mb-1.5 group-hover:text-[#0F766E] transition-colors leading-snug">
                  {e.course.name}
                </h3>
                <p className="text-[13px] text-[#57534E] leading-relaxed">
                  Ask questions about slides, request topic explanations, or test your understanding.
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-[#E7E5E4] flex items-center justify-between text-[13px] text-[#0F766E] font-medium">
                <span>Start Session</span>
                <ArrowRight
                  size={14}
                  strokeWidth={1.5}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* RAG Context Information */}
      <div className="bg-white rounded-[12px] border border-[#E7E5E4] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-[8px] bg-[#F0FDFA] border border-[#0F766E]/20 text-[#0F766E] shrink-0 mt-0.5">
            <BookOpen size={18} strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="text-[14px] font-semibold text-[#1C1917] mb-1">
              Course Material Grounding
            </h3>
            <p className="text-[13px] text-[#57534E] leading-relaxed">
              The assistant queries indexed course slides and readings uploaded by your lecturer. Answers include references to the corresponding source material.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
