import React from 'react';
import { cn } from '@/lib/utils';

interface AvatarProps {
  name: string;
  avatar?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'circle' | 'square';
  className?: string;
  role?: string;
}

const Avatar = ({ 
  name, 
  avatar, 
  size = 'md', 
  shape = 'square', 
  className,
  role
}: AvatarProps) => {
  // Derive initials (max 2)
  const initials = name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  // Size mapping
  const sizeClasses = {
    xs: 'w-6 h-6 text-[9px]',
    sm: 'w-7 h-7 text-[10px]',
    md: 'w-9 h-9 text-[12px]',
    lg: 'w-12 h-12 text-[16px]',
    xl: 'w-16 h-16 text-[20px]',
  };

  // Shape mapping
  const shapeClasses = shape === 'circle' ? 'rounded-full' : 'rounded-[12px]';

  // Gradient picking by name charCode
  const gradients = [
    'var(--grad-primary)',
    'var(--grad-blue)',
    'var(--grad-violet)',
    'var(--grad-emerald)',
    'var(--grad-pink)'
  ];
  
  // Custom role-based gradient overrides if specific role is provided
  let bgGradient = gradients[name.charCodeAt(0) % gradients.length];
  if (role === 'STUDENT') bgGradient = 'var(--grad-primary)';
  if (role === 'LECTURER') bgGradient = 'var(--grad-blue)';
  if (role === 'ADMIN') bgGradient = 'var(--grad-pink)';

  return (
    <div className={cn(
      "relative flex-shrink-0 flex items-center justify-center font-bold text-white shadow-sm overflow-hidden border border-[var(--border-glass)]",
      sizeClasses[size],
      shapeClasses,
      className
    )}
    style={{ background: bgGradient }}
    >
      {avatar ? (
        <img 
          src={avatar} 
          alt={name} 
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="opacity-90">{initials}</span>
      )}
    </div>
  );
};

export default Avatar;
