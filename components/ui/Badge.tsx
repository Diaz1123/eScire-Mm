import React from 'react';
import { STATUS } from '@/lib/constants';

interface BadgeProps {
  status: keyof typeof STATUS;
}

export function Badge({ status }: BadgeProps) {
  const config = STATUS[status] || STATUS.pending;
  return (
    <span 
      style={{ color: config.color }}
      className="text-xs font-semibold"
    >
      {config.icon} {config.label}
    </span>
  );
}
