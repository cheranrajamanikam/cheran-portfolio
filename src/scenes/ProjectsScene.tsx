import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { ProjectCard } from '../components/ProjectCard';
import { usePortfolioStore } from '../store/usePortfolioStore';

export function ProjectsScene() {
  const currentStop = usePortfolioStore((s) => s.currentStop);
  const fractionalStop = usePortfolioStore((s) => s.fractionalStop);
  const setCurrentStop = usePortfolioStore((s) => s.setCurrentStop);
  const setActiveProjectSlug = usePortfolioStore((s) => s.setActiveProjectSlug);

  // Clamp carousel reference to stops 1..N
  const maxProjectStop = PROFILE.projects.length;
  const activeProjectIdx = Math.max(1, Math.min(maxProjectStop, currentStop));
  const activeProject =
    PROFILE.projects.find((p) => p.stopIndex === activeProjectIdx) ?? PROFILE.projects[0];

  const monoHeader =
    activeProject.category === 'shipped'
      ? '~/shipped · things people might actually need'
      : '~/hackathons · built in a weekend';

  return (
    <section
      aria-label="Projects carousel"
      className="relative h-full w-full flex flex-col items-center justify-center px-4 pb-24 pt-16 overflow-hidden select-none"
    >
      {/* Category Mono Header */}
      <div className="relative z-20 mb-2 flex items-center gap-3">
        <span className="font-mono text-xs sm:text-[13px] text-zinc-400 tracking-wide">
          {monoHeader}
        </span>
      </div>

      {/* 3D Perspective Coverflow Stage */}
      <div
        className="relative w-full max-w-5xl h-[320px] sm:h-[390px]"
        style={{ perspective: '1300px', transformStyle: 'preserve-3d' }}
      >
        {PROFILE.projects.map((project) => {
          const offset = project.stopIndex - fractionalStop;
          const isActive = Math.round(fractionalStop) === project.stopIndex;
          return (
            <ProjectCard
              key={project.slug}
              project={project}
              offset={offset}
              isActive={isActive}
              onSelect={() => setActiveProjectSlug(project.slug)}
              onFocus={() => setCurrentStop(project.stopIndex)}
            />
          );
        })}

        {/* Subtle Left / Right Carousel Arrows */}
        <button
          type="button"
          aria-label="Previous project"
          onClick={() => setCurrentStop(Math.max(0, activeProjectIdx - 1))}
          className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 z-30 h-10 w-10 items-center justify-center rounded-full glass-pill text-zinc-300 hover:text-white hover:border-white/25 transition-all"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Next project"
          onClick={() => setCurrentStop(Math.min(maxProjectStop + 1, activeProjectIdx + 1))}
          className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 z-30 h-10 w-10 items-center justify-center rounded-full glass-pill text-zinc-300 hover:text-white hover:border-white/25 transition-all"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Mobile prev / counter / next controls + subtle interaction hint */}
      <div className="relative z-20 mt-2 flex flex-col items-center gap-2">
        <div className="flex sm:hidden items-center gap-3">
          <button
            type="button"
            aria-label="Previous project"
            onClick={() => setCurrentStop(Math.max(0, activeProjectIdx - 1))}
            className="glass-pill h-8 w-8 rounded-full flex items-center justify-center text-zinc-200"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-mono text-xs text-zinc-300 tabular-nums">
            {String(activeProjectIdx).padStart(2, '0')} / {String(maxProjectStop).padStart(2, '0')}
          </span>
          <button
            type="button"
            aria-label="Next project"
            onClick={() => setCurrentStop(Math.min(maxProjectStop + 1, activeProjectIdx + 1))}
            className="glass-pill h-8 w-8 rounded-full flex items-center justify-center text-zinc-200"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-500 text-center">
          <span>tap active card for details &amp; stack</span>
          {activeProject.metrics && (
            <span className="hidden sm:inline text-[#22d3ee]">
              · {activeProject.metrics[0]}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
