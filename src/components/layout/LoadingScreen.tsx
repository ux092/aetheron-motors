import { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';

export function LoadingScreen() {
  const { reducedMotion } = useApp();
  const [progress, setProgress] = useState(0);
  const [hidden, setHidden] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) return;
    if (sessionStorage.getItem('aetheron_intro_done') === '1') {
      setHidden(true);
      return;
    }

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          sessionStorage.setItem('aetheron_intro_done', '1');
          window.setTimeout(() => setHidden(true), 280);
          return 100;
        }
        return prev + 8;
      });
    }, 35);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  if (hidden) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050608] transition-opacity duration-500 ${
        progress >= 100 ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="relative flex flex-col items-center px-6">
        <div className="text-[11px] tracking-[0.45em] text-sky-400/90 uppercase font-display">
          Future Atelier
        </div>
        <div className="mt-3 font-display text-4xl sm:text-6xl font-bold tracking-[0.22em] text-white">
          AETHERON
        </div>
        <div className="mt-8 h-[2px] w-56 sm:w-72 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-sky-500 via-sky-200 to-white transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-3 font-display text-xs tracking-widest text-slate-400 tabular-nums">
          {String(progress).padStart(3, '0')}%
        </div>
      </div>
    </div>
  );
}
