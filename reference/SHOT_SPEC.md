# Shot-by-Shot Reference Specification

Source video: `Screen_Recording_2026-12-05_220537.mp4` (12.0s, 30 fps, extracted at 3 fps to `reference/frame_001.png` – `reference/frame_036.png`).

---

## Global Scene, Camera & Fixed Overlay (All Shots)

- **Desk Surface**: Dark charcoal/espresso wood grain running horizontally left-to-right. Satin-matte response with subtle directional wood grain specular sheen directly under the overhead-front spotlight.
- **Lighting & Atmosphere**: Single dominant overhead-front soft spotlight pool centered around the book; heavy radial vignette darkening all four corners and top edge to near-black (`#050506`). Warm-neutral studio highlight with subtle cool fill on the paper edges.
- **Props Layout**:
  - **Top-left**: Cylindrical dark ceramic/concrete planter pot containing a green-grey rosette succulent. Partially exits left frame when camera dollies in on the open book.
  - **Bottom-left**: Matte black wooden pencil with metallic silver ferrule/tip and sharpened graphite point, angled ~45° pointing toward the bottom-left corner of the book.
  - **Top-right**: Ceramic latte cup on a cream/white saucer containing espresso crema with white heart latte art, a thin metallic spoon resting diagonally across the lower-left saucer rim, and subtle rising steam wisps.
  - **Bottom-right**: L-shaped brushed metal corner ruler + minimalist stacked dark/light studio cards (peeks along the right margin when open).
- **Fixed Top Overlay Bar**:
  - **Top-left**: Geometric emblem mark + lowercase wordmark (`cheran` / `cheran.` adapted from portfolio identity, replacing template `quillon`).
  - **Top-right**: Solid white rounded-rectangle pill button `Get in Touch` with dark ink text. Never distorts with the 3D scene.

---

## Shot Sequence Breakdown

### Shot 1 — Closed Book Hero (`frame_015` – `frame_017`)
- **Camera**: Top-down-angled (~62–66° elevation) wide framing showing the entire desk, all 4 prop zones, and the closed book centered slightly below midline.
- **Book State**: Closed landscape hardcover book rotated slightly counterclockwise (~ -4° around Y).
  - Cover: Near-black matte textured hardcover with centered small logo mark + wordmark in crisp white.
  - Page-block edge: Visible thick stack of pages along the front/right overhang with a distinctive thin **blue/cyan edge tint** and fine paper-page normal lines.
