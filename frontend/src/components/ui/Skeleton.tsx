"use client"

import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-shimmer rounded-md bg-slate-100/50", className)}
      style={{
        backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.6) 50%, rgba(255,255,255,0) 100%)',
        backgroundSize: '200% 100%'
      }}
      {...props}
    />
  )
}

export function SkeletonText({ className, width = "100%" }: { className?: string, width?: string }) {
  return <Skeleton className={cn("h-4", className)} style={{ width }} />
}

export function SkeletonTitle({ className, width = "60%" }: { className?: string, width?: string }) {
  return <Skeleton className={cn("h-7", className)} style={{ width }} />
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn("glass p-6 space-y-4 border-white/10", className)}>
      <SkeletonTitle width="40%" />
      <div className="space-y-2">
        <SkeletonText width="90%" />
        <SkeletonText width="80%" />
        <SkeletonText width="60%" />
      </div>
    </div>
  )
}

export function SkeletonStatCard() {
  return (
    <div className="glass p-8 space-y-6 border-white/10">
       <Skeleton className="w-12 h-12 rounded-2xl" />
       <div className="space-y-2">
          <SkeletonText width="40%" className="h-2" />
          <SkeletonTitle width="60%" className="h-9" />
       </div>
    </div>
  )
}

export default Skeleton
