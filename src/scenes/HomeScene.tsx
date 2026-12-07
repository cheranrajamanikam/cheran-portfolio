import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { PROFILE } from '../data/profile';
import { SignatureSVG } from '../components/SignatureSVG';
import { HeroAvatar } from '../components/HeroAvatar';
import { HeroChipsSentence } from '../components/Chips';
import { ExperienceTree } from '../components/ExperienceTree';
import { usePortfolioStore } from '../store/usePortfolioStore';

export function HomeScene() {
  const introPhase = usePortfolioStore((s) => s.introPhase);
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const setCurrentStop = usePortfolioStore((s) => s.setCurrentStop);
  const [revealed, setRevealed] = useState(false);
  const colRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (introPhase === 'done' || reducedMotion) {
      setRevealed(true);
      if (colRef.current && !reducedMotion) {
        const ctx = gsap.context(() => {
          gsap.fromTo(
            '.home-reveal',
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.72, stagger: 0.11, ease: 'power3.out' }
          );
        }, colRef);
        return () => ctx.revert();
      }
    }
  }, [introPhase, reducedMotion]);

  return (
    <section
      aria-label="Home — Cheran Rajamanikam"
      className="relative h-full w-full flex flex-col items-center justify-start sm:justify-center px-4 sm:px-8 pb-28 sm:pb-24 pt-16 sm:pt-14 overflow-y-auto overflow-x-hidden custom-scroll touch-pan-y"
    >
      {/* Subtle dark pond ambient glows & concentric ripples */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 w-[680px] h-[420px] rounded-full blur-[120px] opacity-25"
          style={{
            background:
              'radial-gradient(circle, rgba(59,130,255,0.42) 0%, rgba(139,92,246,0.28) 45%, transparent 75%)',
          }}
        />
        <div className="pond-ring w-[360px] h-[360px]" style={{ animationDelay: '0s' }} />
        <div className="pond-ring w-[520px] h-[520px]" style={{ animationDelay: '3.6s' }} />
        <div className="pond-ring w-[680px] h-[680px]" style={{ animationDelay: '7.2s' }} />
      </div>

      {/* Main Centered Column */}
      <div ref={colRef} className="relative z-20 w-full max-w-xl my-auto flex flex-col items-start">
        <div className="w-full flex justify-center">
          <SignatureSVG />
        </div>

        {/* Identity Row: Starting iPhone Portrait (with 3D Avatar toggle) + Name + Mono Role */}
        <div
          className={`home-reveal mt-1 flex items-center gap-4 sm:gap-5 ${
            revealed ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <HeroAvatar />
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              {PROFILE.identity.displayName}
            </h1>
            <p className="font-mono text-xs sm:text-[13px] text-zinc-400">
              {PROFILE.identity.roleLine}
            </p>
            <p className="font-mono text-[11px] text-zinc-500">
              {PROFILE.identity.location}
            </p>
            {PROFILE.identity.openToFreelance && (
              <button
                type="button"
                onClick={() => setCurrentStop(11)}
                className="inline-flex items-center gap-1.5 mt-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 font-mono text-[10px] text-emerald-300 hover:border-emerald-300/60 hover:text-white transition-colors"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>open to freelancing services →</span>
              </button>
            )}
          </div>
        </div>

        {/* Hero Sentence with interactive glass chips */}
        <div className={`home-reveal mt-6 ${revealed ? 'opacity-100' : 'opacity-0'}`}>
          <HeroChipsSentence />
        </div>

        {/* ~/experience interactive file tree */}
        <div className={`home-reveal mt-6 w-full ${revealed ? 'opacity-100' : 'opacity-0'}`}>
          <ExperienceTree />
        </div>
      </div>
    </section>
  );
}
