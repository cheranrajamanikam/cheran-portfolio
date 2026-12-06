// Procedural 4K vector/canvas artwork & dot-matrix typography helpers for Cheran's spreads.
// Zero template client imagery: every visual is bespoke for Cheran's AI/ML, Mobility, RAG, Quantum & Biosensing work.

const DOT_FONT_5X7: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01111', '10000', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  ' ': ['000', '000', '000', '000', '000', '000', '000'],
}

export function drawDotMatrixText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  dotSize: number,
  gap: number,
  color: string
) {
  ctx.save()
  ctx.fillStyle = color
  const step = dotSize + gap
  let cursorX = x
  const upper = text.toUpperCase()
  for (let i = 0; i < upper.length; i++) {
    const ch = upper[i]
    const glyph = DOT_FONT_5X7[ch] || DOT_FONT_5X7[' ']
    const cols = glyph[0].length
    for (let r = 0; r < glyph.length; r++) {
      for (let c = 0; c < cols; c++) {
        if (glyph[r][c] === '1') {
          ctx.fillRect(cursorX + c * step, y + r * step, dotSize, dotSize)
        }
      }
    }
    cursorX += (cols + 1.4) * step
  }
  ctx.restore()
}

export function drawBrandEmblem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  fg = '#ffffff',
  bg = '#09090b',
  accent = '#7c9cff'
) {
  ctx.save()
  const r = size * 0.25
  ctx.fillStyle = bg
  ctx.beginPath()
  ctx.roundRect(x, y, size, size, r)
  ctx.fill()

  ctx.strokeStyle = accent
  ctx.lineWidth = Math.max(2, size * 0.1)
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(x + size * 0.52, y + size * 0.5, size * 0.24, Math.PI * 0.3, Math.PI * 1.7)
  ctx.stroke()

  ctx.fillStyle = fg
  ctx.beginPath()
  ctx.arc(x + size * 0.62, y + size * 0.5, size * 0.06, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

export function drawHeroAtmosphere(ctx: CanvasRenderingContext2D, W: number, H: number) {
  // Rich sky-to-deep-studio-indigo gradient inspired by the reference hero page while uniquely Cheran
  const grad = ctx.createLinearGradient(0, 0, W * 0.15, H)
  grad.addColorStop(0, '#0a5ec2')
  grad.addColorStop(0.45, '#1978d8')
  grad.addColorStop(0.72, '#2d579a')
  grad.addColorStop(1, '#0c1324')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  // Glowing orbital intelligence waves across lower-middle canvas
  ctx.save()
  const glow = ctx.createRadialGradient(W * 0.64, H * 0.58, W * 0.03, W * 0.64, H * 0.58, W * 0.5)
  glow.addColorStop(0, 'rgba(130, 226, 255, 0.38)')
  glow.addColorStop(0.45, 'rgba(84, 130, 255, 0.16)')
  glow.addColorStop(1, 'rgba(10, 18, 38, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  // Orbital rings
  ctx.strokeStyle = 'rgba(214, 240, 255, 0.24)'
  ctx.lineWidth = W * 0.0014
  for (let i = 0; i < 4; i++) {
    ctx.beginPath()
    ctx.ellipse(
      W * 0.66,
      H * 0.64,
      W * (0.16 + i * 0.085),
      H * (0.09 + i * 0.048),
      -0.28 + i * 0.06,
      0,
      Math.PI * 2
    )
    ctx.stroke()
  }

  // Subtle geometric lattice nodes
  const nodes: [number, number][] = [
    [0.52, 0.55],
    [0.64, 0.44],
    [0.78, 0.52],
    [0.86, 0.66],
    [0.71, 0.74],
    [0.56, 0.71],
    [0.44, 0.64],
  ]
  ctx.strokeStyle = 'rgba(170, 224, 255, 0.25)'
  ctx.lineWidth = W * 0.0011
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      ctx.beginPath()
      ctx.moveTo(nodes[i][0] * W, nodes[i][1] * H)
      ctx.lineTo(nodes[j][0] * W, nodes[j][1] * H)
      ctx.stroke()
    }
  }
  ctx.fillStyle = '#d9f4ff'
  for (const [nx, ny] of nodes) {
    ctx.beginPath()
    ctx.arc(nx * W, ny * H, W * 0.0045, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

export function drawResearchMindArt(ctx: CanvasRenderingContext2D, W: number, H: number) {
  // Warm amber-to-obsidian studio glow with semantic citation graph nodes
  const bg = ctx.createRadialGradient(W * 0.55, H * 0.62, W * 0.05, W * 0.52, H * 0.58, W * 0.65)
  bg.addColorStop(0, '#c2541d')
  bg.addColorStop(0.38, '#5b2214')
  bg.addColorStop(0.75, '#191112')
  bg.addColorStop(1, '#09090b')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // Floating glass document cards + citation links
  ctx.save()
  const cards = [
    { x: 0.41, y: 0.29, w: 0.22, h: 0.19, label: 'PAPER EXCERPT #14' },
    { x: 0.68, y: 0.36, w: 0.22, h: 0.19, label: 'SQLITE VECTOR STORE' },
    { x: 0.52, y: 0.51, w: 0.24, h: 0.14, label: 'LOCAL OLLAMA RAG' },
  ]
  ctx.strokeStyle = 'rgba(255, 196, 140, 0.35)'
  ctx.lineWidth = W * 0.0016
  ctx.beginPath()
  ctx.moveTo(W * 0.52, H * 0.38)
  ctx.lineTo(W * 0.79, H * 0.45)
  ctx.lineTo(W * 0.64, H * 0.58)
  ctx.closePath()
  ctx.stroke()

  for (const c of cards) {
    const cx = c.x * W
    const cy = c.y * H
    const cw = c.w * W
    const ch = c.h * H
    ctx.fillStyle = 'rgba(15, 14, 18, 0.76)'
    ctx.strokeStyle = 'rgba(255, 194, 140, 0.28)'
    ctx.lineWidth = W * 0.0012
    ctx.beginPath()
    ctx.roundRect(cx, cy, cw, ch, W * 0.012)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = '#ff9d5c'
    ctx.font = `600 ${Math.round(W * 0.011)}px "JetBrains Mono", monospace`
    ctx.fillText(c.label, cx + cw * 0.08, cy + ch * 0.26)

    ctx.fillStyle = 'rgba(255,255,255,0.22)'
    for (let l = 0; l < 3; l++) {
      ctx.fillRect(cx + cw * 0.08, cy + ch * (0.42 + l * 0.14), cw * (0.76 - l * 0.16), H * 0.008)
    }
  }
  ctx.restore()
}

export function drawMobilityHudArt(ctx: CanvasRenderingContext2D, W: number, H: number, mode: 'codriver' | 'moto') {
  ctx.save()
  if (mode === 'codriver') {
    // Sleek dark phone/HUD navigation vector silhouette centered above OSTREL-style dot-matrix title
    const cx = W * 0.5
    const cy = H * 0.44
    const pw = W * 0.23
    const ph = H * 0.42
    const grad = ctx.createRadialGradient(cx, cy, W * 0.02, cx, cy, W * 0.35)
    grad.addColorStop(0, 'rgba(92, 168, 255, 0.26)')
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, W, H)

    ctx.fillStyle = '#14171f'
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'
    ctx.lineWidth = W * 0.0022
    ctx.beginPath()
    ctx.roundRect(cx - pw / 2, cy - ph / 2, pw, ph, W * 0.022)
    ctx.fill()
    ctx.stroke()

    // Route spline inside HUD
    ctx.strokeStyle = '#5eead4'
    ctx.lineWidth = W * 0.004
    ctx.beginPath()
    ctx.moveTo(cx - pw * 0.25, cy + ph * 0.3)
    ctx.bezierCurveTo(cx - pw * 0.1, cy + ph * 0.05, cx + pw * 0.24, cy, cx + pw * 0.08, cy - ph * 0.28)
    ctx.stroke()

    ctx.fillStyle = '#ffffff'
    ctx.font = `700 ${Math.round(W * 0.036)}px "Space Grotesk", sans-serif`
    ctx.textAlign = 'center'
    ctx.fillText('AI NAV', cx, cy - ph * 0.16)
    ctx.textAlign = 'left'
  } else {
    // Warm glowing amber radial spotlight behind MotoCompanion telemetry unit (matches frame_012 right!)
    const cx = W * 0.52
    const cy = H * 0.44
    const grad = ctx.createRadialGradient(cx, cy, W * 0.02, cx, cy, W * 0.46)
    grad.addColorStop(0, '#ff8d2b')
    grad.addColorStop(0.32, '#c8500b')
    grad.addColorStop(0.7, '#2c1206')
    grad.addColorStop(1, '#090707')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, W, H)

    // Tilted hardware beacon / companion module
    ctx.translate(cx, cy)
    ctx.rotate(-0.38)
    const dw = W * 0.34
    const dh = H * 0.26
    ctx.fillStyle = '#f8f5ef'
    ctx.shadowColor = 'rgba(0,0,0,0.45)'
    ctx.shadowBlur = W * 0.02
    ctx.beginPath()
    ctx.roundRect(-dw / 2, -dh / 2, dw, dh, W * 0.04)
    ctx.fill()
    ctx.shadowBlur = 0

    // Amber screen inside device
    ctx.fillStyle = '#ff9838'
    ctx.beginPath()
    ctx.roundRect(-dw * 0.36, -dh * 0.32, dw * 0.45, dh * 0.64, W * 0.015)
    ctx.fill()

    // Circular orange SOS / Telemetry dial
    ctx.fillStyle = '#ff5a14'
    ctx.beginPath()
    ctx.arc(dw * 0.26, 0, dh * 0.26, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#18181b'
    ctx.font = `700 ${Math.round(W * 0.016)}px "JetBrains Mono", monospace`
    ctx.fillText('SOS OK', -dw * 0.3, -dh * 0.04)
    ctx.font = `500 ${Math.round(W * 0.011)}px "JetBrains Mono", monospace`
    ctx.fillText('CRASH GUARD', -dw * 0.3, dh * 0.16)
  }
  ctx.restore()
}

export function drawQuantumArt(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const grad = ctx.createRadialGradient(W * 0.64, H * 0.42, W * 0.02, W * 0.64, H * 0.42, W * 0.55)
  grad.addColorStop(0, '#2a469e')
  grad.addColorStop(0.48, '#101b3f')
  grad.addColorStop(1, '#070a14')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  ctx.save()
  const cx = W * 0.68
  const cy = H * 0.42
  const r = W * 0.16
  ctx.strokeStyle = 'rgba(134, 185, 255, 0.45)'
  ctx.lineWidth = W * 0.0018
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.stroke()

  ctx.beginPath()
  ctx.ellipse(cx, cy, r, r * 0.32, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(cx, cy, r * 0.32, r, 0.25, 0, Math.PI * 2)
  ctx.stroke()

  // State vector arrow
  ctx.strokeStyle = '#5eead4'
  ctx.lineWidth = W * 0.0032
  ctx.beginPath()
  ctx.moveTo(cx, cy)
  ctx.lineTo(cx + r * 0.68, cy - r * 0.58)
  ctx.stroke()
  ctx.fillStyle = '#5eead4'
  ctx.beginPath()
  ctx.arc(cx + r * 0.68, cy - r * 0.58, W * 0.007, 0, Math.PI * 2)
  ctx.fill()

  // Quantum circuit horizontal wires
  ctx.strokeStyle = 'rgba(200, 222, 255, 0.32)'
  ctx.lineWidth = W * 0.0015
  for (let q = 0; q < 3; q++) {
    const wy = H * (0.28 + q * 0.055)
    ctx.beginPath()
    ctx.moveTo(W * 0.08, wy)
    ctx.lineTo(W * 0.42, wy)
    ctx.stroke()
    ctx.fillStyle = '#18244a'
    ctx.fillRect(W * (0.14 + q * 0.07), wy - H * 0.018, W * 0.036, H * 0.036)
    ctx.strokeRect(W * (0.14 + q * 0.07), wy - H * 0.018, W * 0.036, H * 0.036)
  }
  ctx.restore()
}

export function drawBiosensorArt(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const grad = ctx.createRadialGradient(W * 0.52, H * 0.48, W * 0.02, W * 0.52, H * 0.48, W * 0.55)
  grad.addColorStop(0, '#0e4f66')
  grad.addColorStop(0.55, '#072230')
  grad.addColorStop(1, '#050b12')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  ctx.save()
  const cx = W * 0.56
  const cy = H * 0.35
  // Dual-mode plasmonic micro-ring resonator schematic
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = i === 1 ? 'rgba(94, 234, 212, 0.72)' : 'rgba(125, 211, 252, 0.35)'
    ctx.lineWidth = W * (i === 1 ? 0.005 : 0.002)
    ctx.beginPath()
    ctx.arc(cx, cy, W * (0.08 + i * 0.032), 0, Math.PI * 2)
    ctx.stroke()
  }
  // Waveguide bus lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)'
  ctx.lineWidth = W * 0.004
  ctx.beginPath()
  ctx.moveTo(W * 0.1, cy - W * 0.125)
  ctx.lineTo(W * 0.92, cy - W * 0.125)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(W * 0.1, cy + W * 0.125)
  ctx.lineTo(W * 0.92, cy + W * 0.125)
  ctx.stroke()
  ctx.restore()
}
