import { useEffect, useState } from 'react';
import { Award, X } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { usePortfolioStore } from '../store/usePortfolioStore';

function CountUp({ target }: { target: number }) {
  const [val, setVal] = useState(0);
  const currentStop = usePortfolioStore((s) => s.currentStop);
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);

  useEffect(() => {
    if (currentStop !== 9) return;
    if (reducedMotion) {
      setVal(target);
      return;
    }
    let start = 0;
    const duration = 850;
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      start = Math.round(eased * target);
      setVal(start);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [currentStop, target, reducedMotion]);

  return <span className="tabular-nums">{val}</span>;
}

export function AchievementsScene() {
  const lightboxIdx = usePortfolioStore((s) => s.galleryLightboxIndex);
  const setLightboxIdx = usePortfolioStore((s) => s.setGalleryLightboxIndex);

  const photos = PROFILE.achievements.photos;

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((lightboxIdx + 1) % photos.length);
      if (e.key === 'ArrowLeft') setLightboxIdx((lightboxIdx - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, photos.length, setLightboxIdx]);

  return (
    <section
      aria-label="Achievements and moments"
      className="relative h-full w-full flex flex-col items-center justify-start lg:justify-center px-4 sm:px-10 pb-28 sm:pb-24 pt-16 overflow-y-auto overflow-x-hidden custom-scroll touch-pan-y"
    >
      <div className="relative z-20 w-full max-w-5xl space-y-6 my-auto">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <div className="font-mono text-xs text-[#22d3ee] mb-1">09 · ~/achievements &amp; moments</div>
            <h2 className="text-xl sm:text-2xl font-semibold text-white">
              Competitions, Certifications &amp; Field Moments
            </h2>
          </div>
          <span className="font-mono text-xs text-zinc-400">
            Languages: {PROFILE.achievements.languages.join(' · ')}
          </span>
        </div>

        {/* Podium Highlights + Photo Gallery */}
        <div className="grid lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Podiums + Certs + Extra Hackathons */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-2 gap-3">
              {PROFILE.achievements.highlights.map((h) => (
                <div
                  key={h.id}
                  className="glass-panel rounded-2xl p-4 flex flex-col justify-between border border-white/10 hover:border-[#3b82ff]/45 transition-colors"
                >
                  <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#22d3ee]">
                    <Award className="h-3.5 w-3.5" />
                    <span>PODIUM</span>
                  </div>
                  <div className="my-2">
                    <div className="text-2xl sm:text-3xl font-bold text-white">
                      <CountUp target={h.rankNumber} />
                      <span className="text-base text-zinc-400">{h.rankSuffix}</span>
                      {h.totalParticipants && (
                        <span className="text-xs font-mono text-zinc-400 ml-1">
                          / <CountUp target={h.totalParticipants} />
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="font-mono text-xs text-zinc-300 leading-snug">
                    {h.title}
                    {h.date && <span className="block text-[10px] text-zinc-500 mt-0.5">{h.date}</span>}
                  </div>
                </div>
              ))}
            </div>

            {/* Certifications & Events Mono Box */}
            <div className="glass-panel rounded-2xl p-4 font-mono text-[11px] space-y-3">
              <div>
                <div className="text-zinc-500 mb-1.5">~/certifications</div>
                <ul className="space-y-1 text-zinc-300">
                  {PROFILE.achievements.certifications.map((c) => (
                    <li key={c.name} className="flex justify-between gap-2">
                      <span className="truncate">· {c.name}</span>
                      <span className="text-zinc-500 shrink-0">
                        {c.issuer}, {c.date}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 border-t border-white/[0.07]">
                <div className="text-zinc-500 mb-1.5">~/events &amp; extra prototypes</div>
                <div className="text-zinc-400 leading-relaxed">
                  {PROFILE.achievements.events.join(' · ')}
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {PROFILE.extraHackathons.map((chip) => (
                    <span
                      key={chip}
                      className="px-2.5 py-0.5 rounded-full bg-[#8b5cf6]/15 border border-[#8b5cf6]/35 text-[10px] text-violet-200"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: 3D Tilted 1440p Photo Gallery */}
          <div className="lg:col-span-7 glass-panel rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400 mb-3">
              <span>~/gallery (click to enlarge · 1440p)</span>
              <span>{photos.length} moments</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-white/10 bg-black/50 text-left transition-all duration-300 hover:-translate-y-1.5 hover:rotate-1 hover:border-[#22d3ee]/55 hover:shadow-[0_14px_32px_rgba(34,211,238,0.18)]"
                  style={{
                    transform: idx % 2 === 0 ? 'perspective(600px) rotateY(-3deg)' : 'perspective(600px) rotateY(3deg)',
                  }}
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    className="h-full w-full object-cover img-crisp transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-2.5 py-1.5">
                    <div className="font-mono text-[10px] text-zinc-100 truncate">{photo.caption}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxIdx !== null && photos[lightboxIdx] && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
          role="dialog"
          aria-modal="true"
          aria-label={photos[lightboxIdx].caption}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIdx(null);
          }}
        >
          <div className="relative max-w-4xl w-full flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close photo"
              className="self-end p-2 rounded-full glass-pill text-zinc-200 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={photos[lightboxIdx].src}
              alt={photos[lightboxIdx].alt}
              className="max-h-[75vh] w-auto rounded-2xl border border-white/15 shadow-2xl img-crisp"
            />
            <div className="font-mono text-xs text-zinc-300">{photos[lightboxIdx].caption}</div>
          </div>
        </div>
      )}
    </section>
  );
}
