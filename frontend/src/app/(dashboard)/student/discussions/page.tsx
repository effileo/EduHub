import React from "react";
import { getUserOrRedirect } from "@/lib/auth";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { MessageSquare, ArrowRight, MessageCircle } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";

export default async function StudentDiscussionsPage() {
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
        overline="CONNECT"
        title="Discussions"
        description="Ask questions, participate in class debates, and connect with faculty and classmates."
      />

      {enrollments.length === 0 ? (
        <EmptyState
          icon={MessageCircle}
          title="No enrolled discussion boards"
          description="Enroll in course modules to participate in academic discussions and forum threads."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
