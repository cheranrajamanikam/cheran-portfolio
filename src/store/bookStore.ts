import { create } from 'zustand'
import { bookSpreads, type Project } from '../data/portfolio'
import { detectInitialQualityTier, type QualityTier } from '../utils/quality'

export type BookStage = 'loading' | 'closed' | 'opening' | 'open' | 'flipping' | 'zoomed'
export type ZoomSide = 'spread' | 'left' | 'right'

export type HotspotAction =
  | { type: 'jump'; spread: number }
  | { type: 'link'; url: string; download?: string }
  | { type: 'contact' }
  | { type: 'project'; projectName: string }
  | { type: 'skillCategory'; category: string }
  | { type: 'zoom'; side: ZoomSide }
  | { type: 'mosaicOnly' }

export interface PageHotspot {
  id: string
  pageSide: 'left' | 'right'
  // UV bounds in [0,1]x[0,1] where (0,0) is bottom-left and (1,1) is top-right (Three.js texture UV convention)
  uvRect: [number, number, number, number]
  label: string
  isMosaic?: boolean
  cursorKind?: 'link' | 'view' | 'mosaic' | 'flip'
  action: HotspotAction
}

export type CursorMode =
  | 'default'
  | 'open'
  | 'flip'
  | 'view'
  | 'back'
  | 'link'
  | 'mosaic'

export interface CursorState {
  mode: CursorMode
  label: string
}

export interface PerfMetrics {
  fps: number
  frameTimeMs: number
  p99FrameTimeMs: number
  drawCalls: number
  triangles: number
  textures: number
  geometries: number
  jsHeapMB: number
}

interface BookStore {
  stage: BookStage
  activeSpread: number
  targetSpread: number
  zoomSide: ZoomSide
  loadProgress: number
  assetsReady: boolean
  contactOpen: boolean
  activeProject: Project | null
  activeSkillCategory: string
  qualityTier: QualityTier
  adaptiveDowngradeLevel: number
  webglSupported: boolean
  contextLost: boolean
  assetError: string | null
  reducedMotion: boolean
  isMobile: boolean
  hoveredHotspot: PageHotspot | null
  cursor: CursorState
  perf: PerfMetrics

  setLoadProgress: (p: number) => void
  markAssetsReady: () => void
  setStage: (stage: BookStage) => void
  openBook: () => void
  closeBook: () => void
  jumpToSpread: (spreadIndex: number) => void
  nextSpread: () => void
  prevSpread: () => void
  finishFlipTo: (spreadIndex: number) => void
  zoomIn: (side?: ZoomSide) => void
  zoomOut: () => void
  setContactOpen: (open: boolean) => void
  setActiveProject: (project: Project | null) => void
  setActiveSkillCategory: (cat: string) => void
  setHoveredHotspot: (hotspot: PageHotspot | null) => void
  setCursor: (mode: CursorMode, label?: string) => void
  setAdaptiveDowngradeLevel: (level: number) => void
  setQualityTier: (tier: QualityTier) => void
  setWebglSupported: (supported: boolean) => void
  setContextLost: (lost: boolean) => void
  setAssetError: (err: string | null) => void
  setReducedMotion: (reduced: boolean) => void
  setIsMobile: (mobile: boolean) => void
  setPerf: (perf: PerfMetrics) => void
}

export const TOTAL_SPREADS = bookSpreads.length

