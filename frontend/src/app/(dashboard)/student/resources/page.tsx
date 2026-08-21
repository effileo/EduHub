import React from "react";
import { getUserOrRedirect } from "@/lib/auth";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { BookOpen, ArrowRight, Library, FileText } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";

export default async function StudentResourcesPage() {
  const { dbUser } = await getUserOrRedirect();

  const enrollments = await prisma.enrollment.findMany({
    where: { userId: dbUser.id },
    include: {
      course: {
        include: {
          _count: {
            select: { resources: true },
          },
        },
      },
    },
  });

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        overline="RESOURCES"
        title="Course Materials"
        description="Access lecture notes, syllabus materials, and references for all enrolled modules."
      />

      {enrollments.length === 0 ? (
        <EmptyState
          icon={Library}
          title="No course materials"
          description="You are not enrolled in any active courses with published learning materials."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {enrollments.map((e) => (
            <Link
              key={e.courseId}
              href={`/courses/${e.courseId}/resources`}
              className="bg-white rounded-[12px] border border-[#E7E5E4] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-[#0F766E]/40 transition-colors flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-[999px] text-[11px] font-medium bg-[#F0FDFA] text-[#0F766E] border border-[#0F766E]/20">
                    {e.courseId}
                  </span>
                  <div className="inline-flex items-center gap-1 text-[12px] text-[#78716C] tabular-nums">
                    <FileText size={13} strokeWidth={1.5} />
                    <span>{e.course._count.resources} files</span>
                  </div>
                </div>

                <h3 className="text-[15px] font-semibold text-[#1C1917] mb-1.5 group-hover:text-[#0F766E] transition-colors leading-snug">
                  {e.course.name}
                </h3>
                <p className="text-[13px] text-[#57534E] leading-relaxed">
                  Weekly readings, lecture slides, assignments, and supporting assets.
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-[#E7E5E4] flex items-center justify-between text-[13px] text-[#0F766E] font-medium">
                <span>View materials</span>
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
