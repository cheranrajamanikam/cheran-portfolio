import { useEffect, useRef, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Lenis from 'lenis'
import { Download, ExternalLink, FileText, Github, Linkedin, Mail, Phone, X } from 'lucide-react'
import { bookUiCopy, personal, siteMeta, type Project } from '../data/portfolio'
import { useBookStore } from '../store/bookStore'

export function ContactDrawer() {
  const open = useBookStore((s) => s.contactOpen)
  const setOpen = useBookStore((s) => s.setContactOpen)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  useEffect(() => {
    if (!open || !scrollRef.current) return
    const lenis = new Lenis({ wrapper: scrollRef.current, smoothWheel: true })
    let raf = 0
    const tick = (time: number) => {
      lenis.raf(time)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
    }
  }, [open])

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    window.location.href = `mailto:${personal.email}?subject=${encodeURIComponent(
      'Portfolio message from ' + f.get('name')
    )}&body=${encodeURIComponent(`${f.get('message')}\n\nFrom: ${f.get('name')} (${f.get('email')})`)}`
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setOpen(false)}
        >
          <motion.div
            ref={scrollRef}
            role="dialog"
            aria-modal="true"
            aria-label="Get in Touch"
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 16, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/15 bg-[#101013] p-6 text-zinc-100 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="font-mono-code text-xs uppercase tracking-[0.18em] text-[#ff8c42]">{personal.status}</p>
                <h2 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
                  {bookUiCopy.contactHeading}
                </h2>
                <p className="mt-2 max-w-xl text-sm text-zinc-400">{bookUiCopy.contactSub}</p>
              </div>
              <button
                type="button"
                aria-label="Close contact dialog"
                onClick={() => setOpen(false)}
                data-cursor-label="Close"
                className="rounded-lg border border-white/15 p-2 text-zinc-300 transition hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 grid gap-8 md:grid-cols-2">
              <div className="space-y-5">
                <div className="space-y-2.5 text-sm">
                  <a
                    href={`mailto:${personal.email}`}
                    className="flex items-center gap-2.5 text-zinc-200 transition hover:text-[#ff8c42]"
                  >
                    <Mail size={16} />
                    {personal.email}
                  </a>
                  <a
                    href={`tel:${personal.phone.replace(/\s/g, '')}`}
                    className="flex items-center gap-2.5 text-zinc-200 transition hover:text-[#ff8c42]"
                  >
                    <Phone size={16} />
                    {personal.phone}
                  </a>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={`mailto:${personal.email}`}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
                  >
                    <Mail size={14} /> Email Me
                  </a>
                  <a
                    href={personal.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-white transition hover:border-white/40"
                  >
                    <Github size={14} /> GitHub
                  </a>
                  <a
                    href={personal.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-white transition hover:border-white/40"
                  >
                    <Linkedin size={14} /> LinkedIn
                  </a>
                  <a
                    href={personal.resume}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-white transition hover:border-white/40"
                  >
                    <FileText size={14} /> View Resume
                  </a>
                  <a
                    href={personal.resume}
                    download="Cheran_Rajamanikam_Resume.pdf"
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-white transition hover:border-white/40"
                  >
                    <Download size={14} /> Download Resume
                  </a>
                </div>

                <div className="border-t border-white/10 pt-4 text-xs text-zinc-500">
                  <p className="font-semibold text-zinc-200">{siteMeta.brandFullMark}</p>
                  <p className="mt-1">{personal.roles}</p>
                  <p>{personal.location}</p>
                  <p className="mt-2">{siteMeta.copyright}</p>
                </div>
              </div>

              <form onSubmit={send} className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <label className="block text-xs font-medium text-zinc-400">
                  Name
                  <input
                    required
                    name="name"
                    autoComplete="name"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm text-white focus:border-[#ff8c42] focus:outline-none"
                  />
                </label>
                <label className="block text-xs font-medium text-zinc-400">
                  Email
                  <input
                    required
                    type="email"
                    name="email"
                    autoComplete="email"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm text-white focus:border-[#ff8c42] focus:outline-none"
                  />
                </label>
                <label className="block text-xs font-medium text-zinc-400">
                  Message
                  <textarea
                    required
                    name="message"
                    rows={4}
                    className="mt-1.5 w-full resize-none rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm text-white focus:border-[#ff8c42] focus:outline-none"
                  />
                </label>
                <button
                  type="submit"
                  className="w-full rounded-full bg-white py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
                >
                  Send message
                </button>
                <p className="text-xs text-zinc-500">{bookUiCopy.contactFormNote}</p>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function ProjectDetailModal() {
  const project = useBookStore((s) => s.activeProject)
  const setProject = useBookStore((s) => s.setActiveProject)

  useEffect(() => {
    if (!project) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProject(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [project, setProject])

  const buildRows = (p: Project) =>
    [
      ['Overview', p.description],
      ['Problem', p.problem],
      ['Solution', p.solution],
      ['Architecture', p.architecture],
      ['Implementation', p.implementation],
      ['Results', p.results],
      ['Future improvements', p.future],
    ].filter((r) => Boolean(r[1]))

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setProject(null)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={project.name}
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#101014] p-6 text-zinc-100 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-bold text-white">{project.name}</h3>
                <p className="mt-1 text-sm text-zinc-400">{project.tagline}</p>
              </div>
              <button
                type="button"
                aria-label="Close project modal"
                onClick={() => setProject(null)}
                className="rounded-lg border border-white/15 p-2 text-zinc-300 hover:bg-white/10"
              >
                <X size={18} />
              </button>
            </div>

            {project.features && (
              <div className="mt-5 flex flex-wrap gap-1.5">
                {project.features.map((f) => (
                  <span key={f} className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-zinc-200">
                    {f}
                  </span>
                ))}
              </div>
            )}

            <dl className="mt-6 space-y-4">
              {buildRows(project).map(([heading, copy]) => (
                <div key={heading}>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-sky-300">{heading}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-zinc-300">{copy}</dd>
                </div>
              ))}
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-sky-300">Technologies</dt>
                <dd className="mt-2 flex flex-wrap gap-1.5">
                  {project.tech.map((t) => (
                    <span key={t} className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-zinc-200">
                      {t}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>

            <div className="mt-7 flex gap-3">
              <a
                href={project.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-zinc-950"
              >
                <Github size={15} /> GitHub
              </a>
              {project.demo && (
                <a
                  href={project.demo}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-xs font-medium text-white"
                >
                  <ExternalLink size={15} /> Demo
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
