import * as THREE from 'three'
import {
  bookSpreads,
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
import type { PageHotspot } from '../store/bookStore'
import {
  drawBiosensorArt,
  drawBrandEmblem,
  drawDotMatrixText,
  drawHeroAtmosphere,
  drawMobilityHudArt,
  drawQuantumArt,
  drawResearchMindArt,
} from './spreadArtwork'

export interface SpreadAssets {
  leftTex: THREE.CanvasTexture
  rightTex: THREE.CanvasTexture
  leftHotspots: PageHotspot[]
  rightHotspots: PageHotspot[]
}

const ASPECT = 1.449 // 2.08 / 1.435

function canvasRectToUv(x: number, y: number, w: number, h: number, W: number, H: number): [number, number, number, number] {
  return [x / W, 1 - (y + h) / H, (x + w) / W, 1 - y / H]
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width <= maxWidth) {
      line = test
    } else {
      if (line) lines.push(line)
      line = w
    }
  }
  if (line) lines.push(line)
  return lines
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 99
): { endY: number; linesDrawn: number } {
  const lines = wrapLines(ctx, text, maxWidth).slice(0, maxLines)
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], x, y + i * lineHeight)
  }
  return { endY: y + lines.length * lineHeight, linesDrawn: lines.length }
}

function drawPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  W: number,
  bg: string,
  fg: string,
  border?: string
): { w: number; h: number } {
  ctx.save()
  const fontSize = Math.round(W * 0.0145)
  ctx.font = `600 ${fontSize}px "Inter", sans-serif`
  const tw = ctx.measureText(label).width
  const px = W * 0.018
  const h = W * 0.036
  const w = tw + px * 2
  ctx.fillStyle = bg
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, h / 2)
  ctx.fill()
  if (border) {
    ctx.strokeStyle = border
    ctx.lineWidth = Math.max(1.5, W * 0.001)
    ctx.stroke()
  }
  ctx.fillStyle = fg
  ctx.textBaseline = 'middle'
  ctx.fillText(label, x + px, y + h / 2)
  ctx.restore()
  return { w, h }
}

function drawSmallTags(
  ctx: CanvasRenderingContext2D,
  items: string[],
  startX: number,
  startY: number,
  maxWidth: number,
  W: number,
  bg: string,
  fg: string,
  border: string
): number {
  ctx.save()
  const fs = Math.round(W * 0.012)
  ctx.font = `500 ${fs}px "JetBrains Mono", monospace`
  const padX = W * 0.011
  const h = W * 0.028
  const gap = W * 0.007
  let x = startX
  let y = startY
  for (const item of items) {
    const tw = ctx.measureText(item).width
    const bw = tw + padX * 2
    if (x + bw > startX + maxWidth) {
      x = startX
      y += h + gap
    }
    ctx.fillStyle = bg
    ctx.strokeStyle = border
    ctx.lineWidth = Math.max(1, W * 0.0008)
    ctx.beginPath()
    ctx.roundRect(x, y, bw, h, h * 0.25)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = fg
    ctx.textBaseline = 'middle'
    ctx.fillText(item, x + padX, y + h / 2)
    x += bw + gap
  }
  ctx.restore()
  return y + h
}

function drawPageChrome(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  pageNum: string,
  sectionLabel: string,
  dark: boolean
) {
  ctx.save()
  const fg = dark ? 'rgba(255,255,255,0.62)' : 'rgba(23,23,27,0.58)'
  const fs = Math.round(W * 0.0115)
  ctx.font = `500 ${fs}px "JetBrains Mono", monospace`
  ctx.fillStyle = fg
  ctx.fillText(sectionLabel.toUpperCase(), W * 0.055, H * 0.062)
  ctx.textAlign = 'right'
  ctx.fillText(pageNum, W * 0.945, H * 0.062)
  ctx.textAlign = 'left'
  ctx.restore()
}

function drawRoundedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  fallbackLabel = ''
) {
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, radius)
  ctx.clip()
  if (img && img.complete && img.naturalWidth > 0) {
    const imgRatio = img.naturalWidth / img.naturalHeight
    const boxRatio = w / h
    let dw = w
    let dh = h
    let dx = x
    let dy = y
    if (imgRatio > boxRatio) {
      dw = h * imgRatio
      dx = x - (dw - w) / 2
    } else {
      dh = w / imgRatio
      dy = y - (dh - h) / 2
    }
    ctx.drawImage(img, dx, dy, dw, dh)
  } else {
    ctx.fillStyle = '#18181b'
    ctx.fillRect(x, y, w, h)
    ctx.fillStyle = 'rgba(255,255,255,0.5)'
    ctx.font = `500 ${Math.round(w * 0.06)}px "Inter", sans-serif`
    ctx.fillText(fallbackLabel, x + w * 0.08, y + h * 0.5)
  }
  ctx.restore()
}

export async function loadPortfolioImages(): Promise<Record<string, HTMLImageElement>> {
  const urls = [
    personal.profilePhoto,
    personal.aboutPhoto,
    ...galleryPhotos.map((g) => g.src),
  ]
  const entries = await Promise.all(
    urls.map(
      (url) =>
        new Promise<[string, HTMLImageElement | undefined]>((resolve) => {
          const img = new Image()
          img.crossOrigin = 'anonymous'
          img.onload = () => resolve([url, img])
          img.onerror = () => resolve([url, undefined])
          img.src = url
        })
    )
  )
  const map: Record<string, HTMLImageElement> = {}
  for (const [k, v] of entries) {
    if (v) map[k] = v
  }
  return map
}

function makeCanvasTexture(canvas: HTMLCanvasElement, maxAniso: number): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = Math.min(16, maxAniso || 8)
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}

export function createCoverTexture(longSide: number, maxAniso: number): THREE.CanvasTexture {
  const W = longSide
  const H = Math.round(W / ASPECT)
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  // Matte deep obsidian hardcover with subtle vignette
  const grad = ctx.createRadialGradient(W * 0.5, H * 0.45, W * 0.05, W * 0.5, H * 0.5, W * 0.72)
  grad.addColorStop(0, '#19191c')
  grad.addColorStop(0.65, '#111113')
  grad.addColorStop(1, '#09090b')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  // Subtle spine hinge crease line on left
  ctx.fillStyle = 'rgba(0,0,0,0.45)'
  ctx.fillRect(W * 0.042, 0, W * 0.004, H)
  ctx.fillStyle = 'rgba(255,255,255,0.05)'
  ctx.fillRect(W * 0.046, 0, W * 0.002, H)

  // Centered emblem + wordmark matching reference cover
  const emblemSize = W * 0.036
  const fs = Math.round(W * 0.034)
  ctx.font = `600 ${fs}px "Space Grotesk", "Inter", sans-serif`
  const wordW = ctx.measureText(siteMeta.brandWordmark).width
  const totalW = emblemSize + W * 0.014 + wordW
  const startX = (W - totalW) / 2
  const cy = H * 0.49
  drawBrandEmblem(ctx, startX, cy - emblemSize / 2, emblemSize, '#ffffff', '#222227', '#ffffff')

  ctx.fillStyle = '#f4f4f5'
  ctx.textBaseline = 'middle'
  ctx.fillText(siteMeta.brandWordmark, startX + emblemSize + W * 0.014, cy)

  // Subtle debossed bottom subtitle
  ctx.fillStyle = 'rgba(255,255,255,0.28)'
  ctx.font = `500 ${Math.round(W * 0.0105)}px "JetBrains Mono", monospace`
  ctx.textAlign = 'center'
  ctx.fillText(personal.roles.toUpperCase(), W * 0.5, H * 0.89)
  ctx.textAlign = 'left'

  return makeCanvasTexture(canvas, maxAniso)
}

export function createInsideCoverTexture(longSide: number, maxAniso: number): THREE.CanvasTexture {
  const W = longSide
  const H = Math.round(W / ASPECT)
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#141416'
  ctx.fillRect(0, 0, W, H)
  // Subtle endpaper texture
  ctx.fillStyle = 'rgba(255,255,255,0.03)'
  ctx.fillRect(W * 0.04, H * 0.05, W * 0.92, H * 0.9)
  return makeCanvasTexture(canvas, maxAniso)
}