- **Hero Copy Overlay (Left-aligned above the book)**:
  - Headline: `"Interactive Portfolio / that you can explore"` (2 lines, clean neo-grotesk display type, crisp white).
  - Subline: Muted smaller text beneath (`"Click on pages to view work, hover to see how they act in motion."` — adapted to Cheran's portfolio).
- **Interaction**: Hovering book cover shows `"Open"` cursor; clicking or pressing `Enter` triggers Shot 2.

### Shot 2 — Cover Opening & Camera Dolly (`frame_018` – `frame_020`)
- **Animation (~1.2s, custom ease)**:
  - Closed copy fades out cleanly.
  - Book straightens from its slight closed angle to `0°` and shifts slightly right/center as the front cover swings open 180° around the left spine axis.
  - Camera dollies inward and adjusts pitch slightly steeper (~66° -> ~69°) so the open two-page spread fills ~80% of horizontal frame width, framed tightly by the pencil tip (left), succulent rim (top-left), saucer/spoon (right), and ruler/cards (bottom-right).
  - Soft dynamic shadow sweeps across the desk as the heavy cover opens.

### Shot 3 — Open State: Contents + Pixel-Mosaic Loading Reveal (`frame_021` – `frame_024`, `frame_001`)
- **Left Page (Contents)**:
  - Crisp warm off-white matte paper (`#f6f4ef`).
  - Top-left: small logo mark + wordmark; top-right: subtle metadata label.
  - Large `"Contents"` title on the left.
  - Two-column index table with dot-leaders/dividers and tiny page numbers (`01`..`10`), generated from Cheran's sections & projects. Each row is clickable to jump directly to its spread.
- **Right Page (Hero Loading -> Revealed Hero)**:
  - Begins with a luminous blue gradient sky backdrop and large `"00%"` counter at bottom-right (`frame_021`).
  - Transitions through a **pixel-mosaic dissolve shader** (large square blocks progressively refining into razor-sharp pixels) while the percentage counter ticks up smoothly (`00%` -> `60%` -> `86%` -> `100%`) driven by real asset progress (`frame_001`, `frame_022`, `frame_023`).
  - Resolves into Cheran's full-bleed Hero Spread (`frame_019`, `frame_020`): large mixed italic-serif + neo-grotesk headline, editorial intro, and high-contrast yellow/accent CTA pill (`Explore selected work`).

### Shot 4 — Single & Cascading Page Flips (`frame_002`, `frame_003`, `frame_025` – `frame_028`)
- **Single Flip (0.65–0.85s)**:
  - Active page lifts at its outer edge, bends smoothly along a cylindrical/parabolic spine curve (`64x64` mesh subdivisions), revealing the underside/back page and next spread underneath.
  - Dynamic shadow projected onto the underlying spread and onto the wood desk below.
  - Subtle specular sheen sweeps across the curved paper surface during the apex of the arc, paired with subtle chromatic aberration post-FX during high angular velocity.
- **Cascading Multi-Page Flip (`frame_003`, `frame_027`)**:
  - Jumping from Contents or distant sections triggers a staggered rapid-fire cascade of 2–4 intervening pages turning in sequence (~120–160ms stagger), creating layered airborne pages and overlapping desk shadows.
  - Camera performs subtle breathing/re-centering after each flip lands.

### Shot 5 — Alternating Project & Section Spreads (`frame_004` – `frame_014`, `frame_028` – `frame_036`)
- Spreads alternate between dark moody editorial themes, warm amber/orange glow spreads, crisp light paper pages, and expressive typography:
  - **Showcase Spreads (`frame_004`, `frame_005`)**: Full-bleed dark/warm left showcase page with bold display title + white CTA pill; deep atmospheric blue/dark right page with small top nav row, italic-serif + sans headline at bottom-left, description + blue CTA pill at bottom-right.
  - **Editorial + Orange Mosaic Hover FX (`frame_006` – `frame_010`)**:
    - Left dark spread features large crisp editorial statement text (`frame_008`).
    - Hovering key words/phrases triggers an **animated orange pixel-block mosaic glitch shader** directly over that text region (pulsing bright orange/amber squares).
  - **Expressive Dot-Matrix + Warm Radial Glow Spread (`frame_011` – `frame_014`)**:
    - Left dark spread features **dot-matrix / pixel-block display typography** (inspired by `OSTREL` in `frame_012`), central preview visual, metadata, and accent pill.
    - Right spread features a warm radial amber-orange glow behind a focal visual/artifact, clean top nav row, large bold sans title at bottom, and white CTA pill.

### Shot 6 — Click-to-Zoom Inspection & Back Control
- Clicking the active spread (away from direct link targets) or clicking `"View"` smoothly flies the camera to an orthogonal, distortion-free 1440p reading view filling the viewport cleanly.
- Displays a clear `"Back"` pill control (and supports `Esc`) to return to the angled desk view.
- Inside zoom, all links, project details, interactive demos/tabs, and text hover FX work seamlessly.

### Shot 7 — Custom Cursor States
- Small crisp central dot + lerping outer ring (`mix-blend-difference` / high-contrast contrast-aware styling).
- Expands with contextual pill/label on interactive targets: `"Open"`, `"Flip"`, `"View"`, `"Back"`, `"Read"`, `"Jump"`.
- Transforms into a distinct **orange pixel-mosaic grid cursor state** when hovering text-hover / mosaic-glitch regions.
