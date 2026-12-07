import { useState } from 'react';
import { computeDuration, formatExperienceFooter, PROFILE } from '../data/profile';
import { usePortfolioStore } from '../store/usePortfolioStore';

export function ExperienceTree() {
  const expandedId = usePortfolioStore((s) => s.expandedExperienceId);
  const toggleExperience = usePortfolioStore((s) => s.toggleExperience);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const items = PROFILE.experience;
  const footerText = formatExperienceFooter(items, PROFILE.identity.buildingSince);

  return (
    <div className="w-full max-w-xl font-mono text-xs sm:text-[13px] select-none">
      <div className="text-zinc-500 mb-1.5">~/experience</div>

      <ul className="space-y-1">
        {items.map((exp, idx) => {
          const isLast = idx === items.length - 1;
          const isOpen = expandedId === exp.id;
          const isHovered = hoveredId === exp.id;
          const branchPrefix = isLast ? '└──' : '├──';
          const railPrefix = isLast ? '   ' : '│  ';
          const duration = computeDuration(exp.startDate, exp.endDate);

          return (
            <li key={exp.id} className="leading-relaxed">
              <button
                type="button"
                onClick={() => toggleExperience(exp.id)}
                onMouseEnter={() => setHoveredId(exp.id)}
                onMouseLeave={() => setHoveredId(null)}
                aria-expanded={isOpen}
                className="group w-full text-left flex items-center gap-1.5 py-0.5 rounded transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#3b82ff]"
              >
                <span className="text-zinc-600">{branchPrefix}</span>
                <span
                  className={`transition-colors ${
                    isOpen || isHovered ? 'text-white font-medium' : 'text-zinc-300'
                  }`}
                >
                  {exp.folder}
                </span>
                {isHovered && !isOpen && (
                  <span className="text-[#3b82ff] text-[11px] ml-0.5">|→</span>
                )}
                <span className="text-zinc-500 ml-1">·</span>
                <span
                  className={`text-zinc-400 transition-transform duration-200 ${
                    isOpen ? 'rotate-45 text-[#22d3ee]' : ''
                  }`}
                >
                  +
                </span>
              </button>

              {/* Animated accordion */}
              <div
                className={`grid transition-all duration-300 ease-out ${
                  isOpen ? 'grid-rows-[1fr] opacity-100 mt-1 mb-2' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="flex">
                    <span className="text-zinc-700 whitespace-pre select-none">{railPrefix} </span>
                    <div className="pl-2.5 border-l border-zinc-800 space-y-1 py-0.5">
                      <div className="text-zinc-200 font-medium">
                        {exp.role}{' '}
                        <span className="text-zinc-500 font-normal">· {exp.location}</span>
                      </div>
                      <div className="text-zinc-400 text-[11px] sm:text-xs">
                        {exp.displayRange} <span className="text-[#22d3ee]">· {duration}</span>
                      </div>
                      <p className="text-zinc-400/90 font-sans text-xs leading-relaxed pt-0.5 max-w-md">
                        {exp.summary}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
        <span>{footerText}</span>
        <span className="text-zinc-400/80">{PROFILE.identity.tagline}</span>
      </div>
    </div>
  );
}
