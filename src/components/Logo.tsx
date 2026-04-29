import React from 'react';
import { cn } from '../lib/utils';

interface LogoProps {
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZES = {
  sm: { img: 'h-8 w-8', text: 'text-xl' },
  md: { img: 'h-10 w-10', text: 'text-2xl' },
  lg: { img: 'h-14 w-14', text: 'text-3xl' },
} as const;

export function Logo({ showText = true, size = 'md', className }: LogoProps) {
  const s = SIZES[size];

  return (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      <img
        src="/logo-mechama.png"
        alt="MeChama"
        className={cn(s.img, 'object-contain drop-shadow-sm')}
      />
      {showText && (
        <span
          className={cn(
            s.text,
            'font-bold bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent',
          )}
        >
          MeChama
        </span>
      )}
    </div>
  );
}
