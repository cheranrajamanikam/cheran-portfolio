import { useEffect, useState } from 'react';
import { ExternalLink, Github, Sparkles, X } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { usePortfolioStore } from '../store/usePortfolioStore';

export function ProjectDetail() {
  const slug = usePortfolioStore((s) => s.activeProjectSlug);
  const setSlug = usePortfolioStore((s) => s.setActiveProjectSlug);
  const [shotIdx, setShotIdx] = useState(0);

  const project = PROFILE.projects.find((p) => p.slug === slug);

  useEffect(() => {
    setShotIdx(0);
  }, [slug]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSlug(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, setSlug]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} details`}
      onClick={(e) => {
        if (e.target === e.currentTarget) setSlug(null);
      }}
    >
      <div className="glass-panel w-full max-w-3xl max-h-[88vh] rounded-3xl overflow-hidden flex flex-col border border-white/15 animate-[fadeScale_240ms_cubic-bezier(0.22,1,0.36,1)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-white/10 bg-black/35">
          <div>
            <div className="font-mono text-[11px] text-[#22d3ee] mb-1">
              {String(project.stopIndex).padStart(2, '0')} · {project.tag}
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold text-white">
              {project.title}{' '}
              <span className="text-zinc-400 font-normal text-base">— {project.subtitle}</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setSlug(null)}
            aria-label="Close project detail"
            className="p-2 rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-zinc-300 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scroll p-6 space-y-6">
          {project.screenshots && project.screenshots.length > 0 && (
            <div className="space-y-2.5">
              <div className="relative aspect-[16/8] w-full rounded-2xl overflow-hidden border border-white/10 bg-black">
                <img
                  src={project.screenshots[shotIdx]}
                  alt={`${project.title} screenshot ${shotIdx + 1}`}
                  className="h-full w-full object-cover object-top img-crisp"
                />
              </div>
              {project.screenshots.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  {project.screenshots.map((s, i) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setShotIdx(i)}
                      className={`h-11 w-20 rounded-lg overflow-hidden border transition-all ${
                        i === shotIdx
                          ? 'border-[#3b82ff] ring-2 ring-[#3b82ff]/40'
                          : 'border-white/10 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={s} alt="" className="h-full w-full object-cover img-crisp" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-300">
            {project.description}
          </p>

          {project.philosophy && (
            <div className="rounded-xl border border-[#3b82ff]/30 bg-[#3b82ff]/10 px-4 py-3 font-mono text-xs text-blue-200">
              Philosophy: &ldquo;{project.philosophy}&rdquo;
            </div>
          )}

          {project.metrics && project.metrics.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {project.metrics.map((m) => (
                <span
                  key={m}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 font-mono text-xs text-emerald-200"
                >
                  <Sparkles className="h-3 w-3" />
                  {m}
                </span>
              ))}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <h3 className="font-mono text-xs text-zinc-400 uppercase tracking-wider mb-2.5">
                Key Features
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-zinc-300">
                {project.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="text-[#22d3ee] mt-0.5">›</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              {project.role && (
                <div>
                  <h3 className="font-mono text-xs text-zinc-400 uppercase tracking-wider mb-1">
                    Role
                  </h3>
                  <p className="text-sm text-zinc-200">{project.role}</p>
                </div>
              )}

              <div>
                <h3 className="font-mono text-xs text-zinc-400 uppercase tracking-wider mb-2">
                  Stack
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/10 font-mono text-[11px] text-zinc-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-white/10 bg-black/40 flex items-center justify-between">
          <span className="font-mono text-[11px] text-zinc-500">
            {project.githubUrl ? 'open-source repository' : 'prototype · no public repo'}
          </span>
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-[#3b82ff]/20 hover:bg-[#3b82ff]/35 border border-[#3b82ff]/45 font-mono text-xs text-white transition-colors"
            >
              <Github className="h-3.5 w-3.5" />
              <span>View on GitHub</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
