import React from 'react';
import { cn } from '../../lib/utils';

interface TagProps {
  children: React.ReactNode;
  variant?: 'category' | 'urgency-low' | 'urgency-medium' | 'urgency-high' | 'status' | 'skill' | string;
  className?: string;
  key?: string | number;
}

export function Tag({ children, variant = 'skill', className }: TagProps) {
  const variants = {
    category: 'bg-[#e0f2f1] text-[#00796b]',
    'urgency-low': 'bg-gray-100 text-gray-600',
    'urgency-medium': 'bg-[#fff3e0] text-[#ef6c00]',
    'urgency-high': 'bg-[#ffebee] text-[#c62828]',
    status: 'bg-[#f1f8e9] text-[#33691e]',
    skill: 'bg-gray-100 text-gray-700 hover:bg-gray-200 cursor-default',
  };

  return (
    <span
      className={cn(
        'px-3 py-1 rounded-full text-[11px] font-medium tracking-wide transition-colors',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
