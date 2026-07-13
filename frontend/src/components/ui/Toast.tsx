import React from "react";
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastVariant = "success" | "error" | "warning" | "info";

export interface ToastProps {
  title?: string;
  message: string;
  variant?: ToastVariant;
  onClose?: () => void;
  className?: string;
}

export const Toast = ({
  title,
  message,
  variant = "info",
  onClose,
  className,
}: ToastProps) => {
  const icons = {
    success: <CheckCircle2 size={16} className="text-[#15803D] shrink-0" strokeWidth={1.5} />,
    error: <AlertCircle size={16} className="text-[#B91C1C] shrink-0" strokeWidth={1.5} />,
    warning: <AlertTriangle size={16} className="text-[#B45309] shrink-0" strokeWidth={1.5} />,
    info: <Info size={16} className="text-[#0F766E] shrink-0" strokeWidth={1.5} />,
  };

  const borderStyles = {
    success: "border-[#BBF7D0]",
    error: "border-[#FECACA]",
    warning: "border-[#FDE68A]",
