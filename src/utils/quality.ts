export type QualityTier = 'ultra' | 'high' | 'medium'

export interface QualityConfig {
  tier: QualityTier
  spreadLongSide: number
  shadowMapSize: number
  msaaSamples: number
  enableDOF: boolean
  enableAO: boolean
  enableBloom: boolean
  enableNoise: boolean
  enableChromatic: boolean
  enableSMAA: boolean
  maxPixelRatioCap: number
}

export function hasQualityOverride(): boolean {
  if (typeof window === 'undefined') return false
  const override = new URLSearchParams(window.location.search).get('quality')?.toLowerCase()
  return override === 'ultra' || override === 'high' || override === 'medium'
}

export function detectInitialQualityTier(): QualityTier {
  if (typeof window === 'undefined') return 'ultra'
  const params = new URLSearchParams(window.location.search)
  const override = params.get('quality')?.toLowerCase()
  if (override === 'ultra' || override === 'high' || override === 'medium') {
    return override
  }

  const isMobile = window.innerWidth < 768 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
  if (isMobile) return 'medium'

  // Check GPU renderer string if available without creating extra permanent contexts
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    if (!gl) return 'medium'
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
    if (debugInfo) {
      const renderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '').toLowerCase()
      if (renderer.includes('swiftshader') || renderer.includes('llvmpipe') || renderer.includes('software')) {
        return 'high'
      }
    }
    const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096
    if (maxTex < 4096) return 'medium'
  } catch {
    return 'high'
  }

  return 'ultra'
}

export function getQualityConfig(tier: QualityTier, adaptiveLevel: number): QualityConfig {
  const base: Record<QualityTier, QualityConfig> = {
    ultra: {
      tier: 'ultra',
      spreadLongSide: 4096,
      shadowMapSize: 4096,
      msaaSamples: 8,
      enableDOF: true,
      enableAO: true,
      enableBloom: true,
      enableNoise: true,
      enableChromatic: true,
      enableSMAA: true,
      maxPixelRatioCap: 4,
    },
    high: {
      tier: 'high',
      spreadLongSide: 2048,
      shadowMapSize: 2048,
      msaaSamples: 4,
      enableDOF: false,
      enableAO: true,
      enableBloom: true,
      enableNoise: true,
      enableChromatic: true,
      enableSMAA: true,
      maxPixelRatioCap: 3,
    },
    medium: {
      tier: 'medium',
      spreadLongSide: 2048,
      shadowMapSize: 1024,
      msaaSamples: 0,
      enableDOF: false,
      enableAO: false,
      enableBloom: true,
      enableNoise: false,
      enableChromatic: false,
      enableSMAA: false,
      maxPixelRatioCap: 2,
    },
  }

  const cfg = { ...base[tier] }
  if (adaptiveLevel >= 1) cfg.enableDOF = false
  if (adaptiveLevel >= 2) cfg.enableAO = false
  if (adaptiveLevel >= 3) {
    cfg.msaaSamples = Math.min(cfg.msaaSamples, 4)
    cfg.shadowMapSize = Math.min(cfg.shadowMapSize, 2048)
  }
  return cfg
}

export function computeDesktopBufferDpr(maxRenderbufferSize = 8192, maxTextureSize = 8192): number {
  if (typeof window === 'undefined') return 1
  const w = Math.max(1, window.innerWidth)
  const h = Math.max(1, window.innerHeight)
  const nativeDpr = window.devicePixelRatio || 1
  const isDesktop = w >= 768
  // On desktop, physical WebGL buffer must be at least 2560px wide (and >=1440px tall when aspect permits), never below 1, and NOT capped at 2.
  const minFor1440p = isDesktop ? Math.max(2560 / w, 1440 / h) : 1
  const desired = Math.max(nativeDpr, minFor1440p, 1)
  const gpuLimit = Math.min(maxRenderbufferSize, maxTextureSize)
  const maxSafeDpr = Math.max(1, gpuLimit / Math.max(w, h))
  return Math.max(1, Math.min(desired, maxSafeDpr))
}

export function checkWebGL2Support(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const canvas = document.createElement('canvas')
    return Boolean(window.WebGL2RenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')))
  } catch {
    return false
  }
}
