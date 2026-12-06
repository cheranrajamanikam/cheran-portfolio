import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ChevronLeft, ChevronRight, Download, ExternalLink, Github, Linkedin, Mail, Maximize2, X } from 'lucide-react'
import { bookSpreads, bookUiCopy, personal, projects, siteMeta } from '../data/portfolio'
import { TOTAL_SPREADS, useBookStore } from '../store/bookStore'

export function BookOverlay() {
  const stage = useBookStore((s) => s.stage)
  const activeSpread = useBookStore((s) => s.activeSpread)
  const zoomSide = useBookStore((s) => s.zoomSide)
  const loadProgress = useBookStore((s) => s.loadProgress)
  const isMobile = useBookStore((s) => s.isMobile)
  const contactOpen = useBookStore((s) => s.contactOpen)
  const activeProject = useBookStore((s) => s.activeProject)

  const openBook = useBookStore((s) => s.openBook)
  const closeBook = useBookStore((s) => s.closeBook)
  const nextSpread = useBookStore((s) => s.nextSpread)
  const prevSpread = useBookStore((s) => s.prevSpread)
  const jumpToSpread = useBookStore((s) => s.jumpToSpread)
  const zoomIn = useBookStore((s) => s.zoomIn)
  const zoomOut = useBookStore((s) => s.zoomOut)
  const setContactOpen = useBookStore((s) => s.setContactOpen)
  const setActiveProject = useBookStore((s) => s.setActiveProject)

  // Global keyboard navigation: Enter opens, Arrows flip, Esc returns/closes
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (contactOpen || activeProject) return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return

      if (e.key === 'Escape') {
        if (stage === 'zoomed') zoomOut()
        else if (stage === 'open') closeBook()
      } else if (e.key === 'Enter' && stage === 'closed') {
        openBook()
      } else if (e.key === 'ArrowRight') {
        if (stage === 'closed') openBook()
        else if (stage === 'open' || stage === 'zoomed') nextSpread()
      } else if (e.key === 'ArrowLeft') {
        if (stage === 'open' || stage === 'zoomed') prevSpread()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [stage, contactOpen, activeProject, openBook, closeBook, nextSpread, prevSpread, zoomOut])

  const currentSpreadMeta = bookSpreads[activeSpread] || bookSpreads[0]

  // Contextual zoomed quick-actions bar so every link & CTA is also 100% keyboard/screen-reader accessible in zoom mode
  const renderZoomQuickActions = () => {
    if (activeSpread === 0) {
      return (
        <>
          <button
            type="button"
            onClick={() => jumpToSpread(2)}
            className="rounded-full bg-[#e2f158] px-3.5 py-1.5 text-xs font-semibold text-zinc-950"
          >
            {bookUiCopy.heroPrimaryCta}
          </button>
          <a
            href={personal.resume}
            download="Cheran_Rajamanikam_Resume.pdf"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs text-white"
          >
            <Download size={13} /> {bookUiCopy.heroSecondaryCta}
          </a>
        </>
      )
    }
    if (activeSpread === 2) {
      return (
        <>
          <button
            type="button"
            onClick={() => setActiveProject(projects[0])}
            className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-950"
          >
            Open Case Study
          </button>
          <a
            href={projects[0].github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs text-white"
          >
            <Github size={13} /> GitHub
          </a>
        </>
      )
    }
    if (activeSpread === 8) {
      return (
        <>
          <button
            type="button"
            onClick={() => setContactOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-950"
          >
            <Mail size={13} /> Compose Message
          </button>
          <a
            href={personal.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs text-white"
          >
            <Github size={13} /> GitHub
          </a>
          <a
            href={personal.linkedin}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs text-white"
          >
            <Linkedin size={13} /> LinkedIn
          </a>
          <a
            href={personal.resume}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs text-white"
          >
            <ExternalLink size={13} /> View Resume
          </a>
        </>
      )
    }
    return null
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between">
      {/* FIXED MINIMAL TOP BAR (always above canvas, never distorted) */}
      <header className="pointer-events-auto flex items-center justify-between px-5 py-4 sm:px-9 sm:py-6">
        <button
          type="button"
          onClick={() => {
            if (stage === 'zoomed') zoomOut()
            else if (stage === 'open') jumpToSpread(0)
            else if (stage === 'closed') openBook()
          }}
          data-cursor-label={stage === 'closed' ? 'Open' : 'Contents'}
          aria-label={`${siteMeta.brandWordmark} — ${personal.name}`}
          className="group flex items-center gap-2.5 rounded-lg px-1.5 py-1 text-left transition hover:opacity-90"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-zinc-950 shadow-sm">
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
              <path
                d="M15.5 8a5 5 0 1 0 0 8"
                stroke="#09090b"
                strokeWidth="2.6"
                fill="none"
                strokeLinecap="round"
              />
              <circle cx="16.5" cy="12" r="1.4" fill="#ff6a1a" />
            </svg>
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-white">
            {siteMeta.brandWordmark}
          </span>
        </button>

        <div className="flex items-center gap-2.5">
          {stage !== 'closed' && stage !== 'loading' && (
            <button
              type="button"
              onClick={closeBook}
              data-cursor-label="Close"
              className="hidden rounded-full border border-white/15 bg-black/50 px-3.5 py-2 text-xs font-medium text-zinc-200 backdrop-blur-md transition hover:border-white/35 hover:text-white sm:inline-flex"
            >
              Close Book
            </button>
          )}
          <button
            type="button"
            onClick={() => setContactOpen(true)}
            data-cursor-label="Contact"
            className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 shadow-lg transition hover:bg-zinc-200 sm:px-5 sm:py-2.5 sm:text-[13px]"
          >
            {bookUiCopy.getInTouchLabel}
          </button>
        </div>
      </header>

      {/* CLOSED STATE HEADLINE OVERLAY (Left-aligned above closed book, matching frame_015 & frame_016) */}
      <AnimatePresence>
        {stage === 'closed' && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute left-[5.5vw] top-[15vh] max-w-xl pr-6 sm:top-[16.5vh]"
          >
            <h1 className="font-display text-4xl font-medium leading-[1.04] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.75rem]">
              {bookUiCopy.closedHeadlineLine1}
              <br />
              {bookUiCopy.closedHeadlineLine2}
            </h1>
            <p className="mt-3.5 max-w-md text-xs leading-relaxed text-zinc-400 sm:text-sm">
              {bookUiCopy.closedSubline}
            </p>
            <div className="pointer-events-auto mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={openBook}
                data-cursor-label="Open"
                data-cursor-mode="open"
                className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-white backdrop-blur-md transition hover:border-white/45 hover:bg-white/15"
              >
                Open Portfolio →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LOADING STATUS & INITIAL PRE-WEBGL SPREAD SILHOUETTE (never shows blank black frame) */}
      <AnimatePresence>
        {stage === 'loading' && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="pointer-events-none mb-6 flex flex-col items-center gap-4"
          >
            {loadProgress < 25 && (
              <div className="mb-8 flex w-[min(78vw,780px)] aspect-[2.85/1] overflow-hidden rounded-lg border border-white/10 shadow-2xl">
                <div className="flex w-1/2 flex-col justify-between bg-[#f6f3ec] p-6 text-zinc-900 sm:p-10">
                  <span className="font-display text-xs font-semibold tracking-tight">{siteMeta.brandWordmark}</span>
                  <span className="font-display text-2xl font-semibold sm:text-4xl">{bookUiCopy.contentsTitle}</span>
                  <span className="font-mono-code text-[10px] text-zinc-500">{bookUiCopy.heroSubEyebrow}</span>
                </div>
                <div className="relative flex w-1/2 items-end justify-end bg-gradient-to-br from-[#0a5ec2] via-[#1978d8] to-[#5d8fb8] p-6 sm:p-10">
                  <span className="font-display text-4xl font-medium text-white/95 sm:text-6xl">
                    {String(loadProgress).padStart(2, '0')}%
                  </span>
                </div>
              </div>
            )}
            <span className="font-mono-code rounded-full border border-white/15 bg-black/60 px-4 py-1.5 text-[11px] tracking-widest text-zinc-300 backdrop-blur-md">
              PREPARING STUDIO & SPREADS · {loadProgress}%
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ZOOMED MODE TOP-CENTER BACK BAR */}
      <AnimatePresence>
        {stage === 'zoomed' && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="pointer-events-auto fixed left-1/2 top-4 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/20 bg-black/75 px-3 py-1.5 backdrop-blur-xl sm:top-6"
          >
            <button
              type="button"
              onClick={zoomOut}
              data-cursor-label="Back"
              data-cursor-mode="back"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
            >
              <ArrowLeft size={14} /> Back (Esc)
            </button>
            <button
              type="button"
              onClick={() => zoomIn(zoomSide === 'left' ? 'right' : 'left')}
              className="rounded-full px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10"
            >
              {zoomSide === 'left' ? 'Right Page →' : '← Left Page'}
            </button>
            <button
              type="button"
              onClick={() => zoomIn('spread')}
              className="hidden rounded-full px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-white/10 sm:inline-flex"
            >
              Full Spread
            </button>
            {renderZoomQuickActions()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* OPEN / ZOOMED BOTTOM NAVIGATION BAR */}
      <AnimatePresence>
        {(stage === 'open' || stage === 'flipping' || stage === 'zoomed') && (
          <motion.footer
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="pointer-events-auto mb-4 flex flex-col items-center gap-2.5 px-4 sm:mb-6"
          >
            {/* Mobile single-page left/right toggle */}
            {isMobile && stage === 'open' && (
              <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/75 p-1 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => useBookStore.setState({ zoomSide: 'left' })}
                  className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                    zoomSide === 'left' ? 'bg-white text-zinc-950' : 'text-zinc-300'
                  }`}
                >
                  Left Page
                </button>
                <button
                  type="button"
                  onClick={() => useBookStore.setState({ zoomSide: 'right' })}
                  className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                    zoomSide !== 'left' ? 'bg-white text-zinc-950' : 'text-zinc-300'
                  }`}
                >
                  Right Page
                </button>
              </div>
            )}

            <nav
              aria-label="Book spread navigation"
              className="flex items-center gap-2 rounded-full border border-white/15 bg-black/70 px-2.5 py-1.5 backdrop-blur-xl sm:gap-3 sm:px-3.5"
            >
              <button
                type="button"
                onClick={prevSpread}
                aria-label="Previous spread"
                data-cursor-label="Prev"
                data-cursor-mode="flip"
                className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-300 transition hover:bg-white/10 hover:text-white"
              >
                <ChevronLeft size={16} />
              </button>

              <div className="hidden items-center gap-1.5 sm:flex">
                {bookSpreads.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    aria-label={`Jump to ${sp.title}`}
                    data-cursor-label={sp.tocLabel}
                    data-cursor-mode="flip"
                    onClick={() => jumpToSpread(sp.index)}
                    className={`h-2 rounded-full transition-all ${
                      sp.index === activeSpread ? 'w-6 bg-white' : 'w-2 bg-white/25 hover:bg-white/55'
                    }`}
                  />
                ))}
              </div>

              <span className="font-mono-code px-2 text-[11px] text-zinc-300">
                {String(activeSpread + 1).padStart(2, '0')} / {String(TOTAL_SPREADS).padStart(2, '0')} ·{' '}
                <span className="text-white">{currentSpreadMeta.tocLabel}</span>
              </span>

              {stage === 'open' ? (
                <button
                  type="button"
                  onClick={() => zoomIn(isMobile ? zoomSide : 'spread')}
                  aria-label="Zoom into spread"
                  data-cursor-label="View"
                  data-cursor-mode="view"
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 text-[11px] font-medium text-white transition hover:bg-white/20"
                >
                  <Maximize2 size={12} /> Zoom
                </button>
              ) : (
                stage === 'zoomed' && (
                  <button
                    type="button"
                    onClick={zoomOut}
                    aria-label="Exit zoom"
                    data-cursor-label="Back"
                    data-cursor-mode="back"
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-white px-3 text-[11px] font-semibold text-zinc-950"
                  >
                    <X size={12} /> Back
                  </button>
                )
              )}

              <button
                type="button"
                onClick={nextSpread}
                disabled={activeSpread >= TOTAL_SPREADS - 1}
                aria-label="Next spread"
                data-cursor-label="Next"
                data-cursor-mode="flip"
                className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-300 transition hover:bg-white/10 hover:text-white disabled:opacity-30"
              >
                <ChevronRight size={16} />
              </button>
            </nav>
          </motion.footer>
        )}
      </AnimatePresence>
    </div>
  )
}
