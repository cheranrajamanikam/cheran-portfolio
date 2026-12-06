import {
  bookUiCopy,
  certifications,
  earlier,
  education,
  experience,
  galleryPhotos,
  learning,
  nav,
  personal,
  projects,
  research,
  siteMeta,
  skills,
  stats,
} from '../data/portfolio'

// Visually hidden semantic DOM mirror of ALL portfolio content for screen readers, SEO, and automated content checks.
export function SemanticMirror() {
  return (
    <div id="semantic-dom-mirror" className="sr-only-mirror" aria-hidden="false">
      <nav aria-label="Portfolio sections">
        <ul>
          {nav.map((n) => (
            <li key={n}>
              <a href={`#${n.toLowerCase()}`}>{n}</a>
            </li>
          ))}
        </ul>
      </nav>

      <section id="home">
        <p>{personal.status}</p>
        <p>{bookUiCopy.heroSubEyebrow}</p>
        <h1>
          {bookUiCopy.heroHeadlineLine1} {bookUiCopy.heroHeadlineLine2}
        </h1>
        <p>I&apos;m {personal.name}.</p>
        <p>{personal.roles}</p>
        <p>{personal.intro}</p>
        <p>{personal.tagline}</p>
        <img src={personal.profilePhoto} alt={personal.name} />
        <p>{bookUiCopy.signatureEyebrow}</p>
        <p>{bookUiCopy.signatureTitle}</p>
        <p>{bookUiCopy.signatureSub}</p>
        <a href={personal.github}>{personal.github}</a>
        <a href={personal.linkedin}>{personal.linkedin}</a>
        <a href={personal.resume} download="Cheran_Rajamanikam_Resume.pdf">
          {bookUiCopy.heroSecondaryCta}
        </a>
        <dl>
          {stats.map((s) => (
            <div key={s.label}>
              <dd>{s.value}</dd>
              <dt>{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section id="about">
        <img src={personal.aboutPhoto} alt={personal.aboutCaptionTitle} />
        <p>{personal.aboutCaptionTitle}</p>
        <p>{personal.aboutCaptionSub}</p>
        <h2>{personal.statement}</h2>
        <p>{personal.about[0]}</p>
        <h3>{bookUiCopy.aboutHeading}</h3>
        <ul>
          {personal.focus.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </section>

      <section id="gallery">
        <h2>{bookUiCopy.galleryHeading}</h2>
        <p>{bookUiCopy.gallerySub}</p>
        {galleryPhotos.map((g) => (
          <figure key={g.src}>
            <img src={g.src} alt={g.title} />
            <figcaption>
              <strong>{g.title}</strong> — {g.caption}
            </figcaption>
          </figure>
        ))}
      </section>

      <section id="projects">
        <h2>{bookUiCopy.projectsHeading}</h2>
        <p>{bookUiCopy.projectsSub}</p>
        {projects.map((p) => (
          <article key={p.name}>
            {p.featured && <span>{bookUiCopy.flagshipLabel}</span>}
            <h3>{p.name}</h3>
            <p>{p.tagline}</p>
            <p>{p.description}</p>
            {p.problem && <p>Problem: {p.problem}</p>}
            {p.solution && <p>Solution: {p.solution}</p>}
            {p.highlight && <p>{p.highlight}</p>}
            {p.architecture && <p>Architecture: {p.architecture}</p>}
            {p.implementation && <p>Implementation: {p.implementation}</p>}
            {p.results && <p>Results: {p.results}</p>}
            {p.future && <p>Future improvements: {p.future}</p>}
            {p.features && (
              <ul>
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            )}
            <ul>
              {p.tech.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <a href={p.github}>GitHub</a>
          </article>
        ))}
      </section>

      <section id="research">
        <h2>{bookUiCopy.researchHeading}</h2>
        <p>{bookUiCopy.researchSub}</p>
        {research.map((r) => (
          <article key={r.title}>
            <h3>{r.title}</h3>
            <p>{r.area}</p>
            <p>{r.description}</p>
            <p>{r.status}</p>
          </article>
        ))}
      </section>

      <section id="experience">
        <h2>{bookUiCopy.experienceHeading}</h2>
        {experience.map((e) => (
          <article key={e.company}>
            <p>{e.period}</p>
            <h3>{e.role}</h3>
            <p>{e.company}</p>
            <p>{e.description}</p>
          </article>
        ))}
      </section>

      <section id="skills">
        <h2>{bookUiCopy.skillsHeading}</h2>
        <p>{bookUiCopy.skillsSub}</p>
        {Object.entries(skills).map(([cat, items]) => (
          <div key={cat}>
            <h3>{cat}</h3>
            <ul>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section id="now">
        <h2>{bookUiCopy.nowBuildingHeading}</h2>
        <p>{bookUiCopy.nowBuildingTitle}</p>
        <p>{bookUiCopy.nowBuildingSubtitle}</p>
        <p>{bookUiCopy.nowStatusLabel}</p>
        <h3>{bookUiCopy.nowExploringHeading}</h3>
        <ul>
          {learning.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </section>

      <section id="education">
        <h2>{bookUiCopy.educationHeading}</h2>
        <p>{education.years}</p>
        <h3>{education.degree}</h3>
        <p>{education.school}</p>
        <p>under {education.university}</p>
        <p>
          CGPA {education.cgpa} · {education.distinction}
        </p>
        {earlier.map((ed) => (
          <article key={ed.school}>
            <p>
              {ed.years} · {ed.grade}
            </p>
            <h3>{ed.school}</h3>
            <p>{ed.program}</p>
            <ul>
              {ed.activities.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </article>
        ))}
        <h3>{bookUiCopy.certificationsHeading}</h3>
        {certifications.map((c) => (
          <article key={c.title}>
            <h4>{c.title}</h4>
            <p>
              {c.issuer} · {c.date}
            </p>
          </article>
        ))}
      </section>

      <section id="contact">
        <h2>{bookUiCopy.contactHeading}</h2>
        <p>{bookUiCopy.contactSub}</p>
        <a href={`mailto:${personal.email}`}>{personal.email}</a>
        <a href={`tel:${personal.phone.replace(/\s/g, '')}`}>{personal.phone}</a>
        <a href={personal.resume} target="_blank" rel="noreferrer">
          View Resume
        </a>
        <a href={personal.resume} download="Cheran_Rajamanikam_Resume.pdf">
          Download Resume
        </a>
        <footer>
          <p>{siteMeta.brandFullMark}</p>
          <p>{personal.roles}</p>
          <p>{personal.location}</p>
          <p>{siteMeta.copyright}</p>
        </footer>
      </section>
    </div>
  )
}
