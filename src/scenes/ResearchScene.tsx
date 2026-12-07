import { useState } from 'react';
import { PROFILE, ResearchPaper } from '../data/profile';

function BlochVisual() {
  return (
    <div className="relative h-32 w-full rounded-xl bg-gradient-to-br from-[#0b1326] to-[#0a0c12] border border-blue-500/20 overflow-hidden flex items-center justify-between px-4">
      {/* Bloch Sphere SVG */}
      <svg viewBox="0 0 100 100" className="h-24 w-24 shrink-0">
        <circle cx="50" cy="50" r="36" fill="none" stroke="rgba(59,130,255,0.45)" strokeWidth="1.2" />
        <ellipse cx="50" cy="50" rx="36" ry="12" fill="none" stroke="rgba(34,211,238,0.45)" strokeWidth="1" strokeDasharray="3 3" />
        <ellipse cx="50" cy="50" rx="12" ry="36" fill="none" stroke="rgba(139,92,246,0.35)" strokeWidth="1" />
        <line x1="50" y1="10" x2="50" y2="90" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
        <line x1="12" y1="50" x2="88" y2="50" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
        {/* State vector rotating */}
        <g className="origin-center animate-[spin_6s_linear_infinite]" style={{ transformOrigin: '50px 50px' }}>
          <line x1="50" y1="50" x2="72" y2="26" stroke="#22d3ee" strokeWidth="2.2" />
          <circle cx="72" cy="26" r="3.5" fill="#22d3ee" />
        </g>
        <text x="45" y="10" fill="#93c5fd" fontSize="7" fontFamily="monospace">|0⟩</text>
        <text x="45" y="97" fill="#93c5fd" fontSize="7" fontFamily="monospace">|1⟩</text>
      </svg>

      {/* Quantum Circuit Diagram */}
      <div className="flex-1 pl-2 space-y-2.5 font-mono text-[10px]">
        <div className="flex items-center gap-1.5">
          <span className="text-zinc-500">q0</span>
          <div className="h-[1px] flex-1 bg-blue-400/40 relative flex items-center justify-around">
            <span className="px-1.5 py-0.5 rounded bg-blue-500/30 border border-blue-400/50 text-blue-100">H</span>
            <span className="px-1.5 py-0.5 rounded bg-cyan-500/25 border border-cyan-400/50 text-cyan-100">Rz</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-zinc-500">q1</span>
          <div className="h-[1px] flex-1 bg-violet-400/40 relative flex items-center justify-around">
            <span className="px-1.5 py-0.5 rounded bg-violet-500/30 border border-violet-400/50 text-violet-100">PCA</span>
            <span className="px-1.5 py-0.5 rounded bg-blue-500/30 border border-blue-400/50 text-blue-100">QSVM</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function MriScanVisual() {
  return (
    <div className="relative h-32 w-full rounded-xl bg-gradient-to-br from-[#140e24] to-[#0a0b10] border border-violet-500/25 overflow-hidden flex items-center justify-center">
      <svg viewBox="0 0 180 110" className="h-28 w-44">
        <ellipse cx="90" cy="55" rx="44" ry="38" fill="rgba(139,92,246,0.08)" stroke="rgba(167,139,250,0.45)" strokeWidth="1.5" />
        <path
          d="M 90 19 C 72 22, 60 36, 62 55 C 64 74, 74 86, 90 91 C 106 86, 116 74, 118 55 C 120 36, 108 22, 90 19 Z"
          fill="rgba(255,255,255,0.04)"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1"
        />
        <line x1="90" y1="22" x2="90" y2="88" stroke="rgba(255,255,255,0.18)" strokeDasharray="2 2" />
        {/* Highlighted ROI */}
        <circle cx="105" cy="46" r="9" fill="rgba(34,211,238,0.22)" stroke="#22d3ee" strokeWidth="1.3">
          <animate attributeName="r" values="8;11;8" dur="2.4s" repeatCount="indefinite" />
        </circle>
        {/* Scanning laser line */}
        <line x1="36" y1="25" x2="144" y2="25" stroke="#22d3ee" strokeWidth="1.6" opacity="0.85">
          <animate attributeName="y1" values="20;90;20" dur="3.4s" repeatCount="indefinite" />
          <animate attributeName="y2" values="20;90;20" dur="3.4s" repeatCount="indefinite" />
        </line>
      </svg>
      <span className="absolute bottom-2 right-2.5 font-mono text-[9px] text-violet-300/85">
        MRI · Q-CNN
      </span>
    </div>
  );
}

function PlasmonicRingVisual() {
  return (
    <div className="relative h-32 w-full rounded-xl bg-gradient-to-br from-[#081920] to-[#090b10] border border-cyan-500/25 overflow-hidden flex items-center justify-center">
      <svg viewBox="0 0 200 110" className="h-28 w-48">
        {/* Bus waveguides */}
        <line x1="10" y1="24" x2="190" y2="24" stroke="rgba(34,211,238,0.45)" strokeWidth="2.2" />
        <line x1="10" y1="86" x2="190" y2="86" stroke="rgba(59,130,255,0.45)" strokeWidth="2.2" />
        {/* Dual-mode micro-ring resonator */}
        <circle cx="100" cy="55" r="25" fill="none" stroke="rgba(34,211,238,0.5)" strokeWidth="3" />
        <circle cx="100" cy="55" r="18" fill="none" stroke="rgba(139,92,246,0.55)" strokeWidth="1.5" strokeDasharray="6 4">
          <animateTransform attributeName="transform" type="rotate" from="0 100 55" to="360 100 55" dur="5s" repeatCount="indefinite" />
        </circle>
        {/* Orbiting optical photon pulse */}
        <circle r="3.5" fill="#22d3ee">
          <animateMotion dur="2.6s" repeatCount="indefinite" path="M 100,30 A 25,25 0 1,1 99.9,30 Z" />
        </circle>
      </svg>
      <span className="absolute bottom-2 right-2.5 font-mono text-[9px] text-cyan-300/85">
        α-synuclein · λ shift
      </span>
    </div>
  );
}

function PaperCard({ paper }: { paper: ResearchPaper }) {
  const [hovered, setHovered] = useState(false);

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="glass-panel group relative rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3.5 transition-all duration-300 hover:-translate-y-2 hover:border-[#3b82ff]/45 hover:shadow-[0_24px_60px_rgba(59,130,255,0.16)]"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
          <span className="text-zinc-400">{paper.focus}</span>
          {paper.venue && (
            <span className="px-2 py-0.5 rounded-full bg-[#3b82ff]/20 border border-[#3b82ff]/45 text-[#93c5fd]">
              {paper.venue} · {paper.date}
            </span>
          )}
        </div>

        {paper.visualType === 'bloch' && <BlochVisual />}
        {paper.visualType === 'mri' && <MriScanVisual />}
        {paper.visualType === 'plasmonic' && <PlasmonicRingVisual />}

        <h3 className="text-sm sm:text-[15px] font-medium leading-snug text-zinc-100 group-hover:text-white">
          {paper.title}
        </h3>
      </div>

      <div className="pt-2 border-t border-white/[0.07] space-y-1.5">
        <div className="flex items-center justify-between font-mono text-[11px]">
          <span className="text-[#22d3ee]">{paper.role}</span>
          <span className="text-zinc-500">{hovered ? 'verified metadata' : 'hover for summary'}</span>
        </div>
        <p
          className={`text-xs text-zinc-400 leading-relaxed transition-all duration-300 ${
            hovered ? 'max-h-24 opacity-100' : 'max-h-10 opacity-80 line-clamp-2'
          }`}
        >
          {paper.summary}
        </p>
      </div>
    </article>
  );
}

export function ResearchScene() {
  return (
    <section
      aria-label="Research & Publications"
      className="relative h-full w-full flex flex-col items-center justify-start md:justify-center px-4 sm:px-10 pb-28 sm:pb-24 pt-16 overflow-y-auto overflow-x-hidden custom-scroll touch-pan-y"
    >
      <div className="relative z-20 w-full max-w-5xl space-y-6 my-auto">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <div className="font-mono text-xs text-[#3b82ff] mb-1">08 · ~/research</div>
            <h2 className="text-xl sm:text-2xl font-semibold text-white">
              Publications &amp; Scientific Inquiry
            </h2>
          </div>
          <span className="font-mono text-xs text-zinc-400">
            Quantum ML · Medical Imaging · Biosensing
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {PROFILE.research.papers.map((paper) => (
            <PaperCard key={paper.id} paper={paper} />
          ))}
        </div>

        {/* Research Interests Chip Cloud */}
        <div className="pt-2">
          <div className="font-mono text-[11px] text-zinc-500 mb-2.5">research interests</div>
          <div className="flex flex-wrap gap-2">
            {PROFILE.research.interests.map((interest, idx) => (
              <span
                key={interest}
                className="px-3 py-1 rounded-full glass-pill font-mono text-xs text-zinc-200 hover:border-[#22d3ee]/50 hover:text-white transition-colors"
                style={{
                  borderColor:
                    idx % 3 === 0
                      ? 'rgba(59,130,255,0.28)'
                      : idx % 3 === 1
                      ? 'rgba(139,92,246,0.28)'
                      : 'rgba(34,211,238,0.28)',
                }}
              >
                {interest}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
