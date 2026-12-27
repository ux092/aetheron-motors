import React, { useRef } from 'react';
import { useApp } from '../../context/AppContext';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'neon';
  children: React.ReactNode;
}

export function MagneticButton({
  variant = 'primary',
  className = '',
  children,
  onMouseMove,
  onMouseLeave,
  ...props
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const { reducedMotion } = useApp();

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!reducedMotion && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      ref.current.style.transform = `translate(${x * 0.14}px, ${y * 0.18}px)`;
    }
    onMouseMove?.(e);
  };

  const handleLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (ref.current) {
      ref.current.style.transform = 'translate(0px, 0px)';
    }
    onMouseLeave?.(e);
  };

  const base =
    'inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 min-h-[44px] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed';

  const variants: Record<string, string> = {
    primary: 'bg-[#e8edf5] text-[#050608] hover:bg-white shadow-[0_0_28px_rgba(255,255,255,0.16)]',
    neon: 'bg-sky-400 text-[#04070d] hover:bg-sky-300 shadow-[0_0_30px_rgba(56,189,248,0.42)]',
    secondary: 'glass-panel text-white hover:border-sky-400/50 hover:bg-white/10',
    ghost: 'text-slate-300 hover:text-white hover:bg-white/5',
  };

  return (
    <button
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
