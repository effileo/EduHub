import React from "react";
import { AlertTriangle, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface AlertCardProps {
  icon?: any;
  title?: string;
  children: React.ReactNode;
  className?: string;
  variant?: "error" | "warning" | "info";
}

export default function AlertCard({
  icon: Icon,
  title,
  children,
  className,
  variant = "error",
}: AlertCardProps) {
  const styles = {
    error: {
      container: "bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]",
      icon: AlertCircle,
    },
    warning: {
      container: "bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]",
      icon: AlertTriangle,