export const useBookStore = create<BookStore>((set, get) => ({
  stage: 'loading',
  activeSpread: 0,
  targetSpread: 0,
  zoomSide: 'spread',
  loadProgress: 0,
  assetsReady: false,
  contactOpen: false,
  activeProject: null,
  activeSkillCategory: 'AI / Machine Learning',
  qualityTier: detectInitialQualityTier(),
  adaptiveDowngradeLevel: 0,
  webglSupported: true,
  contextLost: false,
  assetError: null,
  reducedMotion:
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  isMobile: typeof window !== 'undefined' && window.innerWidth < 768,
  hoveredHotspot: null,
  cursor: { mode: 'default', label: '' },
  perf: {
    fps: 60,
    frameTimeMs: 16.6,
    p99FrameTimeMs: 16.6,
    drawCalls: 0,
    triangles: 0,
    textures: 0,
    geometries: 0,
    jsHeapMB: 0,
  },

  setLoadProgress: (p) =>
    set((s) => ({
      loadProgress: Math.max(s.loadProgress, Math.min(100, Math.round(p))),
    })),

  markAssetsReady: () =>
    set((s) => ({
      assetsReady: true,
      loadProgress: 100,
      stage: s.stage === 'loading' ? 'closed' : s.stage,
    })),

  setStage: (stage) => set({ stage }),

  openBook: () => {
    const { stage, reducedMotion } = get()
    if (stage === 'closed') {
      set({
        stage: reducedMotion ? 'open' : 'opening',
        activeSpread: 0,
        targetSpread: 0,
      })
    }
  },

  closeBook: () => {
    const { stage } = get()
    if (stage === 'open' || stage === 'zoomed' || stage === 'flipping') {
      set({
        stage: 'closed',
        activeSpread: 0,
        targetSpread: 0,
        zoomSide: 'spread',
        hoveredHotspot: null,
      })
    }
  },

  jumpToSpread: (spreadIndex) => {
    const clamped = Math.max(0, Math.min(TOTAL_SPREADS - 1, spreadIndex))
    const { stage, activeSpread, reducedMotion } = get()
    if (stage === 'closed') {
      set({
        stage: reducedMotion ? 'open' : 'opening',
        targetSpread: clamped,
        activeSpread: reducedMotion ? clamped : 0,
      })
      return
    }
    if (clamped === activeSpread && stage === 'open') return
    if (reducedMotion) {
      set({ activeSpread: clamped, targetSpread: clamped, stage: 'open' })
      return
    }
    set({
      targetSpread: clamped,
      stage: 'flipping',
      zoomSide: 'spread',
      hoveredHotspot: null,
    })
  },

  nextSpread: () => {
    const { stage, targetSpread, activeSpread } = get()
    if (stage === 'closed') {
      get().openBook()
      return
    }
    const base = stage === 'flipping' ? targetSpread : activeSpread
    if (base < TOTAL_SPREADS - 1) {
      get().jumpToSpread(base + 1)
    }
  },

  prevSpread: () => {
    const { stage, targetSpread, activeSpread } = get()
    if (stage === 'zoomed') {
      set({ stage: 'open', zoomSide: 'spread' })
      return
    }
    const base = stage === 'flipping' ? targetSpread : activeSpread
    if (base > 0) {
      get().jumpToSpread(base - 1)
    } else if (stage === 'open') {
      get().closeBook()
    }
  },

  finishFlipTo: (spreadIndex) =>
    set({
      activeSpread: spreadIndex,
      targetSpread: spreadIndex,
      stage: 'open',
    }),

  zoomIn: (side = 'spread') => {
    const { stage } = get()
    if (stage === 'open') {
      set({ stage: 'zoomed', zoomSide: side, hoveredHotspot: null })
    }
  },

  zoomOut: () => {
    const { stage } = get()
    if (stage === 'zoomed') {
      set({ stage: 'open', zoomSide: 'spread', hoveredHotspot: null })
    }
  },

  setContactOpen: (contactOpen) => set({ contactOpen }),
  setActiveProject: (activeProject) => set({ activeProject }),
  setActiveSkillCategory: (activeSkillCategory) => set({ activeSkillCategory }),
  setHoveredHotspot: (hoveredHotspot) => set({ hoveredHotspot }),
  setCursor: (mode, label = '') =>
    set((s) => (s.cursor.mode === mode && s.cursor.label === label ? s : { cursor: { mode, label } })),
  setAdaptiveDowngradeLevel: (adaptiveDowngradeLevel) => set({ adaptiveDowngradeLevel }),
  setQualityTier: (qualityTier) => set({ qualityTier }),
  setWebglSupported: (webglSupported) => set({ webglSupported }),
  setContextLost: (contextLost) => set({ contextLost }),
  setAssetError: (assetError) => set({ assetError }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setIsMobile: (isMobile) => set({ isMobile }),
  setPerf: (perf) => set({ perf }),
}))
