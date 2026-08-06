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
