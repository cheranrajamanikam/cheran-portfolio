import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Copy, FileText, Github, Linkedin } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { usePortfolioStore } from '../store/usePortfolioStore';

export function ContactMenu() {
  const open = usePortfolioStore((s) => s.contactMenuOpen);
  const setOpen = usePortfolioStore((s) => s.setContactMenuOpen);
  const setResumeOpen = usePortfolioStore((s) => s.setResumeModalOpen);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleCopyEmail = async () => {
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

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      if (key === 'l') {
        window.open(PROFILE.identity.linkedin, '_blank', 'noopener,noreferrer');
      } else if (key === 'r') {
        setOpen(false);
        setResumeOpen(true);
      } else if (key === 'c' && !e.metaKey && !e.ctrlKey) {
        void handleCopyEmail();
      } else if (key === 'g') {
        window.open(PROFILE.identity.github, '_blank', 'noopener,noreferrer');
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, setOpen, setResumeOpen]);

  return (
    <div ref={containerRef} className="fixed top-5 left-5 z-40">
      <button
        type="button"
        data-magnetic
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="glass-pill flex items-center gap-2 px-3.5 py-2 rounded-xl font-mono text-xs text-zinc-200 hover:text-white hover:border-white/25 transition-all"
      >
        <span>contact</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 ${
            open ? 'rotate-180 text-white' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="glass-panel mt-2 w-56 rounded-2xl p-1.5 font-mono text-xs origin-top-left animate-[fadeScale_180ms_ease-out]"
        >
          <a
            role="menuitem"
            href={PROFILE.identity.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex items-center justify-between px-3 py-2.5 rounded-xl text-zinc-300 hover:text-white hover:bg-white/[0.07] transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <Linkedin className="h-3.5 w-3.5 text-[#3b82ff]" />
              <span>linkedin</span>
            </span>
            <kbd className="px-1.5 py-0.5 text-[10px] rounded bg-white/[0.06] border border-white/10 text-zinc-400">
              L
            </kbd>
          </a>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setResumeOpen(true);
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-zinc-300 hover:text-white hover:bg-white/[0.07] transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <FileText className="h-3.5 w-3.5 text-[#8b5cf6]" />
              <span>resume</span>
            </span>
            <kbd className="px-1.5 py-0.5 text-[10px] rounded bg-white/[0.06] border border-white/10 text-zinc-400">
              R
            </kbd>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => void handleCopyEmail()}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-zinc-300 hover:text-white hover:bg-white/[0.07] transition-colors"
          >
            <span className="flex items-center gap-2.5">
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-[#22d3ee]" />
              )}
              <span className={copied ? 'text-emerald-300' : ''}>
                {copied ? 'copied' : 'copy email'}
              </span>
            </span>
            <kbd className="px-1.5 py-0.5 text-[10px] rounded bg-white/[0.06] border border-white/10 text-zinc-400">
              C
            </kbd>
          </button>

          <a
            role="menuitem"
            href={PROFILE.identity.github}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex items-center justify-between px-3 py-2.5 rounded-xl text-zinc-300 hover:text-white hover:bg-white/[0.07] transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <Github className="h-3.5 w-3.5 text-zinc-200" />
              <span>github</span>
            </span>
            <kbd className="px-1.5 py-0.5 text-[10px] rounded bg-white/[0.06] border border-white/10 text-zinc-400">
              G
            </kbd>
          </a>
        </div>
      )}
    </div>
  );
}
