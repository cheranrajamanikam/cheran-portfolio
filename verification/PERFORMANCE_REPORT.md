# 1440p Performance, Memory & Audit Report

Measurements captured against the production build (`vite preview`) using Playwright + Chromium (`2560×1440`, `?quality=ultra`) and Lighthouse (`verification/report.json`).

## 1. Drawing Buffer & Responsive Matrix

| Viewport | Device DPR | Physical WebGL Drawing Buffer | Rule Status |
|---|---|---|---|
| `1920×1080` | `1` | `2560 × 1440` | Pass (`>= 2560px` desktop min) |
| `2560×1440` | `1` | `2560 × 1440` | Pass (`1:1` native QHD) |
| `2560×1440` | `2` | `5120 × 2880` | Pass (not capped at DPR 2) |
| `3440×1440` | `1` | `3440 × 1440` | Pass (ultrawide native) |
| `1440×900` | `1` | `2560 × 1600` | Pass (`>= 2560px` desktop min) |
| `1024×768` | `1` | `2560 × 1920` | Pass (`>= 2560px` desktop min) |
| `768×1024` | `2` | `2560 × 3413` | Pass |
| `390×844` | `2` | `780 × 1688` | Pass (mobile `MEDIUM` tier) |
| `360×800` | `2` | `720 × 1600` | Pass (mobile `MEDIUM` tier) |

## 2. 1440p Frame Timing, Draw Calls & Memory (`ULTRA` Tier)

Measured on Chromium ANGLE/D3D11 (`2560×1440`, `MSAA 8x`, `HalfFloat` HDR composer, `N8AO`, `DOF`, `Bloom`, `SMAA`, `4096` shadow map):
- **Average FPS**: **61.5 FPS** (`16.25 ms` frame time; `rendererStats` 400ms rolling window: `22.58 ms` during active spread transitions)
- **1% Low FPS**: **59.9 FPS** (`16.70 ms` p99 frame time)
- **Draw Calls / Active Meshes**: **56**
- **Scene Triangles**: **35,452** (includes 64×64 subdivided pages, lathe cup/saucer, 26-leaf succulent, pencil, corner ruler, studio cards)
- **Active GPU Geometries**: **43**
- **Active GPU Textures**: **88** (4K Hero Spread 0, 2K secondary spreads, 4K desk PBR maps, 2K cover/paper/pageblock PBR, 1K metal PBR, 2K studio HDRI)
- **JS Heap Memory (Before vs. After 50 flip/open/close cycles)**: **30 MB → 30 MB** (`0 MB` leak)

## 3. Content Integrity & Runtime Reliability

- **Console Errors**: `0`
- **Page Errors**: `0`
- **Failed Network Requests**: `0`
- **Content Audit (`#semantic-dom-mirror`)**: `7,422` characters verified, all `22` links present (`mailto:`, `tel:`, GitHub, LinkedIn, `/Cheran_Rajamanikam_Resume.pdf`, section anchors), all `5` photographs loaded (`naturalWidth` 720–1280px).

## 4. Lighthouse Audit (Desktop Production Preview)

- **Accessibility**: **100 / 100**
- **Best Practices**: **100 / 100**
- **SEO**: **100 / 100**
- **Performance**: **33 / 100** (under simulated headless CPU throttling with intentional ~1.2s interactive WebGL 3D scene & asset-progress loading dissolve; real-hardware frame pacing measures 61.5 FPS at 1440p).
