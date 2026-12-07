import { useEffect, useRef } from 'react';
import { usePortfolioStore } from '../store/usePortfolioStore';

export function MagneticCursor() {
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer || reducedMotion) return;

    document.body.classList.add('custom-cursor-active');

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let curX = targetX;
    let curY = targetY;
    let hovered = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const el = (e.target as HTMLElement | null)?.closest('a, button, [role="slider"], [data-magnetic]');
      hovered = Boolean(el);
      if (el && el instanceof HTMLElement) {
        const rect = el.getBoundingClientRect();
        if (rect.width < 220 && rect.height < 90) {
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          targetX = targetX + (cx - targetX) * 0.22;
          targetY = targetY + (cy - targetY) * 0.22;
        }
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
    };

    const tick = () => {
      curX += (targetX - curX) * 0.2;
      curY += (targetY - curY) * 0.2;
      if (ringRef.current) {
        const scale = hovered ? 1.55 : 1;
        ringRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) scale(${scale})`;
        ringRef.current.style.borderColor = hovered ? 'rgba(34, 211, 238, 0.72)' : 'rgba(255, 255, 255, 0.36)';
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] hidden md:block" aria-hidden="true">
      <div
        ref={ringRef}
        className="fixed -left-4 -top-4 h-8 w-8 rounded-full border border-white/35 transition-[border-color] duration-150 will-change-transform"
        style={{ boxShadow: '0 0 18px rgba(59, 130, 255, 0.16)' }}
      />
      <div
        ref={dotRef}
        className="fixed -left-1 -top-1 h-2 w-2 rounded-full bg-white shadow-[0_0_8px_rgba(34,211,238,0.85)] will-change-transform"
      />
    </div>
  );
}
