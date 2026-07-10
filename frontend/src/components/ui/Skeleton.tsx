import React from "react";
import { cn } from "@/lib/utils";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Skeleton = ({ className, ...props }: SkeletonProps) => {
  return (
    <div
      className={cn(
        "animate-pulse bg-[#E7E5E4]/70 rounded-[8px]",
        className
      )}
      {...props}
    />
  );
};

export const SkeletonCard = ({ className }: { className?: string }) => (
  <div className={cn("p-5 border border-[#E7E5E4] rounded-[12px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-3", className)}>
    <Skeleton className="h-4 w-1/3" />
    <Skeleton className="h-8 w-1/2" />
    <Skeleton className="h-3 w-4/5" />
  </div>
);

export const SkeletonStatCard = ({ className }: { className?: string }) => (
  <div className={cn("p-4 border border-[#E7E5E4] rounded-[12px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col justify-between h-[104px]", className)}>
    <div className="flex justify-between items-center">
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-4 w-4 rounded-full" />
    </div>
    <Skeleton className="h-7 w-24" />
    <Skeleton className="h-2 w-full rounded-full" />
  </div>
);

export default Skeleton;
