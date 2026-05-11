import React from 'react';
import { getUserOrRedirect } from "@/lib/auth";
import DashboardShell from '@/components/layout/DashboardShell';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { dbUser } = await getUserOrRedirect();

  return (
    <DashboardShell dbUser={dbUser}>
      {children}
    </DashboardShell>
  );
}


