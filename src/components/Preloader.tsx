import { useEffect, useState } from 'react';
import { PROFILE } from '../data/profile';
import { usePortfolioStore } from '../store/usePortfolioStore';

export function Preloader() {
  const preloadProgress = usePortfolioStore((s) => s.preloadProgress);
  const setPreloadProgress = usePortfolioStore((s) => s.setPreloadProgress);
  const setIntroPhase = usePortfolioStore((s) => s.setIntroPhase);
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let raf = 0;
    let progress = 0;
    const step = () => {
      progress = Math.min(100, progress + (progress < 70 ? 6 : 4));
      setPreloadProgress(progress);
      if (progress < 100) {
        raf = requestAnimationFrame(step);
      } else {
        setTimeout(() => {
          setHidden(true);
          setIntroPhase(reducedMotion ? 'done' : 'orbiting');
        }, 220);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, setIntroPhase, setPreloadProgress]);

  if (hidden) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#08080a] transition-opacity duration-400 ${
        preloadProgress >= 100 ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-label="Loading portfolio"
    >
      <div className="w-64 space-y-3">
        <div className="flex items-center justify-between font-mono text-xs text-zinc-400">
          <span>{PROFILE.identity.displayName.toLowerCase()}</span>
          <span className="tabular-nums text-zinc-200">{preloadProgress}%</span>
        </div>
        <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#3b82ff] via-[#8b5cf6] to-[#22d3ee] transition-all duration-150"
            style={{ width: `${preloadProgress}%` }}
          />
        </div>
        <p className="font-mono text-[11px] text-zinc-500 text-center">
          initializing 3d workspace &amp; scenes…
        </p>
      </div>
    </div>
  );
}
