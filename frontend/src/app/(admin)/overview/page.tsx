"use client";

import { useEffect, useState } from "react";
import {
  Users,
  GraduationCap,
  TrendingUp,
  Star,
  Activity,
  ArrowRight,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import StatTile from "@/components/ui/StatTile";
import StatusBadge from "@/components/ui/StatusBadge";
import ProgressBar from "@/components/ui/ProgressBar";
import { SkeletonStatCard } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

export default function AdminOverview() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/metrics")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setMetrics(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading || !metrics) {
    return (
      <div className="space-y-6">
        <div className="h-14 bg-white rounded-[12px] border border-[#E7E5E4] animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonStatCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  const roleData = [
    { name: "Students", value: metrics.counts?.STUDENT || 0, color: "#0F766E" },
    { name: "Lecturers", value: metrics.counts?.LECTURER || 0, color: "#15803D" },
    { name: "Admins", value: metrics.counts?.ADMIN || 0, color: "#57534E" },
  ];

  const totalUsers = Number(
    Object.values(metrics.counts || {}).reduce((a: any, b: any) => a + b, 0)
  );

  const activeUserData = metrics?.weeklyActiveUsers || [];

  return (
    <div className="space-y-6 pb-16">
      <PageHeader
        overline="ADMINISTRATION"
        title="Institutional Console"
        description="Monitor system-wide engagement metrics, user account distributions, and course activity."
      />

      {/* KPI TILES ROW */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile
          label="Total Students"
          value={metrics.counts?.STUDENT || 0}
          trend={totalUsers > 0 ? `${Math.round(((metrics.counts?.STUDENT || 0) / totalUsers) * 100)}% of user base` : undefined}
          emptyText="No students registered"
        />

        <StatTile
          label="Faculty Members"
          value={metrics.counts?.LECTURER || 0}
          trend={totalUsers > 0 ? `${Math.round(((metrics.counts?.LECTURER || 0) / totalUsers) * 100)}% of user base` : undefined}
          emptyText="No faculty registered"
        />

        <StatTile
          label="Campus Attendance"
          value={metrics.attendanceRate ? `${metrics.attendanceRate.toFixed(1)}%` : undefined}
          trend={metrics.attendanceRate >= 75 ? "Above institutional baseline" : "Below 75% target"}
          emptyText="No attendance records"
        />

        <StatTile
          label="Faculty Evaluation"
          value={metrics.evaluationScore ? `${metrics.evaluationScore.toFixed(1)} / 5.0` : undefined}
          trend="Anonymous student aggregate"
          emptyText="No evaluation ratings"
        />
      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* User Role Distribution */}
        <div className="lg:col-span-6 bg-white rounded-[12px] border border-[#E7E5E4] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#E7E5E4]">
            <div>
              <h3 className="text-[14px] font-semibold text-[#1C1917]">Role Distribution</h3>
              <p className="text-[12px] text-[#78716C]">Active system identities.</p>
            </div>
            <span className="text-[12px] font-semibold text-[#1C1917] tabular-nums">
              {totalUsers} accounts
            </span>
          </div>

          <div className="h-56 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {roleData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload?.length) {
                      return (
                        <div className="bg-white p-2 rounded-[6px] border border-[#E7E5E4] text-[11px] shadow-sm">
                          <span className="font-semibold text-[#1C1917]">
                            {payload[0].name}: {payload[0].value}
                          </span>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[20px] font-semibold text-[#1C1917] tabular-nums">
                {totalUsers}
              </span>
              <span className="text-[10px] text-[#78716C] uppercase tracking-wider">
                Total
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#E7E5E4]">
            {roleData.map((item) => (
