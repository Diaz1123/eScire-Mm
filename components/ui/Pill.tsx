import React from 'react';
import { EFFORT } from '@/lib/constants';

interface PillProps {
  size: keyof typeof EFFORT;
  small?: boolean;
}

export function Pill({ size, small }: PillProps) {
  const config = EFFORT[size] || EFFORT.M;
  return (
    <span 
      style={{ 
        background: config.bg, 
        color: config.text, 
        border: `1px solid ${config.color}55`
      }}
      className={`inline-block rounded-full font-bold ${small ? 'px-2 py-[1px] text-[11px]' : 'px-2.5 py-[3px] text-xs'}`}
    >
      {size}
    </span>
  );
}
