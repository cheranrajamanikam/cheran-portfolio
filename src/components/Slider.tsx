import { useEffect, useRef, useState } from 'react';
import { PORTFOLIO_STOPS, TOTAL_STOPS } from '../data/profile';
import { usePortfolioStore } from '../store/usePortfolioStore';

export function Slider() {
  const currentStop = usePortfolioStore((s) => s.currentStop);
  const fractionalStop = usePortfolioStore((s) => s.fractionalStop);
  const setCurrentStop = usePortfolioStore((s) => s.setCurrentStop);
  const setFractionalStop = usePortfolioStore((s) => s.setFractionalStop);
  const stepStop = usePortfolioStore((s) => s.stepStop);
  const activeProjectSlug = usePortfolioStore((s) => s.activeProjectSlug);
  const resumeOpen = usePortfolioStore((s) => s.resumeModalOpen);
  const galleryIndex = usePortfolioStore((s) => s.galleryLightboxIndex);

  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const maxIndex = TOTAL_STOPS - 1;
  const pct = (fractionalStop / maxIndex) * 100;

  const updateFromClientX = (clientX: number, snap = false) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const value = ratio * maxIndex;
    if (snap) {
      setCurrentStop(Math.round(value));
    } else {
      setFractionalStop(value);
    }
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => updateFromClientX(e.clientX, false);
    const onUp = (e: PointerEvent) => {
      setDragging(false);
      updateFromClientX(e.clientX, true);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  });

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (activeProjectSlug || resumeOpen || galleryIndex !== null) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      stepStop(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      stepStop(-1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setCurrentStop(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setCurrentStop(maxIndex);
    }
  };

  const activeMeta = PORTFOLIO_STOPS[currentStop] ?? PORTFOLIO_STOPS[0];

  return (
    <nav
      aria-label="Section scrubber"
      className="fixed bottom-3 sm:bottom-6 inset-x-0 z-40 flex flex-col items-center px-3 sm:px-4 pointer-events-none"
    >
      <div className="pointer-events-auto w-full max-w-[540px] flex flex-col items-center gap-2">
        {/* Track */}
        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label="Portfolio sections"
          aria-valuemin={0}
          aria-valuemax={maxIndex}
          aria-valuenow={currentStop}
          aria-valuetext={`${activeMeta.shortLabel} ${activeMeta.label}`}
          onKeyDown={handleKeyDown}
          onPointerDown={(e) => {
            setDragging(true);
            updateFromClientX(e.clientX, false);
          }}
          className="relative w-full h-7 rounded-full cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82ff]/70"
          style={{
            background: 'linear-gradient(180deg, rgba(12,12,16,0.92), rgba(22,22,28,0.88))',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow:
              'inset 0 3px 8px rgba(0,0,0,0.85), inset 0 -1px 0 rgba(255,255,255,0.06), 0 8px 24px rgba(0,0,0,0.6)',
          }}
        >
          {/* Active progress sheen */}
          <div
            className="absolute left-2 top-1/2 -translate-y-1/2 h-[2px] rounded-full bg-gradient-to-r from-[#3b82ff]/45 to-[#22d3ee]/70 pointer-events-none"
            style={{ width: `calc(${pct}% - 6px)` }}
          />

          {/* 3D Spherical Glossy Knob */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-9 w-9 rounded-full pointer-events-none"
            style={{
              left: `${pct}%`,
              transition: dragging
                ? 'box-shadow 150ms ease'
                : 'left 380ms cubic-bezier(0.34, 1.45, 0.64, 1), box-shadow 200ms ease',
              background:
                'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.42) 0%, rgba(110,115,130,0.35) 18%, rgba(26,28,34,0.96) 55%, rgba(8,8,12,1) 100%)',
              border: dragging
                ? '1px solid rgba(59, 130, 255, 0.85)'
                : '1px solid rgba(255, 255, 255, 0.22)',
              boxShadow: dragging
                ? '0 0 18px rgba(59, 130, 255, 0.65), 0 6px 18px rgba(0,0,0,0.85), inset 0 -3px 6px rgba(0,0,0,0.9)'
                : '0 6px 16px rgba(0,0,0,0.85), inset 0 -3px 6px rgba(0,0,0,0.9)',
            }}
          />
        </div>

        {/* Tick labels 00 .. 12 */}
        <div className="w-full flex items-center justify-between px-0.5 font-mono text-[10px] sm:text-[11px]">
          {PORTFOLIO_STOPS.map((stop) => {
            const isActive = stop.index === currentStop;
            return (
              <button
                key={stop.index}
                type="button"
                onClick={() => setCurrentStop(stop.index)}
                title={`${stop.shortLabel} · ${stop.label}`}
                className={`px-0.5 sm:px-1 py-0.5 rounded transition-all tabular-nums ${
                  isActive
                    ? 'text-white font-semibold scale-110 drop-shadow-[0_0_8px_rgba(59,130,255,0.6)]'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {stop.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
