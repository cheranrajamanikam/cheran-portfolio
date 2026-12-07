import { useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  FileCode2,
  Globe,
  Linkedin,
  Mail,
  Presentation,
  Terminal,
} from 'lucide-react';
import { PROFILE } from '../data/profile';

const SERVICE_ICONS = [Globe, Terminal, Bot, Presentation, FileCode2];

export function FreelanceScene() {
  const [copied, setCopied] = useState(false);
  const f = PROFILE.freelance;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.identity.email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = PROFILE.identity.email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <section
      aria-label={f.pageTitle}
      className="relative h-full w-full flex flex-col items-center justify-start md:justify-center px-4 sm:px-10 pb-28 sm:pb-24 pt-16 overflow-y-auto overflow-x-hidden custom-scroll touch-pan-y"
    >
      {/* Subtle studio ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[380px] rounded-full blur-[130px] opacity-20"
          style={{
            background:
              'radial-gradient(circle, rgba(34,211,238,0.45) 0%, rgba(59,130,255,0.35) 55%, transparent 80%)',
          }}
        />
      </div>

      <div className="relative z-20 w-full max-w-4xl space-y-5 my-auto">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 font-mono text-xs text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>11 · ~/freelancing</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            {f.pageTitle}
          </h2>
        </div>

        <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/15 space-y-6">
          {/* Greeting & Intro */}
          <div className="space-y-2.5">
            <p className="text-base sm:text-lg font-medium text-white">{f.greeting}</p>
            <p className="text-sm sm:text-[15px] text-zinc-200 leading-relaxed">{f.intro}</p>
          </div>

          {/* Services List */}
          <div className="space-y-3">
            <div className="font-mono text-xs text-[#22d3ee]">{f.servicesHeading}</div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {f.services.map((service, idx) => {
                const Icon = SERVICE_ICONS[idx % SERVICE_ICONS.length];
                return (
                  <div
                    key={service}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3 hover:border-[#3b82ff]/45 hover:bg-[#3b82ff]/10 transition-colors"
                  >
                    <Icon className="h-4 w-4 text-[#3b82ff] shrink-0" />
                    <span className="text-xs sm:text-sm text-zinc-100">{service}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Closing message */}
          <div className="space-y-1.5 pt-2 border-t border-white/[0.08] text-sm text-zinc-300 leading-relaxed">
            {f.closingLines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={`mailto:${PROFILE.identity.email}?subject=Freelance%20Project%20Inquiry`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3b82ff]/25 hover:bg-[#3b82ff]/40 border border-[#3b82ff]/55 font-mono text-xs text-white transition-all"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Email {PROFILE.identity.email}</span>
            </a>

            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass-pill font-mono text-xs text-zinc-200 hover:text-white transition-all"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-300">copied email</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#22d3ee]" />
                  <span>copy email</span>
                </>
              )}
            </button>

            <a
              href={PROFILE.identity.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass-pill font-mono text-xs text-zinc-200 hover:text-white transition-all"
            >
              <Linkedin className="h-3.5 w-3.5 text-[#3b82ff]" />
              <span>linkedin</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