export function buildSpreadBundle(
  spreadIndex: number,
  longSide: number,
  maxAniso: number,
  images: Record<string, HTMLImageElement>,
  activeSkillCategory: string
): SpreadAssets {
  const W = longSide
  const H = Math.round(W / ASPECT)

  const leftCanvas = document.createElement('canvas')
  leftCanvas.width = W
  leftCanvas.height = H
  const lCtx = leftCanvas.getContext('2d')!

  const rightCanvas = document.createElement('canvas')
  rightCanvas.width = W
  rightCanvas.height = H
  const rCtx = rightCanvas.getContext('2d')!

  const leftHotspots: PageHotspot[] = []
  const rightHotspots: PageHotspot[] = []

  const spread = bookSpreads[spreadIndex] || bookSpreads[0]

  if (spreadIndex === 0) {
    // ===== SPREAD 0: LEFT = CONTENTS (off-white), RIGHT = HERO =====
    lCtx.fillStyle = '#f6f3ec'
    lCtx.fillRect(0, 0, W, H)

    // Top-left logo + top-right metadata
    drawBrandEmblem(lCtx, W * 0.06, H * 0.075, W * 0.022, '#ffffff', '#141417', '#ff6a1a')
    lCtx.fillStyle = '#141417'
    lCtx.font = `600 ${Math.round(W * 0.019)}px "Space Grotesk", sans-serif`
    lCtx.fillText(siteMeta.brandWordmark, W * 0.09, H * 0.098)

    lCtx.fillStyle = 'rgba(20,20,23,0.48)'
    lCtx.font = `500 ${Math.round(W * 0.011)}px "JetBrains Mono", monospace`
    lCtx.textAlign = 'right'
    lCtx.fillText(bookUiCopy.heroSubEyebrow, W * 0.935, H * 0.095)
    lCtx.textAlign = 'left'

    // Large Contents Title
    lCtx.fillStyle = '#141417'
    lCtx.font = `600 ${Math.round(W * 0.064)}px "Space Grotesk", sans-serif`
    lCtx.fillText(bookUiCopy.contentsTitle, W * 0.06, H * 0.27)

    lCtx.fillStyle = 'rgba(20,20,23,0.58)'
    lCtx.font = `400 ${Math.round(W * 0.0145)}px "Inter", sans-serif`
    lCtx.fillText(bookUiCopy.contentsSubtitle, W * 0.062, H * 0.325)

    // Two-column clickable Contents Index
    const col1X = W * 0.36
    const col2X = W * 0.655
    const colW = W * 0.255
    const rowStartY = H * 0.21
    const rowStep = H * 0.115

    bookSpreads.forEach((sp, idx) => {
      const col = idx < 5 ? 0 : 1
      const row = idx < 5 ? idx : idx - 5
      const rx = col === 0 ? col1X : col2X
      const ry = rowStartY + row * rowStep

      lCtx.fillStyle = 'rgba(20,20,23,0.42)'
      lCtx.font = `500 ${Math.round(W * 0.011)}px "JetBrains Mono", monospace`
      lCtx.fillText(sp.tocPage, rx, ry)

      lCtx.fillStyle = '#141417'
      lCtx.font = `600 ${Math.round(W * 0.017)}px "Inter", sans-serif`
      lCtx.fillText(sp.tocLabel, rx + W * 0.032, ry)

      lCtx.fillStyle = 'rgba(20,20,23,0.5)'
      lCtx.font = `400 ${Math.round(W * 0.0115)}px "Inter", sans-serif`
      lCtx.fillText(sp.title, rx + W * 0.032, ry + H * 0.034)

      lCtx.strokeStyle = 'rgba(20,20,23,0.12)'
      lCtx.lineWidth = Math.max(1, W * 0.0008)
      lCtx.beginPath()
      lCtx.moveTo(rx, ry + H * 0.062)
      lCtx.lineTo(rx + colW, ry + H * 0.062)
      lCtx.stroke()

      leftHotspots.push({
        id: `toc-${sp.id}`,
        pageSide: 'left',
        uvRect: canvasRectToUv(rx - W * 0.008, ry - H * 0.035, colW + W * 0.016, H * 0.095, W, H),
        label: `Open ${sp.tocLabel}`,
        cursorKind: 'flip',
        action: { type: 'jump', spread: idx },
      })
    })

    // Bottom stats band on Contents page
    const statY = H * 0.83
    stats.forEach((st, idx) => {
      const sx = W * (0.06 + idx * 0.225)
      lCtx.fillStyle = '#141417'
      lCtx.font = `600 ${Math.round(W * 0.03)}px "Space Grotesk", sans-serif`
      lCtx.fillText(st.value, sx, statY)
      lCtx.fillStyle = 'rgba(20,20,23,0.58)'
      lCtx.font = `500 ${Math.round(W * 0.0115)}px "Inter", sans-serif`
      lCtx.fillText(st.label, sx, statY + H * 0.045)
    })

    // RIGHT PAGE: HERO SPREAD
    drawHeroAtmosphere(rCtx, W, H)
    drawPageChrome(rCtx, W, H, spread.pageNumbers[1], bookUiCopy.heroSubEyebrow, true)

    // Availability Pill top-left
    drawPill(rCtx, W * 0.055, H * 0.11, personal.status, W, 'rgba(7,16,31,0.68)', '#d6e1f4', 'rgba(94,234,212,0.45)')

    // Mixed Editorial Serif + Neo-Grotesk Headline
    rCtx.fillStyle = '#ffffff'
    rCtx.font = `italic 400 ${Math.round(W * 0.072)}px "Instrument Serif", Georgia, serif`
    rCtx.fillText(bookUiCopy.heroHeadlineLine1, W * 0.055, H * 0.295)
    rCtx.font = `700 ${Math.round(W * 0.072)}px "Space Grotesk", sans-serif`
    rCtx.fillText(bookUiCopy.heroHeadlineLine2, W * 0.055, H * 0.395)

    // Intro block
    rCtx.fillStyle = 'rgba(244,244,245,0.92)'
    rCtx.font = `600 ${Math.round(W * 0.02)}px "Inter", sans-serif`
    rCtx.fillText(`I'm ${personal.name}.`, W * 0.055, H * 0.475)

    rCtx.fillStyle = 'rgba(224,234,250,0.82)'
    rCtx.font = `400 ${Math.round(W * 0.014)}px "Inter", sans-serif`
    rCtx.fillText(personal.roles, W * 0.055, H * 0.515)

    rCtx.fillStyle = 'rgba(226,232,240,0.86)'
    rCtx.font = `400 ${Math.round(W * 0.0145)}px "Inter", sans-serif`
    drawWrappedText(rCtx, personal.intro, W * 0.055, H * 0.575, W * 0.48, H * 0.036, 4)

    // Tagline mosaic hover zone
    const tagRect = { x: W * 0.055, y: H * 0.725, w: W * 0.46, h: H * 0.065 }
    rCtx.fillStyle = '#d8f3ff'
    rCtx.font = `500 ${Math.round(W * 0.0135)}px "JetBrains Mono", monospace`
    drawWrappedText(rCtx, personal.tagline, tagRect.x, tagRect.y + H * 0.022, tagRect.w, H * 0.03, 2)
    rightHotspots.push({
      id: 'hero-tagline-mosaic',
      pageSide: 'right',
      uvRect: canvasRectToUv(tagRect.x, tagRect.y, tagRect.w, tagRect.h, W, H),
      label: 'Read',
      isMosaic: true,
      cursorKind: 'mosaic',
      action: { type: 'mosaicOnly' },
    })

    // Primary & Secondary CTA Pills
    const cta1 = drawPill(rCtx, W * 0.055, H * 0.835, `${bookUiCopy.heroPrimaryCta} ↗`, W, '#e2f158', '#111113')
    rightHotspots.push({
      id: 'hero-explore',
      pageSide: 'right',
      uvRect: canvasRectToUv(W * 0.055, H * 0.835, cta1.w, cta1.h, W, H),
      label: 'Explore',
      cursorKind: 'link',
      action: { type: 'jump', spread: 2 },
    })

    const cta2X = W * 0.07 + cta1.w
    const cta2 = drawPill(rCtx, cta2X, H * 0.835, `${bookUiCopy.heroSecondaryCta} ↓`, W, 'rgba(15,23,42,0.72)', '#f8fafc', 'rgba(255,255,255,0.3)')
    rightHotspots.push({
      id: 'hero-resume',
      pageSide: 'right',
      uvRect: canvasRectToUv(cta2X, H * 0.835, cta2.w, cta2.h, W, H),
      label: 'Resume',
      cursorKind: 'link',
      action: { type: 'link', url: personal.resume, download: 'Cheran_Rajamanikam_Resume.pdf' },
    })

    // Profile Signature Badge Bottom-Right
    const sigX = W * 0.62
    const sigY = H * 0.785
    drawRoundedImage(rCtx, images[personal.profilePhoto], sigX, sigY, W * 0.075, W * 0.075, W * 0.0375, 'CR')
    rCtx.fillStyle = 'rgba(255,255,255,0.58)'
    rCtx.font = `600 ${Math.round(W * 0.01)}px "JetBrains Mono", monospace`
    rCtx.fillText(bookUiCopy.signatureEyebrow, sigX + W * 0.09, sigY + H * 0.025)
    rCtx.fillStyle = '#ffffff'
    rCtx.font = `600 ${Math.round(W * 0.016)}px "Space Grotesk", sans-serif`
    rCtx.fillText(bookUiCopy.signatureTitle, sigX + W * 0.09, sigY + H * 0.058)
    rCtx.fillStyle = 'rgba(255,255,255,0.52)'
    rCtx.font = `400 ${Math.round(W * 0.01)}px "JetBrains Mono", monospace`
    rCtx.fillText(bookUiCopy.signatureSub, sigX + W * 0.09, sigY + H * 0.09)
  } else if (spreadIndex === 1) {
    // ===== SPREAD 1: ABOUT (Editorial Dark + Orange Mosaic Hover) & GALLERY (Deep Blue) =====
    const lGrad = lCtx.createLinearGradient(0, 0, W, H)
    lGrad.addColorStop(0, '#141312')
    lGrad.addColorStop(1, '#26201c')
    lCtx.fillStyle = lGrad
    lCtx.fillRect(0, 0, W, H)
    drawPageChrome(lCtx, W, H, spread.pageNumbers[0], 'About', true)

    // Large Editorial Statement (mirrors frame_008 typography + orange mosaic hover!)
    lCtx.fillStyle = '#f5f2eb'
    lCtx.font = `500 ${Math.round(W * 0.036)}px "Space Grotesk", sans-serif`
    const stmtLines = drawWrappedText(lCtx, personal.statement, W * 0.06, H * 0.19, W * 0.54, H * 0.072, 4)

    // Mosaic hover target over the editorial statement
    leftHotspots.push({
      id: 'about-statement-mosaic',
      pageSide: 'left',
      uvRect: canvasRectToUv(W * 0.055, H * 0.13, W * 0.55, H * 0.31, W, H),
      label: 'Read',
      isMosaic: true,
      cursorKind: 'mosaic',
      action: { type: 'mosaicOnly' },
    })

    // Bio paragraph
    lCtx.fillStyle = 'rgba(228,228,231,0.78)'
    lCtx.font = `400 ${Math.round(W * 0.015)}px "Inter", sans-serif`
    const bioRes = drawWrappedText(lCtx, personal.about[0], W * 0.06, stmtLines.endY + H * 0.035, W * 0.52, H * 0.036, 4)

    // Interests
    lCtx.fillStyle = '#ff9a52'
    lCtx.font = `600 ${Math.round(W * 0.012)}px "JetBrains Mono", monospace`
    lCtx.fillText(bookUiCopy.aboutHeading.toUpperCase(), W * 0.06, bioRes.endY + H * 0.05)
    drawSmallTags(lCtx, personal.focus, W * 0.06, bioRes.endY + H * 0.075, W * 0.54, W, 'rgba(255,255,255,0.06)', '#f4f4f5', 'rgba(255,255,255,0.16)')

    // Portrait card on right side of Left Page
    const px = W * 0.64
    const py = H * 0.16
    const pw = W * 0.3
    const ph = H * 0.68
    drawRoundedImage(lCtx, images[personal.aboutPhoto], px, py, pw, ph, W * 0.018, personal.name)
    const capGrad = lCtx.createLinearGradient(0, py + ph * 0.58, 0, py + ph)
    capGrad.addColorStop(0, 'rgba(0,0,0,0)')
    capGrad.addColorStop(1, 'rgba(0,0,0,0.86)')
    lCtx.fillStyle = capGrad
    lCtx.beginPath()
    lCtx.roundRect(px, py, pw, ph, W * 0.018)
    lCtx.fill()
    lCtx.fillStyle = '#ffffff'
    lCtx.font = `600 ${Math.round(W * 0.017)}px "Space Grotesk", sans-serif`
    lCtx.fillText(personal.aboutCaptionTitle, px + W * 0.018, py + ph - H * 0.07)
    lCtx.fillStyle = 'rgba(255,255,255,0.72)'
    lCtx.font = `400 ${Math.round(W * 0.012)}px "JetBrains Mono", monospace`
    lCtx.fillText(personal.aboutCaptionSub, px + W * 0.018, py + ph - H * 0.036)

    // RIGHT PAGE: GALLERY
    const rGrad = rCtx.createRadialGradient(W * 0.5, H * 0.45, W * 0.05, W * 0.5, H * 0.5, W * 0.72)
    rGrad.addColorStop(0, '#17386b')
    rGrad.addColorStop(0.55, '#0b1830')
    rGrad.addColorStop(1, '#050811')
    rCtx.fillStyle = rGrad
    rCtx.fillRect(0, 0, W, H)
    drawPageChrome(rCtx, W, H, spread.pageNumbers[1], bookUiCopy.galleryHeading, true)

    rCtx.fillStyle = '#ffffff'
    rCtx.font = `italic 400 ${Math.round(W * 0.048)}px "Instrument Serif", Georgia, serif`
    rCtx.fillText(bookUiCopy.galleryHeading, W * 0.06, H * 0.165)
    rCtx.fillStyle = 'rgba(203,213,225,0.82)'
    rCtx.font = `400 ${Math.round(W * 0.0145)}px "Inter", sans-serif`
    rCtx.fillText(bookUiCopy.gallerySub, W * 0.06, H * 0.218)

    galleryPhotos.forEach((g, idx) => {
      const gx = W * (0.06 + idx * 0.305)
      const gy = H * 0.275
      const gw = W * 0.275
      const gh = H * 0.46
      drawRoundedImage(rCtx, images[g.src], gx, gy, gw, gh, W * 0.014, g.title)
      rCtx.strokeStyle = 'rgba(255,255,255,0.16)'
      rCtx.lineWidth = Math.max(1, W * 0.001)
      rCtx.beginPath()
      rCtx.roundRect(gx, gy, gw, gh, W * 0.014)
      rCtx.stroke()

      rCtx.fillStyle = '#ffffff'
      rCtx.font = `600 ${Math.round(W * 0.016)}px "Space Grotesk", sans-serif`
      rCtx.fillText(g.title, gx, gy + gh + H * 0.045)
      rCtx.fillStyle = 'rgba(203,213,225,0.72)'
      rCtx.font = `400 ${Math.round(W * 0.0125)}px "Inter", sans-serif`
      drawWrappedText(rCtx, g.caption, gx, gy + gh + H * 0.082, gw, H * 0.03, 2)

      rightHotspots.push({
        id: `gallery-${idx}`,
        pageSide: 'right',
        uvRect: canvasRectToUv(gx, gy, gw, gh, W, H),
        label: 'View',
        isMosaic: true,
        cursorKind: 'mosaic',
        action: { type: 'zoom', side: 'right' },
      })
    })
  } else if (spreadIndex === 2) {
    // ===== SPREAD 2: RESEARCHMIND FLAGSHIP CASE STUDY =====
    const p = projects[0]
    drawResearchMindArt(lCtx, W, H)
    drawPageChrome(lCtx, W, H, spread.pageNumbers[0], bookUiCopy.flagshipLabel, true)

    drawPill(lCtx, W * 0.06, H * 0.11, bookUiCopy.flagshipLabel, W, 'rgba(255,157,92,0.16)', '#ffb885', 'rgba(255,157,92,0.45)')

    lCtx.fillStyle = '#ffffff'
    lCtx.font = `700 ${Math.round(W * 0.066)}px "Space Grotesk", sans-serif`
    lCtx.fillText(p.name, W * 0.06, H * 0.25)

    lCtx.fillStyle = 'rgba(255,255,255,0.82)'
    lCtx.font = `400 ${Math.round(W * 0.019)}px "Instrument Serif", Georgia, serif`
    lCtx.fillText(p.tagline, W * 0.06, H * 0.31)

    // Highlight quote with mosaic hover
    lCtx.fillStyle = '#ffd9ba'
    lCtx.font = `500 ${Math.round(W * 0.014)}px "Inter", sans-serif`
    drawWrappedText(lCtx, p.highlight || '', W * 0.06, H * 0.72, W * 0.62, H * 0.032, 3)
    leftHotspots.push({
      id: 'rm-highlight-mosaic',
      pageSide: 'left',
      uvRect: canvasRectToUv(W * 0.055, H * 0.69, W * 0.64, H * 0.13, W, H),
      label: 'Read',
      isMosaic: true,
      cursorKind: 'mosaic',
      action: { type: 'mosaicOnly' },
    })

    const btn = drawPill(lCtx, W * 0.06, H * 0.85, 'Open Case Study', W, '#ffffff', '#111113')
    leftHotspots.push({
      id: 'rm-modal',
      pageSide: 'left',
      uvRect: canvasRectToUv(W * 0.06, H * 0.85, btn.w, btn.h, W, H),
      label: 'View',
      cursorKind: 'view',
      action: { type: 'project', projectName: p.name },
    })

    // RIGHT PAGE: ARCHITECTURE & ENGINEERING BREAKDOWN
    const rGrad = rCtx.createLinearGradient(0, 0, W, H)
    rGrad.addColorStop(0, '#0a101d')
    rGrad.addColorStop(1, '#111829')
    rCtx.fillStyle = rGrad
    rCtx.fillRect(0, 0, W, H)
    drawPageChrome(rCtx, W, H, spread.pageNumbers[1], `${bookUiCopy.projectsHeading} · 01`, true)

    const blocks: [string, string][] = [
      ['Overview', p.description],
      ['Problem', p.problem],
      ['Solution', p.solution],
      ['Architecture', p.architecture],
      ['Implementation', p.implementation],
      ['Results', p.results],
      ['Future improvements', p.future],
    ]
    let curY = H * 0.125
    blocks.forEach(([title, body], idx) => {
      const col = idx < 4 ? 0 : 1
      const bx = col === 0 ? W * 0.06 : W * 0.525
      if (idx === 4) curY = H * 0.125
      rCtx.fillStyle = '#7dd3fc'
      rCtx.font = `600 ${Math.round(W * 0.012)}px "JetBrains Mono", monospace`
      rCtx.fillText(title.toUpperCase(), bx, curY)
      rCtx.fillStyle = 'rgba(226,232,240,0.88)'
      rCtx.font = `400 ${Math.round(W * 0.0132)}px "Inter", sans-serif`
      const res = drawWrappedText(rCtx, body, bx, curY + H * 0.032, W * 0.415, H * 0.028, 5)
      curY = res.endY + H * 0.028
    })

    rCtx.fillStyle = '#94a3b8'
    rCtx.font = `600 ${Math.round(W * 0.0115)}px "JetBrains Mono", monospace`
    rCtx.fillText('TECHNOLOGIES', W * 0.525, H * 0.67)
    drawSmallTags(rCtx, p.tech, W * 0.525, H * 0.70, W * 0.42, W, 'rgba(125,211,252,0.1)', '#e0f2fe', 'rgba(125,211,252,0.28)')

    const ghBtn = drawPill(rCtx, W * 0.525, H * 0.85, 'GitHub ↗', W, '#38bdf8', '#082f49')
    rightHotspots.push({
      id: 'rm-github',
      pageSide: 'right',
      uvRect: canvasRectToUv(W * 0.525, H * 0.85, ghBtn.w, ghBtn.h, W, H),
      label: 'GitHub',
      cursorKind: 'link',
      action: { type: 'link', url: p.github },
    })
  } else if (spreadIndex === 3) {
    // ===== SPREAD 3: MOBILITY AI (DOT-MATRIX CO-DRIVER + AMBER RADIAL MOTOCOMPANION, matching frame_012!) =====
    const p1 = projects[1] // Traffic Co-Driver AI
    const p2 = projects[2] // MotoCompanion

    // LEFT: Dark dot-matrix display page
    lCtx.fillStyle = '#18181b'
    lCtx.fillRect(0, 0, W, H)
    drawPageChrome(lCtx, W, H, spread.pageNumbers[0], `${bookUiCopy.projectsHeading} · 02`, true)
    drawMobilityHudArt(lCtx, W, H, 'codriver')

    // Dot-matrix headline across lower third (inspired by frame_012 left)
    drawDotMatrixText(lCtx, 'CO-DRIVER', W * 0.055, H * 0.71, W * 0.012, W * 0.003, '#f4f4f5')

    lCtx.fillStyle = '#ffffff'
    lCtx.font = `600 ${Math.round(W * 0.02)}px "Space Grotesk", sans-serif`
    lCtx.fillText(p1.name, W * 0.06, H * 0.14)
    lCtx.fillStyle = 'rgba(212,212,216,0.78)'
    lCtx.font = `400 ${Math.round(W * 0.013)}px "Inter", sans-serif`
    drawWrappedText(lCtx, p1.description, W * 0.06, H * 0.19, W * 0.28, H * 0.029, 5)

    // Features on right column
    lCtx.fillStyle = '#5eead4'
    lCtx.font = `600 ${Math.round(W * 0.0115)}px "JetBrains Mono", monospace`
    lCtx.fillText('FEATURES', W * 0.68, H * 0.14)
    drawSmallTags(lCtx, p1.features || [], W * 0.68, H * 0.17, W * 0.27, W, 'rgba(255,255,255,0.06)', '#f4f4f5', 'rgba(255,255,255,0.18)')
    drawSmallTags(lCtx, p1.tech, W * 0.68, H * 0.44, W * 0.27, W, 'rgba(94,234,212,0.1)', '#99f6e4', 'rgba(94,234,212,0.28)')

    const cdBtn = drawPill(lCtx, W * 0.68, H * 0.58, 'GitHub ↗', W, '#ef4444', '#ffffff')
    leftHotspots.push({
      id: 'codriver-gh',
      pageSide: 'left',
      uvRect: canvasRectToUv(W * 0.68, H * 0.58, cdBtn.w, cdBtn.h, W, H),
      label: 'GitHub',
      cursorKind: 'link',
      action: { type: 'link', url: p1.github },
    })

    // RIGHT: Warm amber radial spotlight page (MotoCompanion)
    drawMobilityHudArt(rCtx, W, H, 'moto')
    drawPageChrome(rCtx, W, H, spread.pageNumbers[1], `${bookUiCopy.projectsHeading} · 03`, true)

    rCtx.fillStyle = 'rgba(255,255,255,0.88)'
    rCtx.font = `400 ${Math.round(W * 0.0135)}px "Inter", sans-serif`
    drawWrappedText(rCtx, p2.description, W * 0.055, H * 0.16, W * 0.27, H * 0.03, 4)
    drawSmallTags(rCtx, p2.features || [], W * 0.055, H * 0.34, W * 0.26, W, 'rgba(0,0,0,0.45)', '#fde68a', 'rgba(255,190,120,0.35)')

    drawSmallTags(rCtx, p2.tech, W * 0.72, H * 0.22, W * 0.23, W, 'rgba(0,0,0,0.45)', '#ffffff', 'rgba(255,255,255,0.25)')

    const motoBtn = drawPill(rCtx, W * 0.75, H * 0.59, 'GitHub ↗', W, '#ffffff', '#111113')
    rightHotspots.push({
      id: 'moto-gh',
      pageSide: 'right',
      uvRect: canvasRectToUv(W * 0.75, H * 0.59, motoBtn.w, motoBtn.h, W, H),
      label: 'GitHub',
      cursorKind: 'link',
      action: { type: 'link', url: p2.github },
    })

    rCtx.fillStyle = '#ffffff'
    rCtx.font = `700 ${Math.round(W * 0.056)}px "Space Grotesk", sans-serif`
    rCtx.fillText(p2.name.toUpperCase(), W * 0.055, H * 0.86)
    rCtx.fillStyle = 'rgba(255,255,255,0.75)'
    rCtx.font = `500 ${Math.round(W * 0.0125)}px "JetBrains Mono", monospace`
    rCtx.fillText(p2.tagline, W * 0.055, H * 0.785)
  } else if (spreadIndex === 4) {
    // ===== SPREAD 4: RAG KNOWLEDGE ASSISTANT + AI STUDY PLANNER & QUANTUM ML =====
    const study = projects[3]
    const rag = projects[4]
    const qml = projects[5]

    // LEFT: Crisp Off-White Technical Spread
    lCtx.fillStyle = '#f5f2eb'
    lCtx.fillRect(0, 0, W, H)
    drawPageChrome(lCtx, W, H, spread.pageNumbers[0], `${bookUiCopy.projectsHeading} · 04–05`, false)

    // RAG Knowledge Assistant
    lCtx.fillStyle = '#131316'
    lCtx.font = `700 ${Math.round(W * 0.036)}px "Space Grotesk", sans-serif`
    lCtx.fillText(rag.name, W * 0.06, H * 0.18)
    lCtx.fillStyle = '#e45f3b'
    lCtx.font = `500 ${Math.round(W * 0.014)}px "JetBrains Mono", monospace`
    lCtx.fillText(rag.tagline, W * 0.06, H * 0.225)
    lCtx.fillStyle = '#3f3f46'
    lCtx.font = `400 ${Math.round(W * 0.014)}px "Inter", sans-serif`
    drawWrappedText(lCtx, rag.description, W * 0.06, H * 0.275, W * 0.86, H * 0.032, 4)
    drawSmallTags(lCtx, rag.tech, W * 0.06, H * 0.415, W * 0.65, W, '#eae5da', '#18181b', 'rgba(20,20,23,0.16)')
    const ragBtn = drawPill(lCtx, W * 0.78, H * 0.41, 'GitHub ↗', W, '#131316', '#ffffff')
    leftHotspots.push({
      id: 'rag-gh',
      pageSide: 'left',
      uvRect: canvasRectToUv(W * 0.78, H * 0.41, ragBtn.w, ragBtn.h, W, H),
      label: 'GitHub',
      cursorKind: 'link',
      action: { type: 'link', url: rag.github },
    })

    // Divider
    lCtx.strokeStyle = 'rgba(20,20,23,0.14)'
    lCtx.lineWidth = Math.max(1, W * 0.001)
    lCtx.beginPath()
    lCtx.moveTo(W * 0.06, H * 0.53)
    lCtx.lineTo(W * 0.94, H * 0.53)
    lCtx.stroke()

    // AI Study Planner
    lCtx.fillStyle = '#131316'
    lCtx.font = `700 ${Math.round(W * 0.036)}px "Space Grotesk", sans-serif`
    lCtx.fillText(study.name, W * 0.06, H * 0.64)
    lCtx.fillStyle = '#52525b'
    lCtx.font = `italic 400 ${Math.round(W * 0.02)}px "Instrument Serif", Georgia, serif`
    lCtx.fillText(study.tagline, W * 0.06, H * 0.69)
    lCtx.fillStyle = '#3f3f46'
    lCtx.font = `400 ${Math.round(W * 0.014)}px "Inter", sans-serif`
    drawWrappedText(lCtx, study.description, W * 0.06, H * 0.745, W * 0.68, H * 0.032, 3)
    drawSmallTags(lCtx, study.tech, W * 0.06, H * 0.855, W * 0.6, W, '#eae5da', '#18181b', 'rgba(20,20,23,0.16)')
    const studyBtn = drawPill(lCtx, W * 0.78, H * 0.85, 'GitHub ↗', W, '#131316', '#ffffff')
    leftHotspots.push({
      id: 'study-gh',
      pageSide: 'left',
      uvRect: canvasRectToUv(W * 0.78, H * 0.85, studyBtn.w, studyBtn.h, W, H),
      label: 'GitHub',
      cursorKind: 'link',
      action: { type: 'link', url: study.github },
    })

    // RIGHT: Quantum Machine Learning Showcase
    drawQuantumArt(rCtx, W, H)
    drawPageChrome(rCtx, W, H, spread.pageNumbers[1], `${bookUiCopy.projectsHeading} · 06`, true)

    rCtx.fillStyle = '#5eead4'
    rCtx.font = `600 ${Math.round(W * 0.012)}px "JetBrains Mono", monospace`
    rCtx.fillText(qml.tagline.toUpperCase(), W * 0.06, H * 0.53)

    rCtx.fillStyle = '#ffffff'
    rCtx.font = `700 ${Math.round(W * 0.046)}px "Space Grotesk", sans-serif`
    const qmlTitleRes = drawWrappedText(rCtx, qml.name, W * 0.06, H * 0.6, W * 0.72, H * 0.072, 2)

    rCtx.fillStyle = 'rgba(226,232,240,0.86)'
    rCtx.font = `400 ${Math.round(W * 0.0145)}px "Inter", sans-serif`
    drawWrappedText(rCtx, qml.description, W * 0.06, qmlTitleRes.endY + H * 0.018, W * 0.58, H * 0.032, 3)

    drawSmallTags(rCtx, qml.tech, W * 0.06, H * 0.855, W * 0.68, W, 'rgba(94,234,212,0.12)', '#ccfbf1', 'rgba(94,234,212,0.3)')
    const qmlBtn = drawPill(rCtx, W * 0.78, H * 0.855, 'GitHub ↗', W, '#5eead4', '#042f2e')
    rightHotspots.push({
      id: 'qml-gh',
      pageSide: 'right',
      uvRect: canvasRectToUv(W * 0.78, H * 0.855, qmlBtn.w, qmlBtn.h, W, H),
      label: 'GitHub',
      cursorKind: 'link',
      action: { type: 'link', url: qml.github },
    })
  } else if (spreadIndex === 5) {
    // ===== SPREAD 5: RESEARCH & PUBLICATIONS =====
    const lGrad = lCtx.createLinearGradient(0, 0, W, H)
    lGrad.addColorStop(0, '#121215')
    lGrad.addColorStop(1, '#1d1917')
    lCtx.fillStyle = lGrad
    lCtx.fillRect(0, 0, W, H)
    drawPageChrome(lCtx, W, H, spread.pageNumbers[0], bookUiCopy.researchHeading, true)

    lCtx.fillStyle = '#ffffff'
    lCtx.font = `700 ${Math.round(W * 0.044)}px "Space Grotesk", sans-serif`
    lCtx.fillText(bookUiCopy.researchHeading, W * 0.06, H * 0.165)
    lCtx.fillStyle = 'rgba(212,212,216,0.72)'
    lCtx.font = `400 ${Math.round(W * 0.0145)}px "Inter", sans-serif`
    lCtx.fillText(bookUiCopy.researchSub, W * 0.06, H * 0.215)

    // Huge "3 Publications" typographic callout
    lCtx.fillStyle = '#ff8c42'
    lCtx.font = `700 ${Math.round(W * 0.075)}px "Space Grotesk", sans-serif`
    lCtx.textAlign = 'right'
    lCtx.fillText('3', W * 0.935, H * 0.18)
    lCtx.fillStyle = 'rgba(255,255,255,0.65)'
    lCtx.font = `500 ${Math.round(W * 0.013)}px "JetBrains Mono", monospace`
    lCtx.fillText('PUBLICATIONS', W * 0.935, H * 0.225)
    lCtx.textAlign = 'left'

    // Paper 1 & Paper 2 cards with mosaic hover
    research.slice(0, 2).forEach((paper, idx) => {
      const py = H * (0.28 + idx * 0.32)
      lCtx.fillStyle = 'rgba(255,255,255,0.04)'
      lCtx.strokeStyle = 'rgba(255,255,255,0.14)'
      lCtx.lineWidth = Math.max(1, W * 0.001)
      lCtx.beginPath()
      lCtx.roundRect(W * 0.06, py, W * 0.88, H * 0.285, W * 0.014)
      lCtx.fill()
      lCtx.stroke()

      lCtx.fillStyle = '#ff9a52'
      lCtx.font = `500 ${Math.round(W * 0.012)}px "JetBrains Mono", monospace`
      lCtx.fillText(paper.area, W * 0.085, py + H * 0.05)

      lCtx.fillStyle = '#f4f4f5'
      lCtx.font = `600 ${Math.round(W * 0.0175)}px "Space Grotesk", sans-serif`
      drawWrappedText(lCtx, paper.title, W * 0.085, py + H * 0.095, W * 0.82, H * 0.036, 2)

      lCtx.fillStyle = 'rgba(212,212,216,0.78)'
      lCtx.font = `400 ${Math.round(W * 0.013)}px "Inter", sans-serif`
      drawWrappedText(lCtx, paper.description, W * 0.085, py + H * 0.18, W * 0.82, H * 0.028, 2)

      lCtx.fillStyle = 'rgba(255,255,255,0.52)'
      lCtx.font = `500 ${Math.round(W * 0.011)}px "JetBrains Mono", monospace`
      lCtx.fillText(paper.status, W * 0.085, py + H * 0.252)

      leftHotspots.push({
        id: `research-mosaic-${idx}`,
        pageSide: 'left',
        uvRect: canvasRectToUv(W * 0.06, py, W * 0.88, H * 0.285, W, H),
        label: 'Read',
        isMosaic: true,
        cursorKind: 'mosaic',
        action: { type: 'zoom', side: 'left' },
      })
    })

    // RIGHT PAGE: IEEE Biosensing Paper Spotlight
    const p3 = research[2]
    drawBiosensorArt(rCtx, W, H)
    drawPageChrome(rCtx, W, H, spread.pageNumbers[1], 'IEEE Publication', true)

    drawPill(rCtx, W * 0.06, H * 0.11, p3.status, W, 'rgba(94,234,212,0.16)', '#99f6e4', 'rgba(94,234,212,0.45)')

    rCtx.fillStyle = '#7dd3fc'
    rCtx.font = `600 ${Math.round(W * 0.0125)}px "JetBrains Mono", monospace`
    rCtx.fillText(p3.area.toUpperCase(), W * 0.06, H * 0.56)

    rCtx.fillStyle = '#ffffff'
    rCtx.font = `600 ${Math.round(W * 0.028)}px "Space Grotesk", sans-serif`
    const p3Res = drawWrappedText(rCtx, p3.title, W * 0.06, H * 0.62, W * 0.86, H * 0.056, 3)

    rCtx.fillStyle = 'rgba(226,232,240,0.86)'
    rCtx.font = `400 ${Math.round(W * 0.015)}px "Inter", sans-serif`
    drawWrappedText(rCtx, p3.description, W * 0.06, p3Res.endY + H * 0.03, W * 0.82, H * 0.034, 3)
  } else if (spreadIndex === 6) {
    // ===== SPREAD 6: EXPERIENCE (Light Editorial) & SKILLS (Dark Tech Grid) =====
    lCtx.fillStyle = '#f6f3ec'
    lCtx.fillRect(0, 0, W, H)
    drawPageChrome(lCtx, W, H, spread.pageNumbers[0], bookUiCopy.experienceHeading, false)

    lCtx.fillStyle = '#131316'
    lCtx.font = `700 ${Math.round(W * 0.052)}px "Space Grotesk", sans-serif`
    lCtx.fillText(bookUiCopy.experienceHeading, W * 0.06, H * 0.18)

    // Vertical timeline rule
    lCtx.strokeStyle = 'rgba(20,20,23,0.18)'
    lCtx.lineWidth = Math.max(2, W * 0.0015)
    lCtx.beginPath()
    lCtx.moveTo(W * 0.08, H * 0.27)
    lCtx.lineTo(W * 0.08, H * 0.82)
    lCtx.stroke()

    experience.forEach((exp, idx) => {
      const ey = H * (0.29 + idx * 0.31)
      lCtx.fillStyle = '#e45f3b'
      lCtx.beginPath()
      lCtx.arc(W * 0.08, ey + H * 0.012, W * 0.006, 0, Math.PI * 2)
      lCtx.fill()

      lCtx.fillStyle = '#71717a'
      lCtx.font = `500 ${Math.round(W * 0.0125)}px "JetBrains Mono", monospace`
      lCtx.fillText(exp.period, W * 0.115, ey + H * 0.018)

      lCtx.fillStyle = '#131316'
      lCtx.font = `700 ${Math.round(W * 0.028)}px "Space Grotesk", sans-serif`
      lCtx.fillText(exp.role, W * 0.115, ey + H * 0.072)

      lCtx.fillStyle = '#e45f3b'
      lCtx.font = `600 ${Math.round(W * 0.0155)}px "Inter", sans-serif`
      lCtx.fillText(exp.company, W * 0.115, ey + H * 0.115)

      lCtx.fillStyle = '#3f3f46'
      lCtx.font = `400 ${Math.round(W * 0.0145)}px "Inter", sans-serif`
      drawWrappedText(lCtx, exp.description, W * 0.115, ey + H * 0.165, W * 0.81, H * 0.034, 4)
    })

    // RIGHT PAGE: SKILLS MATRIX
    rCtx.fillStyle = '#0e1118'
    rCtx.fillRect(0, 0, W, H)
    drawPageChrome(rCtx, W, H, spread.pageNumbers[1], bookUiCopy.skillsHeading, true)

    rCtx.fillStyle = '#ffffff'
    rCtx.font = `700 ${Math.round(W * 0.048)}px "Space Grotesk", sans-serif`
    rCtx.fillText(bookUiCopy.skillsHeading, W * 0.06, H * 0.165)
    rCtx.fillStyle = 'rgba(186,198,220,0.75)'
    rCtx.font = `400 ${Math.round(W * 0.014)}px "Inter", sans-serif`
    rCtx.fillText(bookUiCopy.skillsSub, W * 0.06, H * 0.212)

    const cats = Object.entries(skills)
    cats.forEach(([cat, list], idx) => {
      const col = idx % 2
      const row = Math.floor(idx / 2)
      const cx = col === 0 ? W * 0.06 : W * 0.515
      const cy = H * (0.26 + row * 0.23)
      const isSelected = cat === activeSkillCategory
      rCtx.fillStyle = isSelected ? 'rgba(124,156,255,0.14)' : 'rgba(255,255,255,0.035)'
      rCtx.strokeStyle = isSelected ? 'rgba(124,156,255,0.6)' : 'rgba(255,255,255,0.12)'
      rCtx.lineWidth = Math.max(1, W * 0.001)
      rCtx.beginPath()
      rCtx.roundRect(cx, cy, W * 0.425, H * 0.205, W * 0.012)
      rCtx.fill()
      rCtx.stroke()

      rCtx.fillStyle = isSelected ? '#93c5fd' : '#e2e8f0'
      rCtx.font = `600 ${Math.round(W * 0.014)}px "Space Grotesk", sans-serif`
      rCtx.fillText(cat, cx + W * 0.018, cy + H * 0.042)

      drawSmallTags(rCtx, list, cx + W * 0.018, cy + H * 0.068, W * 0.39, W, 'rgba(255,255,255,0.06)', '#cbd5e1', 'rgba(255,255,255,0.14)')

      rightHotspots.push({
        id: `skill-cat-${idx}`,
        pageSide: 'right',
        uvRect: canvasRectToUv(cx, cy, W * 0.425, H * 0.205, W, H),
        label: cat,
        cursorKind: 'link',
        action: { type: 'skillCategory', category: cat },
      })
    })
  } else if (spreadIndex === 7) {
    // ===== SPREAD 7: EDUCATION (Left Light) & CURRENTLY BUILDING + CERTIFICATIONS (Right Dark/Amber) =====
    lCtx.fillStyle = '#f6f3ec'
    lCtx.fillRect(0, 0, W, H)
    drawPageChrome(lCtx, W, H, spread.pageNumbers[0], bookUiCopy.educationHeading, false)

    lCtx.fillStyle = '#131316'
    lCtx.font = `700 ${Math.round(W * 0.046)}px "Space Grotesk", sans-serif`
    lCtx.fillText(bookUiCopy.educationHeading, W * 0.06, H * 0.16)

    // Primary BE card
    lCtx.fillStyle = '#ffffff'
    lCtx.strokeStyle = 'rgba(228,95,59,0.35)'
    lCtx.lineWidth = Math.max(1.5, W * 0.0012)
    lCtx.beginPath()
    lCtx.roundRect(W * 0.06, H * 0.2, W * 0.88, H * 0.275, W * 0.014)
    lCtx.fill()
    lCtx.stroke()

    lCtx.fillStyle = '#71717a'
    lCtx.font = `500 ${Math.round(W * 0.012)}px "JetBrains Mono", monospace`
    lCtx.fillText(education.years, W * 0.085, H * 0.245)

    lCtx.fillStyle = '#131316'
    lCtx.font = `700 ${Math.round(W * 0.022)}px "Space Grotesk", sans-serif`
    lCtx.fillText(education.degree, W * 0.085, H * 0.295)

    lCtx.fillStyle = '#27272a'
    lCtx.font = `500 ${Math.round(W * 0.0155)}px "Inter", sans-serif`
    lCtx.fillText(education.school, W * 0.085, H * 0.342)
    lCtx.fillStyle = '#52525b'
    lCtx.font = `400 ${Math.round(W * 0.013)}px "Inter", sans-serif`
    lCtx.fillText(`under ${education.university}`, W * 0.095, H * 0.378)

    lCtx.fillStyle = '#e45f3b'
    lCtx.font = `700 ${Math.round(W * 0.025)}px "Space Grotesk", sans-serif`
    lCtx.fillText(`CGPA ${education.cgpa}`, W * 0.085, H * 0.438)
    lCtx.fillStyle = '#3f3f46'
    lCtx.font = `500 ${Math.round(W * 0.0135)}px "Inter", sans-serif`
    lCtx.fillText(education.distinction, W * 0.24, H * 0.438)

    // Earlier schooling (2 cards side by side)
    earlier.forEach((ed, idx) => {
      const ex = idx === 0 ? W * 0.06 : W * 0.515
      const ey = H * 0.505
      lCtx.fillStyle = '#ffffff'
      lCtx.strokeStyle = 'rgba(20,20,23,0.14)'
      lCtx.lineWidth = Math.max(1, W * 0.001)
      lCtx.beginPath()
      lCtx.roundRect(ex, ey, W * 0.425, H * 0.415, W * 0.014)
      lCtx.fill()
      lCtx.stroke()

      lCtx.fillStyle = '#71717a'
      lCtx.font = `500 ${Math.round(W * 0.0115)}px "JetBrains Mono", monospace`
      lCtx.fillText(`${ed.years} · ${ed.grade}`, ex + W * 0.02, ey + H * 0.048)

      lCtx.fillStyle = '#131316'
      lCtx.font = `600 ${Math.round(W * 0.0175)}px "Space Grotesk", sans-serif`
      lCtx.fillText(ed.school, ex + W * 0.02, ey + H * 0.095)

      lCtx.fillStyle = '#52525b'
      lCtx.font = `400 ${Math.round(W * 0.0125)}px "Inter", sans-serif`
      const pRes = drawWrappedText(lCtx, ed.program, ex + W * 0.02, ey + H * 0.135, W * 0.385, H * 0.027, 3)

      drawSmallTags(lCtx, ed.activities, ex + W * 0.02, pRes.endY + H * 0.025, W * 0.385, W, '#f4f1ea', '#27272a', 'rgba(20,20,23,0.14)')
    })

    // RIGHT PAGE: CURRENTLY BUILDING + CERTIFICATIONS
    const rGrad = rCtx.createRadialGradient(W * 0.72, H * 0.25, W * 0.04, W * 0.55, H * 0.4, W * 0.65)
    rGrad.addColorStop(0, '#42200a')
    rGrad.addColorStop(0.5, '#191312')
    rGrad.addColorStop(1, '#0c0c0e')
    rCtx.fillStyle = rGrad
    rCtx.fillRect(0, 0, W, H)
    drawPageChrome(rCtx, W, H, spread.pageNumbers[1], 'Now & Certifications', true)

    drawDotMatrixText(rCtx, 'NOW', W * 0.06, H * 0.1, W * 0.0085, W * 0.0022, '#ff8d3b')

    rCtx.fillStyle = 'rgba(255,255,255,0.65)'
    rCtx.font = `600 ${Math.round(W * 0.012)}px "JetBrains Mono", monospace`
    rCtx.fillText(bookUiCopy.nowBuildingHeading.toUpperCase(), W * 0.06, H * 0.24)

    rCtx.fillStyle = '#ffffff'
    rCtx.font = `700 ${Math.round(W * 0.03)}px "Space Grotesk", sans-serif`
    rCtx.fillText(bookUiCopy.nowBuildingTitle, W * 0.06, H * 0.295)
    rCtx.fillStyle = 'rgba(228,228,231,0.78)'
    rCtx.font = `400 ${Math.round(W * 0.0145)}px "Inter", sans-serif`
    rCtx.fillText(bookUiCopy.nowBuildingSubtitle, W * 0.06, H * 0.335)

    drawPill(rCtx, W * 0.06, H * 0.365, `● ${bookUiCopy.nowStatusLabel}`, W, 'rgba(16,185,129,0.14)', '#6ee7b7', 'rgba(16,185,129,0.4)')

    rCtx.fillStyle = 'rgba(255,255,255,0.65)'
    rCtx.font = `600 ${Math.round(W * 0.012)}px "JetBrains Mono", monospace`
    rCtx.fillText(bookUiCopy.nowExploringHeading.toUpperCase(), W * 0.06, H * 0.45)
    drawSmallTags(rCtx, learning, W * 0.06, H * 0.475, W * 0.88, W, 'rgba(255,255,255,0.06)', '#f4f4f5', 'rgba(255,255,255,0.16)')

    // Certifications
    rCtx.fillStyle = '#ffffff'
    rCtx.font = `700 ${Math.round(W * 0.026)}px "Space Grotesk", sans-serif`
    rCtx.fillText(bookUiCopy.certificationsHeading, W * 0.06, H * 0.625)

    certifications.forEach((cert, idx) => {
      const cx = W * (0.06 + idx * 0.305)
      const cy = H * 0.665
      rCtx.fillStyle = 'rgba(255,255,255,0.05)'
      rCtx.strokeStyle = 'rgba(255,157,92,0.28)'
      rCtx.lineWidth = Math.max(1, W * 0.001)
      rCtx.beginPath()
      rCtx.roundRect(cx, cy, W * 0.275, H * 0.245, W * 0.012)
      rCtx.fill()
      rCtx.stroke()

      rCtx.fillStyle = '#ff9a52'
      rCtx.font = `600 ${Math.round(W * 0.011)}px "JetBrains Mono", monospace`
      rCtx.fillText(cert.date, cx + W * 0.016, cy + H * 0.045)

      rCtx.fillStyle = '#f4f4f5'
      rCtx.font = `600 ${Math.round(W * 0.014)}px "Space Grotesk", sans-serif`
      drawWrappedText(rCtx, cert.title, cx + W * 0.016, cy + H * 0.09, W * 0.24, H * 0.032, 3)

      rCtx.fillStyle = 'rgba(212,212,216,0.7)'
      rCtx.font = `400 ${Math.round(W * 0.0115)}px "Inter", sans-serif`
      drawWrappedText(rCtx, cert.issuer, cx + W * 0.016, cy + H * 0.195, W * 0.24, H * 0.025, 2)
    })
  } else {
    // ===== SPREAD 8: CONTACT & RESUME =====
    const lGrad = lCtx.createLinearGradient(0, 0, W, H)
    lGrad.addColorStop(0, '#090a0f')
    lGrad.addColorStop(1, '#131724')
    lCtx.fillStyle = lGrad
    lCtx.fillRect(0, 0, W, H)
    drawPageChrome(lCtx, W, H, spread.pageNumbers[0], 'Contact', true)

    lCtx.fillStyle = '#ffffff'
    lCtx.font = `700 ${Math.round(W * 0.048)}px "Space Grotesk", sans-serif`
    const hRes = drawWrappedText(lCtx, bookUiCopy.contactHeading, W * 0.06, H * 0.18, W * 0.84, H * 0.088, 2)

    lCtx.fillStyle = 'rgba(203,213,225,0.82)'
    lCtx.font = `400 ${Math.round(W * 0.0155)}px "Inter", sans-serif`
    drawWrappedText(lCtx, bookUiCopy.contactSub, W * 0.06, hRes.endY + H * 0.025, W * 0.72, H * 0.036, 3)

    // Direct email + phone
    lCtx.fillStyle = '#7dd3fc'
    lCtx.font = `500 ${Math.round(W * 0.016)}px "JetBrains Mono", monospace`
    lCtx.fillText(personal.email, W * 0.06, H * 0.49)
    leftHotspots.push({
      id: 'contact-email-link',
      pageSide: 'left',
      uvRect: canvasRectToUv(W * 0.055, H * 0.46, W * 0.45, H * 0.05, W, H),
      label: 'Email',
      cursorKind: 'link',
      action: { type: 'link', url: `mailto:${personal.email}` },
    })

    lCtx.fillStyle = '#e2e8f0'
    lCtx.fillText(personal.phone, W * 0.06, H * 0.55)
    leftHotspots.push({
      id: 'contact-phone-link',
      pageSide: 'left',
      uvRect: canvasRectToUv(W * 0.055, H * 0.52, W * 0.32, H * 0.05, W, H),
      label: 'Call',
      cursorKind: 'link',
      action: { type: 'link', url: `tel:${personal.phone.replace(/\s/g, '')}` },
    })

    // Action Buttons
    const actions: { label: string; url: string; download?: string; primary?: boolean }[] = [
      { label: 'Email Me', url: `mailto:${personal.email}`, primary: true },
      { label: 'GitHub', url: personal.github },
      { label: 'LinkedIn', url: personal.linkedin },
      { label: 'View Resume', url: personal.resume },
      { label: 'Download Resume', url: personal.resume, download: 'Cheran_Rajamanikam_Resume.pdf' },
    ]
    let ax = W * 0.06
    let ay = H * 0.635
    actions.forEach((act, idx) => {
      const p = drawPill(
        lCtx,
        ax,
        ay,
        act.label,
        W,
        act.primary ? '#ffffff' : 'rgba(255,255,255,0.08)',
        act.primary ? '#111113' : '#f4f4f5',
        act.primary ? undefined : 'rgba(255,255,255,0.22)'
      )
      leftHotspots.push({
        id: `contact-act-${idx}`,
        pageSide: 'left',
        uvRect: canvasRectToUv(ax, ay, p.w, p.h, W, H),
        label: act.label,
        cursorKind: 'link',
        action: { type: 'link', url: act.url, download: act.download },
      })
      ax += p.w + W * 0.012
      if (idx === 2) {
        ax = W * 0.06
        ay += p.h + H * 0.028
      }
    })

    // Footer block
    lCtx.fillStyle = '#ffffff'
    lCtx.font = `700 ${Math.round(W * 0.017)}px "Space Grotesk", sans-serif`
    lCtx.fillText(siteMeta.brandFullMark, W * 0.06, H * 0.855)
    lCtx.fillStyle = 'rgba(203,213,225,0.65)'
    lCtx.font = `400 ${Math.round(W * 0.0115)}px "Inter", sans-serif`
    lCtx.fillText(`${personal.roles} · ${personal.location}`, W * 0.06, H * 0.892)
    lCtx.textAlign = 'right'
    lCtx.fillText(siteMeta.copyright, W * 0.94, H * 0.892)
    lCtx.textAlign = 'left'

    // RIGHT PAGE: MESSAGE CARD + BACK TO CONTENTS
    rCtx.fillStyle = '#ece7dc'
    rCtx.fillRect(0, 0, W, H)
    drawPageChrome(rCtx, W, H, spread.pageNumbers[1], 'Direct Message', false)

    rCtx.fillStyle = '#131316'
    rCtx.font = `italic 400 ${Math.round(W * 0.044)}px "Instrument Serif", Georgia, serif`
    rCtx.fillText('Start a conversation', W * 0.06, H * 0.18)

    rCtx.fillStyle = '#f5f2eb'
    rCtx.strokeStyle = 'rgba(20,20,23,0.22)'
    rCtx.lineWidth = Math.max(1.5, W * 0.0012)
    rCtx.beginPath()
    rCtx.roundRect(W * 0.06, H * 0.24, W * 0.88, H * 0.52, W * 0.016)
    rCtx.fill()
    rCtx.stroke()

    const fields = ['Name', 'Email', 'Message']
    fields.forEach((f, idx) => {
      const fy = H * (0.28 + idx * 0.13)
      rCtx.fillStyle = '#27272a'
      rCtx.font = `600 ${Math.round(W * 0.012)}px "JetBrains Mono", monospace`
      rCtx.fillText(f.toUpperCase(), W * 0.095, fy)
      rCtx.fillStyle = '#e6e0d4'
      rCtx.strokeStyle = 'rgba(20,20,23,0.28)'
      rCtx.lineWidth = Math.max(1.5, W * 0.001)
      rCtx.beginPath()
      rCtx.roundRect(W * 0.095, fy + H * 0.018, W * 0.81, idx === 2 ? H * 0.11 : H * 0.065, W * 0.008)
      rCtx.fill()
      rCtx.stroke()
    })

    const sendBtn = drawPill(rCtx, W * 0.06, H * 0.815, 'Open Message Composer →', W, '#131316', '#ffffff')
    rightHotspots.push({
      id: 'contact-open-composer',
      pageSide: 'right',
      uvRect: canvasRectToUv(W * 0.06, H * 0.815, sendBtn.w, sendBtn.h, W, H),
      label: 'Compose',
      cursorKind: 'link',
      action: { type: 'contact' },
    })

    const backTocBtn = drawPill(rCtx, W * 0.72, H * 0.815, 'Back to Contents', W, '#eae5da', '#131316', 'rgba(20,20,23,0.2)')
    rightHotspots.push({
      id: 'contact-back-toc',
      pageSide: 'right',
      uvRect: canvasRectToUv(W * 0.72, H * 0.815, backTocBtn.w, backTocBtn.h, W, H),
      label: 'Flip',
      cursorKind: 'flip',
      action: { type: 'jump', spread: 0 },
    })
  }

  return {
    leftTex: makeCanvasTexture(leftCanvas, maxAniso),
    rightTex: makeCanvasTexture(rightCanvas, maxAniso),
    leftHotspots,
    rightHotspots,
  }
}

export function renderLoadingCounterTexture(progress: number, existing?: THREE.CanvasTexture): THREE.CanvasTexture {
  const W = 768
  const H = 384
  const canvas = existing ? (existing.image as HTMLCanvasElement) : document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, W, H)

  const pct = Math.max(0, Math.min(100, Math.round(progress)))
  const text = `${String(pct).padStart(2, '0')}`
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)'
  ctx.font = `500 220px "Space Grotesk", "Inter", sans-serif`
  ctx.textAlign = 'right'
  ctx.textBaseline = 'bottom'
  ctx.fillText(text, W - 78, H - 30)

  ctx.fillStyle = 'rgba(255, 255, 255, 0.82)'
  ctx.font = `500 54px "JetBrains Mono", monospace`
  ctx.fillText('%', W - 26, H - 56)

  if (existing) {
    existing.needsUpdate = true
    return existing
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  return tex
}
