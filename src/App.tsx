import { lazy, Suspense, useEffect, useRef } from 'react';
import { PORTFOLIO_STOPS } from './data/profile';
import { usePortfolioStore } from './store/usePortfolioStore';
import { Preloader } from './components/Preloader';
import { MagneticCursor } from './components/MagneticCursor';
import { ContactMenu } from './components/ContactMenu';
import { ResumeViewer } from './components/ResumeViewer';
import { ProjectDetail } from './components/ProjectDetail';
import { Slider } from './components/Slider';
import { Mascot3D, MascotHandle } from './components/Mascot3D';
import { NoWebGLFallback } from './components/NoWebGLFallback';
import { IntroScene } from './scenes/IntroScene';
import { HomeScene } from './scenes/HomeScene';

const ProjectsScene = lazy(() =>
  import('./scenes/ProjectsScene').then((m) => ({ default: m.ProjectsScene }))
);
const ResearchScene = lazy(() =>
  import('./scenes/ResearchScene').then((m) => ({ default: m.ResearchScene }))
);
const AchievementsScene = lazy(() =>
  import('./scenes/AchievementsScene').then((m) => ({ default: m.AchievementsScene }))
);
const StackScene = lazy(() =>
  import('./scenes/StackScene').then((m) => ({ default: m.StackScene }))
);
const FreelanceScene = lazy(() =>
  import('./scenes/FreelanceScene').then((m) => ({ default: m.FreelanceScene }))
);

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function App() {
  const currentStop = usePortfolioStore((s) => s.currentStop);
  const stepStop = usePortfolioStore((s) => s.stepStop);
  const introPhase = usePortfolioStore((s) => s.introPhase);
  const activeProjectSlug = usePortfolioStore((s) => s.activeProjectSlug);
  const resumeOpen = usePortfolioStore((s) => s.resumeModalOpen);
  const galleryIndex = usePortfolioStore((s) => s.galleryLightboxIndex);
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const webglSupported = usePortfolioStore((s) => s.webglSupported);
  const setReducedMotion = usePortfolioStore((s) => s.setReducedMotion);
  const setWebglSupported = usePortfolioStore((s) => s.setWebglSupported);
  const setIsMobile = usePortfolioStore((s) => s.setIsMobile);
  const setIsTabHidden = usePortfolioStore((s) => s.setIsTabHidden);

  const wheelLock = useRef(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const mascotRef = useRef<MascotHandle>(null);
  const prevStopRef = useRef(currentStop);

  useEffect(() => {
    if (prevStopRef.current !== currentStop) {
      prevStopRef.current = currentStop;
      if (introPhase === 'done') {
        mascotRef.current?.triggerTransition(currentStop);
      }
    }
  }, [currentStop, introPhase]);

  useEffect(() => {
    setWebglSupported(detectWebGL());

    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mqMotion.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mqMotion.addEventListener('change', onMotionChange);

    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);

    const onVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      mqMotion.removeEventListener('change', onMotionChange);
      window.removeEventListener('resize', checkMobile);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [setIsMobile, setIsTabHidden, setReducedMotion, setWebglSupported]);

  // Global keyboard, wheel/trackpad, and touch-swipe navigation across stops 00..11
  useEffect(() => {
    const modalOpen = Boolean(activeProjectSlug || resumeOpen || galleryIndex !== null);
    if (introPhase !== 'done' || modalOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepStop(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepStop(-1);
      }
    };

    const onWheel = (e: WheelEvent) => {
      const scrollHost = (e.target as HTMLElement | null)?.closest('section');
      const canScrollVert =
        scrollHost && scrollHost.scrollHeight > scrollHost.clientHeight + 8;
      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (canScrollVert && !isHorizontal) return;

      const now = performance.now();
      if (now - wheelLock.current < 340) return;
      const dominant = isHorizontal ? e.deltaX : e.deltaY;
      if (Math.abs(dominant) < 28) return;
      wheelLock.current = now;
      stepStop(dominant > 0 ? 1 : -1);
    };

    const onTouchStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[role="slider"], button, a')) {
        touchStart.current = null;
        return;
      }
      const t = e.touches[0];
      if (t) touchStart.current = { x: t.clientX, y: t.clientY };
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!touchStart.current) return;
      const t = e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - touchStart.current.x;
      const dy = t.clientY - touchStart.current.y;
      touchStart.current = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        stepStop(dx < 0 ? 1 : -1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [activeProjectSlug, galleryIndex, introPhase, resumeOpen, stepStop]);

  if (!webglSupported) {
    return (
      <>
        <ContactMenu />
        <ResumeViewer />
        <NoWebGLFallback />
      </>
    );
  }

  const activeSection = PORTFOLIO_STOPS[currentStop]?.section ?? 'home';
  const sectionIdx =
    activeSection === 'home'
      ? 0
      : activeSection === 'projects'
      ? 1
      : activeSection === 'research'
      ? 2
      : activeSection === 'achievements'
      ? 3
      : activeSection === 'stack'
      ? 4
      : 5;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#08080a] text-[#f3f4f6]">
      <Preloader />
      <MagneticCursor />

      {/* Intro 3D CRT Machine */}
      {introPhase !== 'done' && <IntroScene />}

      {/* Persistent UI Chrome */}
      {introPhase === 'done' && (
        <>
          <ContactMenu />
          <Slider />
        </>
      )}

      {/* Horizontal 6-Stage Viewport Track (0: Home, 1: Projects 01-07, 2: Research 08, 3: Achievements 09, 4: Stack & Education 10, 5: Freelance 11) */}
      <main
        className={`relative z-20 h-full w-full transition-opacity duration-700 ${
          introPhase === 'done' ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="flex h-full w-[600vw] will-change-transform"
          style={{
            transform: `translate3d(-${sectionIdx * 100}vw, 0, 0)`,
            transition: reducedMotion
              ? 'none'
              : 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <div className="h-full w-screen shrink-0">
            <HomeScene />
          </div>

          <div className="h-full w-screen shrink-0">
            <Suspense fallback={<div className="h-full w-full" />}>
              <ProjectsScene />
            </Suspense>
          </div>

          <div className="h-full w-screen shrink-0">
            <Suspense fallback={<div className="h-full w-full" />}>
              <ResearchScene />
            </Suspense>
          </div>

          <div className="h-full w-screen shrink-0">
            <Suspense fallback={<div className="h-full w-full" />}>
              <AchievementsScene />
            </Suspense>
          </div>

          <div className="h-full w-screen shrink-0">
            <Suspense fallback={<div className="h-full w-full" />}>
              <StackScene />
            </Suspense>
          </div>

          <div className="h-full w-screen shrink-0">
            <Suspense fallback={<div className="h-full w-full" />}>
              <FreelanceScene />
            </Suspense>
          </div>
        </div>

        {/* 3D Animated Mascot pinned inside bottom-right TV screen bounds */}
        <div className="pointer-events-none fixed bottom-[76px] right-2 sm:bottom-6 sm:right-6 z-40">
          <Mascot3D ref={mascotRef} ready={introPhase === 'done'} />
        </div>
      </main>

      {/* Atmospheric Film Grain & Vignette */}
      <div className="film-grain" aria-hidden="true" />
      <div className="viewport-vignette" aria-hidden="true" />

      {/* Modals */}
      <ProjectDetail />
      <ResumeViewer />
    </div>
  );
}

export default App;
