import React from "react";
import { getUserOrRedirect } from "@/lib/auth";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { BookOpen, ArrowRight, FileText, UploadCloud } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";

export default async function LecturerResourcesPage() {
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
        overline="ACADEMIC"
        title="Resource Management"
        description="Select a course module to organize weekly syllabus readings, lecture slides, and download assets."
      />

      {enrollments.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No assigned courses"
          description="You are not currently assigned to manage materials for any courses."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {enrollments.map((e) => (
            <Link
