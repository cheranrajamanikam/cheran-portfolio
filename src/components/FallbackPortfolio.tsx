import { useEffect, useState, type FormEvent } from 'react'
import { Award, Download, FileText, Github, Linkedin, Mail, Phone } from 'lucide-react'
import {
  bookUiCopy,
  certifications,
  earlier,
  education,
  experience,
  galleryPhotos,
  learning,
  personal,
  projects,
  research,
  siteMeta,
  skills,
  stats,
} from '../data/portfolio'

export function FallbackPortfolio({ reason }: { reason?: string }) {
  const [skillCat, setSkillCat] = useState(Object.keys(skills)[0])

  useEffect(() => {
    document.body.classList.add('is-fallback')
    return () => document.body.classList.remove('is-fallback')
  }, [])

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    window.location.href = `mailto:${personal.email}?subject=${encodeURIComponent(
      'Portfolio message from ' + f.get('name')
    )}&body=${encodeURIComponent(`${f.get('message')}\n\nFrom: ${f.get('name')} (${f.get('email')})`)}`
  }

  return (
    <div className="min-h-screen bg-[#070a12] text-zinc-100">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070a12]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <span className="font-display text-lg font-bold text-white">{siteMeta.brandFullMark}</span>
          <a
            href="#contact"
            className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950"
          >
            {bookUiCopy.getInTouchLabel}
          </a>
        </div>
      </header>

      {reason && (
        <div className="mx-auto mt-4 max-w-6xl px-5">
          <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-200">
            Displaying accessible 2D edition ({reason}).
          </p>
        </div>
      )}

      <main className="mx-auto max-w-6xl space-y-20 px-5 py-12">
        <section id="home" className="grid gap-8 md:grid-cols-3">
          <div className="md:col-span-2">
            <p className="font-mono-code text-xs uppercase tracking-widest text-emerald-400">{personal.status}</p>
            <p className="mt-4 text-xs tracking-[0.2em] text-indigo-300">{bookUiCopy.heroSubEyebrow}</p>
            <h1 className="font-display mt-3 text-4xl font-bold text-white sm:text-6xl">
              {bookUiCopy.heroHeadlineLine1} <em className="font-editorial">{bookUiCopy.heroHeadlineLine2}</em>
            </h1>
            <p className="mt-4 text-lg font-medium text-white">I&apos;m {personal.name}.</p>
            <p className="mt-1 text-sm text-zinc-400">{personal.roles}</p>
            <p className="mt-4 max-w-xl text-zinc-300">{personal.intro}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#projects" className="rounded-full bg-[#e2f158] px-5 py-2.5 text-sm font-semibold text-zinc-950">
                {bookUiCopy.heroPrimaryCta}
              </a>
              <a
                href={personal.resume}
                download="Cheran_Rajamanikam_Resume.pdf"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm text-white"
              >
                <Download size={15} /> {bookUiCopy.heroSecondaryCta}
              </a>
            </div>
            <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <dd className="font-display text-2xl font-bold text-white">{s.value}</dd>
                  <dt className="text-xs text-zinc-400">{s.label}</dt>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex flex-col items-start justify-end rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <img src={personal.profilePhoto} alt={personal.name} className="h-16 w-16 rounded-full object-cover" />
            <p className="mt-4 text-[10px] tracking-[0.2em] text-zinc-400">{bookUiCopy.signatureEyebrow}</p>
            <p className="mt-1 font-semibold text-white">{bookUiCopy.signatureTitle}</p>
            <p className="mt-1 text-[11px] text-zinc-400">{bookUiCopy.signatureSub}</p>
          </div>
        </section>

        <section id="about" className="grid items-center gap-8 md:grid-cols-5">
          <div className="md:col-span-2">
            <img src={personal.aboutPhoto} alt={personal.aboutCaptionTitle} className="w-full rounded-xl object-cover" />
          </div>
          <div className="md:col-span-3">
            <h2 className="font-display text-3xl font-semibold text-white">{personal.statement}</h2>
            <p className="mt-4 text-zinc-400">{personal.about[0]}</p>
            <h3 className="mt-6 text-sm font-semibold text-white">{bookUiCopy.aboutHeading}</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {personal.focus.map((f) => (
                <li key={f} className="rounded-md border border-white/10 px-2.5 py-1 text-xs text-zinc-300">
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="gallery">
          <h2 className="font-display text-3xl font-semibold text-white">{bookUiCopy.galleryHeading}</h2>
          <p className="mt-2 text-zinc-400">{bookUiCopy.gallerySub}</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {galleryPhotos.map((g) => (
              <figure key={g.src} className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">
                <img src={g.src} alt={g.title} className="h-60 w-full object-cover" />
                <figcaption className="p-4">
                  <p className="font-medium text-white">{g.title}</p>
                  <p className="mt-1 text-xs text-zinc-400">{g.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="projects">
          <h2 className="font-display text-3xl font-semibold text-white">{bookUiCopy.projectsHeading}</h2>
          <p className="mt-2 text-zinc-400">{bookUiCopy.projectsSub}</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {projects.map((p) => (
              <article key={p.name} className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
                {p.featured && <span className="text-xs text-[#ff8c42]">{bookUiCopy.flagshipLabel}</span>}
                <h3 className="mt-1 font-display text-xl font-semibold text-white">{p.name}</h3>
                <p className="mt-1 text-sm text-zinc-400">{p.tagline}</p>
                <p className="mt-3 text-sm text-zinc-300">{p.description}</p>
                {p.highlight && <p className="mt-3 border-l-2 border-[#ff8c42] pl-3 text-xs text-zinc-200">{p.highlight}</p>}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {p.tech.map((t) => (
                    <span key={t} className="rounded border border-white/10 px-2 py-0.5 text-xs text-zinc-300">
                      {t}
                    </span>
                  ))}
                </div>
                <a href={p.github} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-xs text-sky-300">
                  <Github size={14} /> GitHub
                </a>
              </article>
            ))}
          </div>
        </section>

        <section id="research">
          <h2 className="font-display text-3xl font-semibold text-white">{bookUiCopy.researchHeading}</h2>
          <p className="mt-2 text-zinc-400">{bookUiCopy.researchSub}</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {research.map((r) => (
              <article key={r.title} className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <h3 className="font-medium text-white">{r.title}</h3>
                <p className="mt-2 text-xs text-sky-300">{r.area}</p>
                <p className="mt-3 text-sm text-zinc-400">{r.description}</p>
                <p className="mt-4 text-xs text-zinc-500">{r.status}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="experience">
          <h2 className="font-display text-3xl font-semibold text-white">{bookUiCopy.experienceHeading}</h2>
          <div className="mt-6 space-y-6">
            {experience.map((e) => (
              <article key={e.company} className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <p className="font-mono-code text-xs text-zinc-400">{e.period}</p>
                <h3 className="mt-1 font-semibold text-white">{e.role}</h3>
                <p className="text-sm text-sky-300">{e.company}</p>
                <p className="mt-2 text-sm text-zinc-300">{e.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="skills">
          <h2 className="font-display text-3xl font-semibold text-white">{bookUiCopy.skillsHeading}</h2>
          <p className="mt-2 text-zinc-400">{bookUiCopy.skillsSub}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {Object.keys(skills).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSkillCat(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs ${
                  cat === skillCat ? 'bg-white text-zinc-950 font-semibold' : 'border border-white/15 text-zinc-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <ul className="mt-4 flex flex-wrap gap-2">
            {skills[skillCat].map((item) => (
              <li key={item} className="rounded-md border border-white/10 px-3 py-1.5 text-xs text-zinc-200">
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section id="now" className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="font-semibold text-white">{bookUiCopy.nowBuildingHeading}</h2>
          <p className="mt-2 text-lg font-medium text-white">{bookUiCopy.nowBuildingTitle}</p>
          <p className="text-sm text-zinc-400">{bookUiCopy.nowBuildingSubtitle}</p>
          <p className="mt-2 text-xs text-emerald-400">{bookUiCopy.nowStatusLabel}</p>
          <h3 className="mt-5 text-sm font-medium text-white">{bookUiCopy.nowExploringHeading}</h3>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {learning.map((l) => (
              <li key={l} className="rounded border border-white/10 px-2.5 py-1 text-xs text-zinc-300">
                {l}
              </li>
            ))}
          </ul>
        </section>

        <section id="education">
          <h2 className="font-display text-3xl font-semibold text-white">{bookUiCopy.educationHeading}</h2>
          <div className="mt-5 rounded-xl border border-white/15 bg-white/[0.03] p-6">
            <p className="text-xs text-zinc-400">{education.years}</p>
            <h3 className="mt-1 text-lg font-semibold text-white">{education.degree}</h3>
            <p className="mt-2 text-zinc-200">{education.school}</p>
            <p className="text-xs text-zinc-400">under {education.university}</p>
            <p className="mt-3 text-sm text-zinc-300">
              CGPA {education.cgpa} · {education.distinction}
            </p>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {earlier.map((ed) => (
              <div key={ed.school} className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <p className="text-xs text-zinc-400">
                  {ed.years} · {ed.grade}
                </p>
                <h3 className="mt-1 font-medium text-white">{ed.school}</h3>
                <p className="mt-1 text-xs text-zinc-400">{ed.program}</p>
              </div>
            ))}
          </div>
          <h3 className="mt-8 text-xl font-semibold text-white">{bookUiCopy.certificationsHeading}</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {certifications.map((c) => (
              <div key={c.title} className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <Award size={16} className="text-[#ff8c42]" />
                <p className="mt-2 text-sm font-medium text-white">{c.title}</p>
                <p className="mt-1 text-xs text-zinc-400">
                  {c.issuer} · {c.date}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="grid gap-8 border-t border-white/10 pt-12 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-semibold text-white">{bookUiCopy.contactHeading}</h2>
            <p className="mt-3 text-sm text-zinc-400">{bookUiCopy.contactSub}</p>
            <div className="mt-5 space-y-2 text-sm">
              <a href={`mailto:${personal.email}`} className="flex items-center gap-2 text-zinc-200">
                <Mail size={15} /> {personal.email}
              </a>
              <a href={`tel:${personal.phone.replace(/\s/g, '')}`} className="flex items-center gap-2 text-zinc-200">
                <Phone size={15} /> {personal.phone}
              </a>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <a href={personal.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs">
                <Github size={14} /> GitHub
              </a>
              <a href={personal.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs">
                <Linkedin size={14} /> LinkedIn
              </a>
              <a href={personal.resume} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs">
                <FileText size={14} /> View Resume
              </a>
            </div>
          </div>
          <form onSubmit={send} className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <input required name="name" placeholder="Name" className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm" />
            <input required type="email" name="email" placeholder="Email" className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm" />
            <textarea required name="message" rows={3} placeholder="Message" className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm" />
            <button type="submit" className="w-full rounded-full bg-white py-2.5 text-sm font-semibold text-zinc-950">
              Send message
            </button>
          </form>
        </section>
      </main>
    </div>
  )
}
