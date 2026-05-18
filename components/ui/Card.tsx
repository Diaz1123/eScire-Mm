import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function Card({ children, className, ...props }: CardProps) {
  return (
    <div 
      className={cn("bg-white border border-slate-200 rounded-2xl shadow-sm", className)} 
      {...props}
    >
      {children}
    </div>
  );
}
