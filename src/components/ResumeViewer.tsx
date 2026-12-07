import { useEffect, useRef, useState } from 'react';
import { Download, ExternalLink, Minus, Plus, X } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { usePortfolioStore } from '../store/usePortfolioStore';

export function ResumeViewer() {
  const open = usePortfolioStore((s) => s.resumeModalOpen);
  const setOpen = usePortfolioStore((s) => s.setResumeModalOpen);
  const [zoom, setZoom] = useState(100);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll<HTMLElement>(
          'button, a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, setOpen]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Resume PDF viewer"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div
        ref={modalRef}
        className="glass-panel flex flex-col w-full max-w-4xl h-[86vh] rounded-2xl overflow-hidden border border-white/15"
      >
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-white/10 bg-black/40 font-mono text-xs">
          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => setOpen(false)}
            className="flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            <span>close</span>
            <kbd className="px-1.5 py-0.5 text-[10px] rounded bg-white/10 text-zinc-300">esc</kbd>
          </button>

          <span className="text-zinc-300 truncate max-w-[220px] sm:max-w-none">
            {PROFILE.identity.resumeFilename}
          </span>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-lg border border-white/10 bg-white/[0.04] px-1">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => setZoom((z) => Math.max(60, z - 15))}
                className="p-1 text-zinc-400 hover:text-white"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="px-2 tabular-nums text-zinc-200">{zoom}%</span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => setZoom((z) => Math.min(180, z + 15))}
                className="p-1 text-zinc-400 hover:text-white"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>

            <a
              href={PROFILE.identity.resumeUrl}
              download={PROFILE.identity.resumeFilename}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-zinc-200 transition-colors"
            >
              <Download className="h-3 w-3" />
              <span className="hidden sm:inline">download</span>
            </a>

            <a
              href={PROFILE.identity.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#3b82ff]/20 hover:bg-[#3b82ff]/30 border border-[#3b82ff]/40 text-[#93c5fd] transition-colors"
            >
              <ExternalLink className="h-3 w-3" />
              <span className="hidden sm:inline">open pdf</span>
            </a>
          </div>
        </div>

        {/* PDF Canvas */}
        <div className="flex-1 overflow-auto bg-[#18181d] flex justify-center p-4 custom-scroll">
          <div
            style={{
              width: `${zoom}%`,
              minWidth: '300px',
              maxWidth: '1400px',
              height: '100%',
              minHeight: '620px',
            }}
            className="rounded-lg overflow-hidden shadow-2xl bg-white transition-[width] duration-200"
          >
            <iframe
              src={`${PROFILE.identity.resumeUrl}#toolbar=0&navpanes=0`}
              title={PROFILE.identity.resumeFilename}
              className="w-full h-full border-0"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
