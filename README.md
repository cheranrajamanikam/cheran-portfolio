# Cheran Rajamanikam — 3D Interactive Book Portfolio

A flagship WebGL2 / React Three Fiber 3D desk & interactive hardcover book experience for **Cheran Rajamanikam** (AI/ML Engineer · Full-Stack Developer · Researcher).

- **Live / Demo Capture**: [verification/demo_1440p.mp4](verification/demo_1440p.mp4) (2560×1440 capture of loading mosaic, closed hero, cover opening, cascading page curls, hover mosaic FX, zoom, and close)
- **Shot Spec & Side-by-Side Comparison**: [reference/SHOT_SPEC.md](reference/SHOT_SPEC.md) · [verification/COMPARISON.md](verification/COMPARISON.md)
- **1440p Performance Report**: [verification/PERFORMANCE_REPORT.md](verification/PERFORMANCE_REPORT.md)

---

## Run & Build Locally

Requirements: Node.js `>= 20.0.0` (`package.json` `"engines"`).

```bash
npm install
npm run dev
```

Production typecheck + Vite build:

```bash
npm run build
npm run preview
```

---

## Architecture & Data-Driven Spreads

Every word, link, stat, image, project, publication, experience entry, skill, certification, and education record lives in a single typed source of truth: **`src/data/portfolio.ts`**.

Both the **3D book spreads** (`src/three/spreadGenerator.ts`), the **Get in Touch drawer** (`src/components/ContactDrawer.tsx`), the **accessible 2D fallback** (`src/components/FallbackPortfolio.tsx`), and the **visually hidden semantic DOM mirror** (`src/components/SemanticMirror.tsx`) read directly from `src/data/portfolio.ts`.

### How to Add or Edit a Project Spread

1. Add your project object to the `projects` array in `src/data/portfolio.ts` (following the `Project` interface).
2. Add a spread descriptor to `bookSpreads` in `src/data/portfolio.ts` (sets its index, `pageNumbers`, `tocLabel`, `tocPage`, and visual `theme`).
3. Add the corresponding spread branch (`else if (spreadIndex === N)`) in `buildSpreadBundle` inside `src/three/spreadGenerator.ts`, registering any clickable buttons/links or mosaic-hover zones via `canvasRectToUv(...)`.
4. (Optional) Add bespoke vector/procedural artwork in `src/three/spreadArtwork.ts`.

---

## Quality Tiers & 1440p Rendering

Quality is auto-selected on startup (`src/utils/quality.ts`) and can be overridden via URL query parameter (`?quality=ultra`, `?quality=high`, or `?quality=medium`):

| Tier | Default Target | Spread Resolution | Shadows | Postprocessing (`HalfFloat` HDR) | MSAA |
|---|---|---|---|---|---|
| **`ultra`** | Capable Desktop GPUs | `4096px` Hero / `2048px` secondary | `4096×4096` | `N8AO`, `DOF`, `Bloom`, `ChromaticAberration` (on flips), `Vignette`, `Noise`, `SMAA`, `ACES_FILMIC` | `8x` |
| **`high`** | Mid-tier GPUs / fallback | `2048px` | `2048×2048` | `N8AO`, `Bloom`, `ChromaticAberration`, `Vignette`, `Noise`, `SMAA`, `ACES_FILMIC` | `4x` |
| **`medium`** | Mobile / low-VRAM GPUs | `2048px` | `1024×1024` | `Bloom`, `Vignette`, `ACES_FILMIC` | `0x` |

- **Drawing Buffer Rule**: Desktop viewports enforce `dpr = max(devicePixelRatio, 2560 / innerWidth)` clamped to GPU limits (never capped at `2`), guaranteeing at least `2560×1440` physical pixels on desktop.
- **Adaptive Safety Net**: Automatically steps down `DOF` → `N8AO` → MSAA/shadow resolution only if sustained frame times exceed `20ms` for `3.2s+` (disabled when an explicit `?quality=` override is active).

---

## Controls

- **Mouse / Pointer**: Click closed cover to open; click Contents entries, links, or buttons; hover editorial phrases/gallery images for the orange pixel-mosaic shader; click spread interior to zoom; drag/swipe horizontally to flip spreads.
- **Keyboard**: `Enter` opens book; `ArrowRight` / `ArrowLeft` flip spreads; `Esc` exits zoom or closes book; `Tab` navigates all overlay controls and semantic links.
- **Reduced Motion / Fallback**: `prefers-reduced-motion: reduce` switches to instant calm transitions and disables cursor ring/steam sway; WebGL2-unsupported or context-loss environments automatically render `FallbackPortfolio`.
