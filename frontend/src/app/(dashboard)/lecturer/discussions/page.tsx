import React from "react";
import { getUserOrRedirect } from "@/lib/auth";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { MessageSquare, ArrowRight, ShieldCheck, Clock } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";

export default async function LecturerDiscussionsPage() {
  const { dbUser } = await getUserOrRedirect();

  const enrollments = await prisma.enrollment.findMany({
    where: { userId: dbUser.id },
    include: {
      course: {
        include: {
          _count: {
            select: { threads: true },
          },
        },
      },
    },
  });

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        overline="ACADEMIC"
        title="Forum Moderation"
        description="Monitor student inquiries, provide official instructor answers, and manage pinned threads."
      />

      {enrollments.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No assigned discussion boards"
          description="You are not currently assigned to moderate any course forums."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {enrollments.map((e) => (
            <Link
              key={e.courseId}
              href={`/courses/${e.courseId}/discussion`}
              className="bg-white rounded-[12px] border border-[#E7E5E4] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-[#0F766E]/40 transition-colors flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-[999px] text-[11px] font-medium bg-[#F0FDFA] text-[#0F766E] border border-[#0F766E]/20">
                    {e.courseId}
                  </span>
                  <div className="inline-flex items-center gap-1 text-[12px] text-[#78716C] tabular-nums">
                    <MessageSquare size={13} strokeWidth={1.5} />
                    <span>{e.course._count.threads} threads</span>
                  </div>
                </div>

                <h3 className="text-[15px] font-semibold text-[#1C1917] mb-1.5 group-hover:text-[#0F766E] transition-colors leading-snug">
                  {e.course.name}
                </h3>
                <p className="text-[13px] text-[#57534E] leading-relaxed">
                  Review student questions, pin course announcements, and verify accepted responses.
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-[#E7E5E4] flex items-center justify-between text-[13px] text-[#0F766E] font-medium">
                <span>Moderate board</span>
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
    </div>
  );
}
