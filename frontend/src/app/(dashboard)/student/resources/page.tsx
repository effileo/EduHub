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
