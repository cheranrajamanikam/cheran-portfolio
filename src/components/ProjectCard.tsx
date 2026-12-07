import { useEffect, useState } from 'react';
import { ProjectItem } from '../data/profile';

function ProceduralCover({ project, isActive }: { project: ProjectItem; isActive: boolean }) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!isActive) return;
    const id = setInterval(() => setTick((t) => (t + 1) % 60), 900);
    return () => clearInterval(id);
  }, [isActive]);

  switch (project.coverVariant) {
    case 'researchmind':
      return (
        <div className="relative h-full w-full bg-gradient-to-br from-[#0c1220] via-[#0d1018] to-[#080a10] p-5 flex flex-col justify-between overflow-hidden">
          <div className="flex items-center justify-between font-mono text-[10px] text-blue-300/80">
            <span>LOCAL-FIRST · OLLAMA + SQLITE</span>
            <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-200">page-grounded</span>
          </div>
          <div className="relative my-auto space-y-2.5">
            {[
              { page: 'p.04', line: 'PCA-optimized quantum kernel encoding achieves 97.2%…', active: tick % 3 === 0 },
              { page: 'p.11', line: 'Evidence vector matched [cosine=0.94] → chunk #182', active: tick % 3 === 1 },
              { page: 'p.19', line: 'Citation verified against source PDF bounding box', active: tick % 3 === 2 },
            ].map((item) => (
              <div
                key={item.page}
                className={`rounded-xl border px-3 py-2 font-mono text-[11px] transition-all duration-500 ${
                  item.active
                    ? 'border-[#3b82ff]/60 bg-[#3b82ff]/15 text-white translate-x-1 shadow-[0_0_24px_rgba(59,130,255,0.22)]'
                    : 'border-white/10 bg-white/[0.03] text-zinc-400'
                }`}
              >
                <span className="text-[#22d3ee] mr-2">[{item.page}]</span>
                <span>{item.line}</span>
              </div>
            ))}
          </div>
          <div className="font-mono text-[11px] text-zinc-400 border-t border-white/10 pt-2">
            &ldquo;{project.philosophy}&rdquo;
          </div>
        </div>
      );

    case 'motocompanion':
      return (
        <div className="relative h-full w-full bg-[#090d14] overflow-hidden p-5 flex flex-col justify-between">
          <svg viewBox="0 0 360 210" className="absolute inset-0 w-full h-full opacity-80">
            <defs>
              <linearGradient id="routeGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#3b82ff" />
              </linearGradient>
            </defs>
            {/* Map grid lines */}
            {[40, 80, 120, 160].map((y) => (
              <line key={y} x1="0" y1={y} x2="360" y2={y} stroke="rgba(255,255,255,0.05)" />
            ))}
            {[60, 140, 220, 300].map((x) => (
              <line key={x} x1={x} y1="0" x2={x} y2="210" stroke="rgba(255,255,255,0.05)" />
            ))}
            <path
              d="M 28 165 C 85 150, 105 70, 168 85 C 228 100, 240 42, 330 48"
              fill="none"
              stroke="url(#routeGlow)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="10 6"
            />
            <circle cx="28" cy="165" r="6" fill="#22d3ee" />
            <circle cx="168" cy="85" r="7" fill="#3b82ff" />
            <circle cx="330" cy="48" r="6" fill="#8b5cf6" />
          </svg>
          <div className="relative z-10 flex justify-between font-mono text-[10px] text-cyan-300">
            <span>MAPLIBRE · OSRM · TELEMETRY</span>
            <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/30">
              Data Scientist
            </span>
          </div>
          <div className="relative z-10 grid grid-cols-3 gap-2 font-mono text-[10px]">
            <div className="rounded-lg bg-black/60 border border-white/10 p-2">
              <div className="text-zinc-500">SAFETY</div>
              <div className="text-cyan-300 text-xs font-semibold">94.2 idx</div>
            </div>
            <div className="rounded-lg bg-black/60 border border-white/10 p-2">
              <div className="text-zinc-500">RIDERS</div>
              <div className="text-white text-xs font-semibold">Matched</div>
            </div>
            <div className="rounded-lg bg-black/60 border border-white/10 p-2">
              <div className="text-zinc-500">WEATHER</div>
              <div className="text-blue-300 text-xs font-semibold">Clear</div>
            </div>
          </div>
        </div>
      );

    case 'studyplanner':
      return (
        <div className="relative h-full w-full bg-gradient-to-br from-[#130e24] via-[#0c0d16] to-[#08090e] p-5 flex flex-col justify-between overflow-hidden">
          <div className="flex items-center justify-between font-mono text-[10px]">
            <span className="text-violet-300">SMART EXAM PLANNER · PRIORITY ENGINE</span>
            <span className="px-2 py-0.5 rounded-full bg-violet-500/20 border border-violet-400/35 text-violet-200">
              14d to exams
            </span>
          </div>

          <div className="my-auto space-y-2">
            {[
              {
                subject: 'Quantum Feature Encoding',
                badge: 'Weak Topic · +45m',
                pct: 52,
                color: 'from-amber-400 to-violet-500',
                active: tick % 3 === 0,
              },
              {
                subject: 'Deep Learning & CNNs',
                badge: 'High Weight · 2h',
                pct: 78,
                color: 'from-violet-500 to-blue-500',
                active: tick % 3 === 1,
              },
              {
                subject: 'Linear Algebra & PCA',
                badge: 'On Track · 94%',
                pct: 94,
                color: 'from-blue-400 to-cyan-400',
                active: tick % 3 === 2,
              },
            ].map((item) => (
              <div
                key={item.subject}
                className={`rounded-xl border px-3 py-2 transition-all duration-500 ${
                  item.active
                    ? 'border-violet-400/55 bg-violet-500/15 shadow-[0_0_20px_rgba(139,92,246,0.2)]'
                    : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[10px] mb-1.5">
                  <span className="text-zinc-100 font-medium">{item.subject}</span>
                  <span className="text-cyan-300">{item.badge}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${item.color} transition-all duration-500`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400 border-t border-white/10 pt-2">
            <span>Schedule auto-balanced from daily logs</span>
            <span className="text-violet-300">Adaptive Sprint</span>
          </div>
        </div>
      );

    case 'precedent':
      return (
        <div className="relative h-full w-full bg-gradient-to-br from-[#08151d] via-[#0b0e16] to-[#09090d] p-5 flex flex-col justify-between">
          <div className="flex justify-between font-mono text-[10px] text-cyan-300">
            <span>PHARMA CAPA · MULTI-AGENT DEBATE</span>
            <span>3 ROLES</span>
          </div>
          <div className="grid grid-cols-3 gap-2.5 my-auto">
            {[
              { name: 'Investigator', desc: 'Deviation trace', color: 'border-cyan-400/45 bg-cyan-500/10 text-cyan-200' },
              { name: 'Skeptic', desc: 'Challenges root', color: 'border-violet-400/45 bg-violet-500/10 text-violet-200' },
              { name: 'Auditor', desc: 'Verifies CAPA', color: 'border-blue-400/45 bg-blue-500/10 text-blue-200' },
            ].map((agent, i) => (
              <div
                key={agent.name}
                className={`rounded-xl border p-3 transition-transform duration-500 ${agent.color} ${
                  tick % 3 === i ? '-translate-y-1.5 shadow-lg' : 'opacity-80'
                }`}
              >
                <div className="font-mono text-[11px] font-semibold">{agent.name}</div>
                <div className="text-[10px] text-zinc-400 mt-1">{agent.desc}</div>
              </div>
            ))}
          </div>
          <div className="font-mono text-[10px] text-zinc-400">
            Evidence-backed CAPA · Recurrence analysis
          </div>
        </div>
      );

    case 'kaamkahisaab':
    default:
      return (
        <div className="relative h-full w-full bg-gradient-to-br from-[#071815] via-[#0b1014] to-[#08090c] p-5 flex flex-col justify-between">
          <div className="flex justify-between font-mono text-[10px] text-emerald-300">
            <span>MULTILINGUAL VOICE LEDGER</span>
            <span>DAILY-WAGE COMPANION</span>
          </div>
          <div className="my-auto flex items-center justify-center gap-1.5 h-16">
            {Array.from({ length: 18 }).map((_, i) => {
              const h = 18 + Math.abs(Math.sin((i + tick) * 0.65)) * 44;
              return (
                <div
                  key={i}
                  style={{ height: `${h}px` }}
                  className="w-1.5 rounded-full bg-gradient-to-t from-emerald-500/60 to-cyan-300 transition-all duration-300"
                />
              );
            })}
          </div>
          <div className="rounded-xl border border-emerald-500/25 bg-black/40 px-3 py-2 font-mono text-[11px] text-zinc-200 flex justify-between">
            <span>Shift + Advance logged</span>
            <span className="text-emerald-300">Voice → Ledger</span>
          </div>
        </div>
      );
  }
}

interface ProjectCardProps {
  project: ProjectItem;
  offset: number; // relative index from active stop
  isActive: boolean;
  onSelect: () => void;
  onFocus: () => void;
}

export function ProjectCard({ project, offset, isActive, onSelect, onFocus }: ProjectCardProps) {
  const [sheen, setSheen] = useState({ x: 50, y: 50, rx: 0, ry: 0 });
  const [shotIndex, setShotIndex] = useState(0);

  const hasShots = Boolean(project.screenshots && project.screenshots.length > 0);

  useEffect(() => {
    if (!isActive || !hasShots || (project.screenshots?.length ?? 0) <= 1) return;
    const timer = setInterval(() => {
      setShotIndex((i) => (i + 1) % (project.screenshots?.length ?? 1));
    }, 3200);
    return () => clearInterval(timer);
  }, [isActive, hasShots, project.screenshots]);

  const absOffset = Math.abs(offset);
  if (absOffset > 3.2) return null;

  const isNarrow = typeof window !== 'undefined' && window.innerWidth < 640;
  const translateX = offset * (isNarrow ? 275 : 330);
  const translateZ = -absOffset * (isNarrow ? 130 : 170);
  const rotateY = Math.max(-38, Math.min(38, -offset * 22));
  const scale = isActive ? 1 : Math.max(0.68, 1 - absOffset * 0.14);
  const opacity = Math.max(0, 1 - absOffset * 0.28);
  const blur = isActive ? 0 : Math.min(4, absOffset * 1.4);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isActive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setSheen({
      x: nx * 100,
      y: ny * 100,
      rx: -(ny - 0.5) * 7,
      ry: (nx - 0.5) * 9,
    });
  };

  return (
    <div
      style={{
        transform: `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
        opacity,
        filter: blur > 0 ? `blur(${blur}px) saturate(${Math.max(0.35, 1 - absOffset * 0.3)})` : 'none',
        zIndex: Math.round(20 - absOffset * 4),
        transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease, filter 420ms ease',
      }}
      className="absolute left-1/2 top-1/2 -ml-[min(43vw,170px)] sm:-ml-[240px] -mt-[140px] sm:-mt-[175px] w-[86vw] max-w-[340px] sm:max-w-none sm:w-[480px] select-none"
    >
      <div
        role="button"
        tabIndex={isActive ? 0 : -1}
        aria-label={`${project.title} — ${project.subtitle}`}
        onClick={() => (isActive ? onSelect() : onFocus())}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (isActive) onSelect();
            else onFocus();
          }
        }}
        onPointerMove={handleMove}
        onPointerLeave={() => setSheen({ x: 50, y: 50, rx: 0, ry: 0 })}
        style={{
          transform: isActive ? `perspective(900px) rotateX(${sheen.rx}deg) rotateY(${sheen.ry}deg)` : undefined,
          transition: 'transform 220ms ease-out',
        }}
        className={`relative h-[220px] sm:h-[290px] w-full rounded-[22px] overflow-hidden cursor-pointer border ${
          isActive
            ? 'border-white/25 shadow-[0_28px_80px_rgba(0,0,0,0.85),0_0_40px_rgba(59,130,255,0.16)]'
            : 'border-white/10 shadow-2xl'
        } bg-[#101015]`}
      >
        {/* Real 1440p screenshots if present in public/projects/, else procedural animated cover */}
        {hasShots && project.screenshots ? (
          <div className="relative h-full w-full bg-[#09090c]">
            {project.screenshots.map((src, i) => (
              <img
                key={src}
                src={src}
                alt={`${project.title} preview ${i + 1}`}
                className={`absolute inset-0 h-full w-full object-cover object-top img-crisp transition-opacity duration-700 ${
                  i === shotIndex ? 'opacity-100' : 'opacity-0'
                }`}
                loading="lazy"
              />
            ))}
            {project.screenshots.length > 1 && (
              <div className="absolute bottom-2.5 right-3 z-10 flex gap-1.5 rounded-full bg-black/55 px-2 py-1 backdrop-blur-md">
                {project.screenshots.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 w-1.5 rounded-full transition-colors ${
                      i === shotIndex ? 'bg-white' : 'bg-white/30'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <ProceduralCover project={project} isActive={isActive} />
        )}

        {/* Cursor-following glass sheen */}
        {isActive && (
          <div
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              background: `radial-gradient(circle at ${sheen.x}% ${sheen.y}%, rgba(255,255,255,0.18), transparent 48%)`,
            }}
          />
        )}
      </div>

      {/* Caption row below card */}
      <div
        className={`mt-3.5 flex items-baseline justify-between gap-3 px-1 transition-opacity duration-300 ${
          isActive ? 'opacity-100' : 'opacity-50'
        }`}
      >
        <div className="text-sm sm:text-base font-medium text-white truncate">
          {project.title}
        </div>
        <div className="font-mono text-[11px] sm:text-xs text-zinc-400 shrink-0">{project.tag}</div>
      </div>
    </div>
  );
}
