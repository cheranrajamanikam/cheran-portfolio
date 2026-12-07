import { computeDuration, PROFILE } from '../data/profile';

export function NoWebGLFallback() {
  return (
    <main className="min-h-screen w-full overflow-y-auto bg-[#08080a] text-zinc-100 px-6 py-12 max-w-4xl mx-auto space-y-10">
      <header className="flex items-center gap-5">
        <img
          src={PROFILE.identity.heroPortrait.src}
          alt={PROFILE.identity.heroPortrait.alt}
          className="h-24 w-24 rounded-2xl object-cover border border-white/15 img-crisp"
        />
        <div>
          <h1 className="text-3xl font-semibold">{PROFILE.identity.fullName}</h1>
          <p className="font-mono text-sm text-zinc-400">{PROFILE.identity.roleLine}</p>
          <p className="text-sm text-zinc-300 mt-2">{PROFILE.identity.bio}</p>
        </div>
      </header>

      <section className="space-y-3">
        <h2 className="font-mono text-sm text-[#3b82ff]">~/experience</h2>
        {PROFILE.experience.map((e) => (
          <div key={e.id} className="glass-panel rounded-xl p-4">
            <div className="font-medium">
              {e.company} — {e.role} ({e.displayRange} · {computeDuration(e.startDate, e.endDate)})
            </div>
            <p className="text-sm text-zinc-400 mt-1">{e.summary}</p>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="font-mono text-sm text-[#3b82ff]">~/projects</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {PROFILE.projects.map((p) => (
            <div key={p.slug} className="glass-panel rounded-xl p-4 space-y-2">
              <div className="font-medium">{p.title} · {p.tag}</div>
              <p className="text-xs text-zinc-400">{p.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-mono text-sm text-emerald-400">{PROFILE.freelance.pageTitle}</h2>
        <div className="glass-panel rounded-xl p-4 space-y-2 text-sm text-zinc-300">
          <p>{PROFILE.freelance.greeting} {PROFILE.freelance.intro}</p>
          <ul className="list-disc pl-5 text-xs text-zinc-400 space-y-1">
            {PROFILE.freelance.services.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
