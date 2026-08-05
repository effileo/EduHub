"use client"

import React, { ReactNode } from 'react'
import { LucideIcon } from 'lucide-react'
import GlassCard from './GlassCard'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon: ReactNode
  title: string
  subtitle: string
  action?: {
    label: string
    onClick: () => void
    icon?: LucideIcon
  }
  className?: string
}

export default function EmptyState({ 
  icon: Icon, 
  title, 
  subtitle, 
  action,
  className
}: EmptyStateProps) {
  return (
    <GlassCard className={cn(
      "p-16 text-center border-dashed border-white/10 fu fu-1 flex flex-col items-center",
      className
    )}>
       <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 text-[var(--text-muted)] opacity-40">
          {Icon}
       </div>
       <h3 className="text-[18px] font-[800] text-[var(--text-heading)] mb-2 font-[var(--font-display)]">
          {title}
       </h3>
       <p className="text-[14px] text-[var(--text-secondary)] font-medium max-w-xs mx-auto mb-8">
          {subtitle}
       </p>
       
       {action && (
          <button 
            onClick={action.onClick}
            className="btn-primary px-8 py-3 flex items-center gap-2 font-[800] text-[13px] shadow-lg shadow-indigo-900/10"
          >
             {action.icon && <action.icon size={16} />}
             {action.label}
          </button>
       )}
    </GlassCard>
  )
}
