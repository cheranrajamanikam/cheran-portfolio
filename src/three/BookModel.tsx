import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { projects } from '../data/portfolio'
import {
  BOOK_BLOCK_THICKNESS,
  BOOK_COVER_OVERHANG,
  BOOK_COVER_THICKNESS,
  BOOK_PAGE_HEIGHT,
  BOOK_PAGE_WIDTH,
  createPageMaterial,
} from './pageShader'
import {
  buildSpreadBundle,
  createCoverTexture,
  createInsideCoverTexture,
  loadPortfolioImages,
  renderLoadingCounterTexture,
  type SpreadAssets,
} from './spreadGenerator'
import { TOTAL_SPREADS, useBookStore, type PageHotspot } from '../store/bookStore'
import { getQualityConfig } from '../utils/quality'

interface BookMaps {
  coverAlbedo: THREE.Texture
  coverNormal: THREE.Texture
  coverRoughness: THREE.Texture
  paperNormal: THREE.Texture
  paperRoughness: THREE.Texture
  pageblockAlbedo: THREE.Texture
  pageblockNormal: THREE.Texture
}

interface TurningSlot {
  id: number
  frontSpread: number // page on right when uFlip=0 -> Spread[frontSpread].rightTex
  backSpread: number // page on left when uFlip=1 -> Spread[backSpread].leftTex
  progress: number // 0 = right, 1 = left
  yOffset: number
}

function createRoundedBoardGeometry(width: number, height: number, thickness: number, radius: number): THREE.ExtrudeGeometry {
  // Board spans x in [0, width], z in [-height/2, +height/2] (extruded along Y)
  const hw = width
  const hh = height / 2
  const shape = new THREE.Shape()
  // Spine edge at x=0 is square/hinged; outer corners at x=width are rounded
  shape.moveTo(0, -hh)
  shape.lineTo(hw - radius, -hh)
  shape.quadraticCurveTo(hw, -hh, hw, -hh + radius)
  shape.lineTo(hw, hh - radius)
  shape.quadraticCurveTo(hw, hh, hw - radius, hh)
  shape.lineTo(0, hh)
  shape.closePath()

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 3,
    curveSegments: 12,
  })
  // Rotate so extrusion lies along +Y and shape XY maps to XZ
  geo.rotateX(Math.PI / 2)
  geo.translate(0, thickness, 0)
  geo.computeVertexNormals()
  return geo
}

function createSubdividedPageGeometry(): THREE.PlaneGeometry {
  // 64x64 subdivisions as required for silky-smooth page curls
  const geo = new THREE.PlaneGeometry(BOOK_PAGE_WIDTH, BOOK_PAGE_HEIGHT, 64, 64)
  geo.rotateX(-Math.PI / 2)
  // Shift so spine edge is at x = 0, outer edge at x = BOOK_PAGE_WIDTH
  geo.translate(BOOK_PAGE_WIDTH / 2, 0, 0)
  return geo
}

export function BookModel({ bookMaps }: { bookMaps: BookMaps }) {
  const { gl } = useThree()
  const maxAniso = Math.min(16, gl.capabilities.getMaxAnisotropy())

  const stage = useBookStore((s) => s.stage)
  const activeSpread = useBookStore((s) => s.activeSpread)
  const targetSpread = useBookStore((s) => s.targetSpread)
  const qualityTier = useBookStore((s) => s.qualityTier)
  const adaptiveLevel = useBookStore((s) => s.adaptiveDowngradeLevel)
  const activeSkillCategory = useBookStore((s) => s.activeSkillCategory)
  const loadProgress = useBookStore((s) => s.loadProgress)
  const reducedMotion = useBookStore((s) => s.reducedMotion)
  const setStage = useBookStore((s) => s.setStage)
  const finishFlipTo = useBookStore((s) => s.finishFlipTo)
  const openBook = useBookStore((s) => s.openBook)
  const jumpToSpread = useBookStore((s) => s.jumpToSpread)
  const zoomIn = useBookStore((s) => s.zoomIn)
  const nextSpread = useBookStore((s) => s.nextSpread)
  const prevSpread = useBookStore((s) => s.prevSpread)
  const setContactOpen = useBookStore((s) => s.setContactOpen)
  const setActiveProject = useBookStore((s) => s.setActiveProject)
  const setActiveSkillCategory = useBookStore((s) => s.setActiveSkillCategory)
  const setHoveredHotspot = useBookStore((s) => s.setHoveredHotspot)
  const setCursor = useBookStore((s) => s.setCursor)
  const setLoadProgress = useBookStore((s) => s.setLoadProgress)
  const markAssetsReady = useBookStore((s) => s.markAssetsReady)

  const qualityCfg = getQualityConfig(qualityTier, adaptiveLevel)
  const longSide = qualityCfg.spreadLongSide

  const bookGroupRef = useRef<THREE.Group>(null)
  const frontCoverPivotRef = useRef<THREE.Group>(null)
  const turningRefs = useRef<(THREE.Mesh | null)[]>([])

  const [spreads, setSpreads] = useState<(SpreadAssets | null)[]>(() => Array(TOTAL_SPREADS).fill(null))
  const spreadsRef = useRef<(SpreadAssets | null)[]>(spreads)
  spreadsRef.current = spreads

  const [imagesMap, setImagesMap] = useState<Record<string, HTMLImageElement>>({})
  const [restingLeftIdx, setRestingLeftIdx] = useState(0)
  const [restingRightIdx, setRestingRightIdx] = useState(0)
  const [turningSlots, setTurningSlots] = useState<TurningSlot[]>([])
  const turningProgressRef = useRef<number[]>([])
  const coverOpenRef = useRef({ angle: Math.PI }) // starts open during loading reveal

  // Geometries
  const { boardGeo, pageGeo, coverFrontTex, coverInsideTex } = useMemo(() => {
    const bw = BOOK_PAGE_WIDTH + BOOK_COVER_OVERHANG
    const bh = BOOK_PAGE_HEIGHT + BOOK_COVER_OVERHANG * 2
    const bGeo = createRoundedBoardGeometry(bw, bh, BOOK_COVER_THICKNESS, 0.045)
    const pGeo = createSubdividedPageGeometry()
    const cTex = createCoverTexture(Math.min(2048, longSide), maxAniso)
    const iTex = createInsideCoverTexture(1024, maxAniso)
    return { boardGeo: bGeo, pageGeo: pGeo, coverFrontTex: cTex, coverInsideTex: iTex }
  }, [longSide, maxAniso])

  useEffect(() => {
    return () => {
      boardGeo.dispose()
      pageGeo.dispose()
      coverFrontTex.dispose()
      coverInsideTex.dispose()
    }
  }, [boardGeo, pageGeo, coverFrontTex, coverInsideTex])

  // 1x1 placeholder texture so turning page shaders pre-compile on mount with zero hitch on first flip
  const dummyTex = useMemo(() => {
    const data = new Uint8Array([20, 20, 24, 255])
    const t = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat)
    t.colorSpace = THREE.SRGBColorSpace
    t.needsUpdate = true
    return t
  }, [])

  // Static left & right page materials + 4 cascading turning page materials
  const leftPageMat = useMemo(
    () =>
      createPageMaterial(bookMaps.paperNormal, bookMaps.paperRoughness, 'left', {
        uFlip: { value: 1 },
        uFrontMap: { value: dummyTex },
        uBackMap: { value: dummyTex },
      }),
    [bookMaps.paperNormal, bookMaps.paperRoughness, dummyTex]
  )

  const rightPageMat = useMemo(
    () =>
      createPageMaterial(bookMaps.paperNormal, bookMaps.paperRoughness, 'right', {
        uFlip: { value: 0 },
        uUseReveal: { value: 1 },
        uRevealProgress: { value: 0 },
        uFrontMap: { value: dummyTex },
        uBackMap: { value: dummyTex },
      }),
    [bookMaps.paperNormal, bookMaps.paperRoughness, dummyTex]
  )

  const turningMats = useMemo(
    () =>
      Array.from({ length: 2 }, (_, i) =>
        createPageMaterial(bookMaps.paperNormal, bookMaps.paperRoughness, `turn-${i}`, {
          uFlip: { value: 0 },
          uFrontMap: { value: dummyTex },
          uBackMap: { value: dummyTex },
        })
      ),
    [bookMaps.paperNormal, bookMaps.paperRoughness, dummyTex]
  )

  // Loading counter texture plane
  const counterTexRef = useRef<THREE.CanvasTexture | null>(null)
  const counterMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const counterTex = useMemo(() => {
    const tex = renderLoadingCounterTexture(0)
    counterTexRef.current = tex
    return tex
  }, [])

  useEffect(() => {
    if (counterTexRef.current) {
      renderLoadingCounterTexture(loadProgress, counterTexRef.current)
    }
  }, [loadProgress])

  useEffect(() => {
    return () => {
      leftPageMat.material.dispose()
      leftPageMat.depthMaterial.dispose()
      rightPageMat.material.dispose()
      rightPageMat.depthMaterial.dispose()
      turningMats.forEach((m) => {
        m.material.dispose()
        m.depthMaterial.dispose()
      })
      dummyTex.dispose()
      counterTex.dispose()
    }
  }, [leftPageMat, rightPageMat, turningMats, dummyTex, counterTex])

  // Preload fonts, images, Spread 0..1 immediately during loading, then stream remaining spreads cleanly without hitching
  useEffect(() => {
    let cancelled = false
    async function initPipeline() {
      const startTime = performance.now()
      setLoadProgress(12)

      await document.fonts.ready.catch(() => undefined)
      if (cancelled) return
      setLoadProgress(32)

      const imgs = await loadPortfolioImages()
      if (cancelled) return
      setImagesMap(imgs)
      setLoadProgress(56)

      // Build critical spreads 0 (4096px hero on ULTRA) and 1 (2048px secondary) and upload to GPU via gl.initTexture
      const nextArr: (SpreadAssets | null)[] = Array(TOTAL_SPREADS).fill(null)
      for (const idx of [0, 1]) {
        const res = idx === 0 ? longSide : Math.min(longSide, 2048)
        const bundle = buildSpreadBundle(idx, res, maxAniso, imgs, useBookStore.getState().activeSkillCategory)
        gl.initTexture(bundle.leftTex)
        gl.initTexture(bundle.rightTex)
        nextArr[idx] = bundle
        if (idx === 0) {
          leftPageMat.uniforms.uBackMap.value = bundle.leftTex
          leftPageMat.uniforms.uFrontMap.value = bundle.leftTex
          rightPageMat.uniforms.uFrontMap.value = bundle.rightTex
          rightPageMat.uniforms.uBackMap.value = bundle.rightTex
        }
        setSpreads([...nextArr])
        setLoadProgress(idx === 0 ? 74 : 92)
        await new Promise((r) => setTimeout(r, idx === 0 ? 380 : 180))
        if (cancelled) return
      }

      setSpreads([...nextArr])
      setLoadProgress(96)

      // Ensure at least ~1.1s smooth loading mosaic progression so counter + dissolve are clearly readable
      const elapsed = performance.now() - startTime
      const minWait = reducedMotion ? 150 : 1150
      if (elapsed < minWait) {
        await new Promise((r) => setTimeout(r, minWait - elapsed))
      }
      if (cancelled) return

      setLoadProgress(100)
      // Brief pause at 100% then close book to Hero Closed State
      await new Promise((r) => setTimeout(r, reducedMotion ? 80 : 320))
      if (cancelled) return
      markAssetsReady()

      // Stream remaining spreads 2..8 asynchronously during idle frames
      for (let idx = 2; idx < TOTAL_SPREADS; idx++) {
        await new Promise<void>((resolve) => {
          const run = () => {
            if (cancelled) return resolve()
            const secondarySide = Math.min(longSide, 2048)
            const bundle = buildSpreadBundle(
              idx,
              secondarySide,
              maxAniso,
              imgs,
              useBookStore.getState().activeSkillCategory
            )
            gl.initTexture(bundle.leftTex)
            gl.initTexture(bundle.rightTex)
            nextArr[idx] = bundle
            spreadsRef.current[idx] = bundle
            resolve()
          }
          if ('requestIdleCallback' in window) {
            ;(window as unknown as { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => void }).requestIdleCallback(
              run,
              { timeout: 250 }
            )
          } else {
            setTimeout(run, 16)
          }
        })
        if (cancelled) return
      }
    }
    initPipeline()

    return () => {
      cancelled = true
      spreadsRef.current.forEach((sp) => {
        sp?.leftTex.dispose()
        sp?.rightTex.dispose()
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [longSide, maxAniso])

  // Rebuild Spread 6 (Skills) if activeSkillCategory changes
  useEffect(() => {
    if (!Object.keys(imagesMap).length || !spreadsRef.current[6]) return
    const updated = buildSpreadBundle(6, Math.min(longSide, 2048), maxAniso, imagesMap, activeSkillCategory)
    gl.initTexture(updated.leftTex)
    gl.initTexture(updated.rightTex)
    const old = spreadsRef.current[6]
    old?.leftTex.dispose()
    old?.rightTex.dispose()
    setSpreads((prev) => {
      const next = [...prev]
      next[6] = updated
      return next
    })
  }, [activeSkillCategory, imagesMap, longSide, maxAniso, gl])

  // Sync static left/right textures to resting spread indices
  useEffect(() => {
    const leftBundle = spreads[restingLeftIdx] || spreads[0]
    const rightBundle = spreads[restingRightIdx] || spreads[0]
    if (leftBundle) {
      leftPageMat.uniforms.uBackMap.value = leftBundle.leftTex
      leftPageMat.uniforms.uFrontMap.value = leftBundle.leftTex
    }
    if (rightBundle) {
      rightPageMat.uniforms.uFrontMap.value = rightBundle.rightTex
      rightPageMat.uniforms.uBackMap.value = rightBundle.rightTex
    }
  }, [spreads, restingLeftIdx, restingRightIdx, leftPageMat, rightPageMat])

  // GSAP Book Opening / Closing choreography
  useEffect(() => {
    const grp = bookGroupRef.current
    const coverPivot = frontCoverPivotRef.current
    if (!grp || !coverPivot) return

    gsap.killTweensOf([grp.position, grp.rotation, coverOpenRef.current])

    if (stage === 'loading') {
      // Open during loading mosaic dissolve (frame_021 -> frame_001)
      grp.position.set(0, 0, 0.06)
      grp.rotation.set(0, 0, 0)
      coverOpenRef.current.angle = Math.PI
      coverPivot.rotation.z = Math.PI
      coverPivot.position.y = BOOK_COVER_THICKNESS
      ;(window as unknown as { __BOOK_COVER_ANGLE__?: number }).__BOOK_COVER_ANGLE__ = Math.PI
    } else if (stage === 'closed') {
      const dur = reducedMotion ? 0.01 : 0.95
      gsap.to(grp.position, { x: -BOOK_PAGE_WIDTH * 0.5, y: 0, z: 0.24, duration: dur, ease: 'power3.inOut' })
      gsap.to(grp.rotation, { y: 0.065, duration: dur, ease: 'power3.inOut' })
      gsap.to(coverPivot.position, {
        y: BOOK_COVER_THICKNESS + BOOK_BLOCK_THICKNESS,
        duration: dur,
        ease: 'power3.inOut',
      })
      gsap.to(coverOpenRef.current, {
        angle: 0,
        duration: dur,
        ease: 'power3.inOut',
        onUpdate: () => {
          if (frontCoverPivotRef.current) frontCoverPivotRef.current.rotation.z = coverOpenRef.current.angle
          ;(window as unknown as { __BOOK_COVER_ANGLE__?: number }).__BOOK_COVER_ANGLE__ = coverOpenRef.current.angle
        },
        onComplete: () => {
          ;(window as unknown as { __BOOK_COVER_ANGLE__?: number }).__BOOK_COVER_ANGLE__ = 0
        },
      })
    } else if (stage === 'opening') {
      const dur = reducedMotion ? 0.01 : 1.18
      const tl = gsap.timeline({
        onComplete: () => {
          ;(window as unknown as { __BOOK_COVER_ANGLE__?: number }).__BOOK_COVER_ANGLE__ = Math.PI
          const target = useBookStore.getState().targetSpread
          if (target > 0) {
            setStage('flipping')
          } else {
            setStage('open')
          }
        },
      })
      tl.to(grp.position, { x: 0, y: 0, z: 0.06, duration: dur, ease: 'power3.inOut' }, 0)
      tl.to(grp.rotation, { y: 0, duration: dur, ease: 'power3.inOut' }, 0)
      tl.to(coverPivot.position, { y: BOOK_COVER_THICKNESS, duration: dur, ease: 'power3.inOut' }, 0)
      tl.to(
        coverOpenRef.current,
        {
          angle: Math.PI,
          duration: dur,
          ease: 'power3.inOut',
          onUpdate: () => {
            if (frontCoverPivotRef.current) frontCoverPivotRef.current.rotation.z = coverOpenRef.current.angle
            ;(window as unknown as { __BOOK_COVER_ANGLE__?: number }).__BOOK_COVER_ANGLE__ = coverOpenRef.current.angle
          },
        },
        0
      )
    } else if (stage === 'open' || stage === 'zoomed') {
      grp.position.set(0, 0, 0.06)
      grp.rotation.set(0, 0, 0)
      coverOpenRef.current.angle = Math.PI
      coverPivot.rotation.z = Math.PI
      coverPivot.position.y = BOOK_COVER_THICKNESS
      ;(window as unknown as { __BOOK_COVER_ANGLE__?: number }).__BOOK_COVER_ANGLE__ = Math.PI
    }
  }, [stage, reducedMotion, setStage])

  // Cascading & Single Page Flip Choreography
  useEffect(() => {
    if (stage !== 'flipping') return
    if (activeSpread === targetSpread) {
      setStage('open')
      return
    }

    const forward = targetSpread > activeSpread
    const diff = Math.abs(targetSpread - activeSpread)
    const count = Math.min(2, diff)

    // Build evenly stepped slots if jumping >4 spreads
    const slots: TurningSlot[] = []
    for (let i = 0; i < count; i++) {
      const sA = forward
        ? Math.round(activeSpread + (i * diff) / count)
        : Math.round(activeSpread - ((i + 1) * diff) / count)
      const sB = forward
        ? Math.min(targetSpread, Math.round(activeSpread + ((i + 1) * diff) / count))
        : Math.max(targetSpread, Math.round(activeSpread - (i * diff) / count))
      slots.push({
        id: i,
        frontSpread: Math.max(0, Math.min(TOTAL_SPREADS - 1, sA)),
        backSpread: Math.max(0, Math.min(TOTAL_SPREADS - 1, sB)),
        progress: forward ? 0 : 1,
        yOffset: 0.0028 * (count - i),
      })
    }

    // Ensure textures exist on-demand for all slots and target spread (even if idle streaming hasn't reached them yet)
    const ensureSpread = (idx: number): SpreadAssets | null => {
      if (spreadsRef.current[idx]) return spreadsRef.current[idx]
      const secondarySide = idx === 0 ? longSide : Math.min(longSide, 2048)
      const built = buildSpreadBundle(
        idx,
        secondarySide,
        maxAniso,
        imagesMap,
        useBookStore.getState().activeSkillCategory
      )
      gl.initTexture(built.leftTex)
      gl.initTexture(built.rightTex)
      spreadsRef.current[idx] = built
      setSpreads([...spreadsRef.current])
      return built
    }

    ensureSpread(activeSpread)
    ensureSpread(targetSpread)

    slots.forEach((sl, idx) => {
      const fBundle = ensureSpread(sl.frontSpread) || spreadsRef.current[0]
      const bBundle = ensureSpread(sl.backSpread) || spreadsRef.current[0]
      if (fBundle && bBundle) {
        turningMats[idx].uniforms.uFrontMap.value = fBundle.rightTex
        turningMats[idx].uniforms.uBackMap.value = bBundle.leftTex
        turningMats[idx].uniforms.uFlip.value = sl.progress
      }
    })

    if (forward) {
      setRestingRightIdx(targetSpread)
      setRestingLeftIdx(activeSpread)
    } else {
      setRestingLeftIdx(targetSpread)
      setRestingRightIdx(activeSpread)
    }

    turningProgressRef.current = slots.map((s) => s.progress)
    setTurningSlots(slots)

    const flipDur = diff > 1 ? 0.62 : 0.78
    const stagger = diff > 1 ? 0.13 : 0
    const tl = gsap.timeline({
      onComplete: () => {
        setRestingLeftIdx(targetSpread)
        setRestingRightIdx(targetSpread)
        setTurningSlots([])
        finishFlipTo(targetSpread)
      },
    })

        slots.forEach((sl, idx) => {
      const proxy = { p: sl.progress }
      const targetP = forward ? 1 : 0
      tl.to(
        proxy,
        {
          p: targetP,
          duration: flipDur,
          ease: 'power2.inOut',
          onUpdate: () => {
            turningProgressRef.current[idx] = proxy.p
            turningMats[idx].uniforms.uFlip.value = proxy.p
            ;(window as unknown as { __BOOK_FLIP_PROGRESS__?: number }).__BOOK_FLIP_PROGRESS__ = proxy.p
          },
        },
        idx * stagger
      )
    })

    return () => {
      tl.kill()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, activeSpread, targetSpread, turningMats, finishFlipTo, setStage])

  // Hover & Reveal shader animation loop
  const hoverStateRef = useRef({ targetIntensity: 0, curIntensity: 0, pageSide: 'left' as 'left' | 'right' })

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    leftPageMat.uniforms.uTime.value = t
    rightPageMat.uniforms.uTime.value = t

    // Smooth loading pixel-mosaic dissolve on Hero page
    const storeState = useBookStore.getState()
    const revealTarget = storeState.stage === 'loading' ? Math.max(0.05, storeState.loadProgress / 100) : 1.0
    const curReveal = rightPageMat.uniforms.uRevealProgress.value
    rightPageMat.uniforms.uRevealProgress.value = THREE.MathUtils.lerp(curReveal, revealTarget, Math.min(1, delta * 5.5))
    rightPageMat.uniforms.uUseReveal.value =
      storeState.activeSpread === 0 && (storeState.stage === 'loading' || rightPageMat.uniforms.uRevealProgress.value < 0.995)
        ? 1
        : 0

    if (counterMatRef.current) {
      const showCounter = storeState.stage === 'loading'
      counterMatRef.current.opacity = THREE.MathUtils.lerp(
        counterMatRef.current.opacity,
        showCounter ? 0.96 : 0,
        Math.min(1, delta * 8)
      )
    }

    // Hover mosaic FX animation
    const hovered = storeState.hoveredHotspot
    const isMosaicActive = Boolean(hovered?.isMosaic && storeState.stage !== 'flipping')
    hoverStateRef.current.targetIntensity = isMosaicActive ? 1 : 0
    if (hovered?.isMosaic) {
      hoverStateRef.current.pageSide = hovered.pageSide
      const targetMat = hovered.pageSide === 'left' ? leftPageMat : rightPageMat
      targetMat.uniforms.uHoverRect.value.set(
        hovered.uvRect[0],
        hovered.uvRect[1],
        hovered.uvRect[2],
        hovered.uvRect[3]
      )
      targetMat.uniforms.uHoverSide.value = hovered.pageSide === 'left' ? 1 : 0
    }
    hoverStateRef.current.curIntensity = THREE.MathUtils.lerp(
      hoverStateRef.current.curIntensity,
      hoverStateRef.current.targetIntensity,
      Math.min(1, delta * 12)
    )
    leftPageMat.uniforms.uHoverIntensity.value =
      hoverStateRef.current.pageSide === 'left' ? hoverStateRef.current.curIntensity : 0
    rightPageMat.uniforms.uHoverIntensity.value =
      hoverStateRef.current.pageSide === 'right' ? hoverStateRef.current.curIntensity : 0
  })

  // Hotspot hit-testing helper
  const findHotspotAtUv = (side: 'left' | 'right', uv: THREE.Vector2): PageHotspot | null => {
    const bundle = spreadsRef.current[activeSpread]
    if (!bundle) return null
    const list = side === 'left' ? bundle.leftHotspots : bundle.rightHotspots
    for (const hs of list) {
      const [u0, v0, u1, v1] = hs.uvRect
      if (uv.x >= u0 && uv.x <= u1 && uv.y >= v0 && uv.y <= v1) {
        return hs
      }
    }
    return null
  }

  const handleHotspotAction = (hs: PageHotspot) => {
    const act = hs.action
    if (act.type === 'jump') {
      jumpToSpread(act.spread)
    } else if (act.type === 'link') {
      if (act.download) {
        const a = document.createElement('a')
        a.href = act.url
        a.download = act.download
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
      } else if (act.url.startsWith('mailto:') || act.url.startsWith('tel:')) {
        window.location.href = act.url
      } else {
        window.open(act.url, '_blank', 'noopener,noreferrer')
      }
    } else if (act.type === 'contact') {
      setContactOpen(true)
    } else if (act.type === 'project') {
      const found = projects.find((p) => p.name === act.projectName)
      if (found) setActiveProject(found)
    } else if (act.type === 'skillCategory') {
      setActiveSkillCategory(act.category)
    } else if (act.type === 'zoom') {
      zoomIn(act.side)
    }
  }

  const handlePagePointerMove = (side: 'left' | 'right') => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const st = useBookStore.getState()
    if (st.stage === 'closed' || st.stage === 'loading' || st.stage === 'opening' || st.stage === 'flipping') return
    if (!e.uv) return

    const hs = findHotspotAtUv(side, e.uv)
    if (hs) {
      setHoveredHotspot(hs)
      setCursor(hs.cursorKind || 'link', hs.label)
      return
    }
    setHoveredHotspot(null)

    if (st.stage === 'open') {
      // Edge zones suggest Flip; interior suggests View (Zoom)
      if (side === 'right' && e.uv.x > 0.86 && st.activeSpread < TOTAL_SPREADS - 1) {
        setCursor('flip', 'Next')
      } else if (side === 'left' && e.uv.x < 0.14 && st.activeSpread > 0) {
        setCursor('flip', 'Prev')
      } else {
        setCursor('view', 'View')
      }
    } else if (st.stage === 'zoomed') {
      setCursor('default', '')
    }
  }

  const handlePageClick = (side: 'left' | 'right') => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    const st = useBookStore.getState()
    if (st.stage === 'closed') {
      openBook()
      return
    }
    if (st.stage !== 'open' && st.stage !== 'zoomed') return
    if (!e.uv) return

    const hs = findHotspotAtUv(side, e.uv)
    if (hs && hs.action.type !== 'mosaicOnly') {
      handleHotspotAction(hs)
      return
    }

    if (st.stage === 'open') {
      if (side === 'right' && e.uv.x > 0.86 && st.activeSpread < TOTAL_SPREADS - 1) {
        nextSpread()
      } else if (side === 'left' && e.uv.x < 0.14 && st.activeSpread > 0) {
        prevSpread()
      } else {
        zoomIn(side)
      }
    }
  }

  const clearHover = () => {
    setHoveredHotspot(null)
    if (useBookStore.getState().stage === 'open') {
      setCursor('default', '')
    }
  }

  // Dynamic stack heights for left & right page blocks
  const visualFrac = activeSpread / Math.max(1, TOTAL_SPREADS - 1)
  const rightStackH = Math.max(0.022, BOOK_BLOCK_THICKNESS * (1 - visualFrac * 0.78))
  const leftStackH = activeSpread === 0 ? 0.004 : Math.max(0.022, BOOK_BLOCK_THICKNESS * (0.12 + visualFrac * 0.76))
  const boardW = BOOK_PAGE_WIDTH + BOOK_COVER_OVERHANG
  const boardH = BOOK_PAGE_HEIGHT + BOOK_COVER_OVERHANG * 2

  return (
    <group ref={bookGroupRef} position={[0, 0, 0.06]}>
      {/* RIGHT COVER BOARD (Back cover lying flat on desk) */}
      <mesh
        geometry={boardGeo}
        position={[0, 0, 0]}
        castShadow
        receiveShadow
        onPointerOver={(e) => {
          e.stopPropagation()
          if (stage === 'closed') setCursor('open', 'Open')
        }}
        onClick={(e) => {
          e.stopPropagation()
          if (stage === 'closed') openBook()
        }}
      >
        <meshPhysicalMaterial
          color="#161619"
          normalMap={bookMaps.coverNormal}
          normalScale={new THREE.Vector2(0.45, 0.45)}
          roughnessMap={bookMaps.coverRoughness}
          roughness={0.72}
          sheen={0.35}
          sheenRoughness={0.8}
          sheenColor="#2e2e36"
        />
      </mesh>

      {/* SPINE CLOTH BRIDGE */}
      <mesh position={[0, BOOK_COVER_THICKNESS * 0.38, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.55]} castShadow receiveShadow>
        <cylinderGeometry args={[0.042, 0.042, boardH, 24, 1, false, 0, Math.PI]} />
        <meshStandardMaterial
          color="#121215"
          normalMap={bookMaps.coverNormal}
          roughnessMap={bookMaps.coverRoughness}
          roughness={0.78}
        />
      </mesh>

      {/* FRONT / LEFT COVER PIVOT (Rotates around spine x = 0) */}
      <group
        ref={frontCoverPivotRef}
        position={[0, BOOK_COVER_THICKNESS + 0.002, 0]}
        onPointerOver={(e) => {
          e.stopPropagation()
          if (stage === 'closed') setCursor('open', 'Open')
        }}
        onPointerOut={() => {
          if (stage === 'closed') setCursor('default', '')
        }}
        onClick={(e) => {
          e.stopPropagation()
          if (stage === 'closed') openBook()
        }}
      >
        {/* Beveled hardcover board */}
        <mesh geometry={boardGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#151518"
            normalMap={bookMaps.coverNormal}
            normalScale={new THREE.Vector2(0.42, 0.42)}
            roughnessMap={bookMaps.coverRoughness}
            roughness={0.72}
            sheen={0.35}
            sheenRoughness={0.75}
            sheenColor="#32323a"
          />
        </mesh>
        {/* Crisp Front Cover Artwork Plane (exact [0,1] UVs facing +Y when closed) */}
        <mesh
          position={[boardW / 2, BOOK_COVER_THICKNESS + 0.007, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          castShadow
          receiveShadow
        >
          <planeGeometry args={[boardW - 0.03, boardH - 0.03]} />
          <meshPhysicalMaterial
            map={coverFrontTex}
            normalMap={bookMaps.coverNormal}
            normalScale={new THREE.Vector2(0.35, 0.35)}
            roughnessMap={bookMaps.coverRoughness}
            roughness={0.68}
            sheen={0.35}
            sheenRoughness={0.75}
            sheenColor="#32323a"
          />
        </mesh>
        {/* Inner cover liner visible on left when open */}
        <mesh
          position={[boardW / 2, -0.007, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[boardW - 0.03, boardH - 0.03]} />
          <meshStandardMaterial map={coverInsideTex} roughness={0.85} />
        </mesh>
      </group>

      {/* RIGHT PAGE BLOCK STACK (Visible paper layers + blue/cyan edge tint) */}
      <mesh
        position={[BOOK_PAGE_WIDTH / 2, BOOK_COVER_THICKNESS + rightStackH / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[BOOK_PAGE_WIDTH - 0.008, rightStackH, BOOK_PAGE_HEIGHT - 0.008]} />
        <meshStandardMaterial
          map={bookMaps.pageblockAlbedo}
          normalMap={bookMaps.pageblockNormal}
          normalScale={new THREE.Vector2(0.5, 0.5)}
          roughness={0.78}
        />
      </mesh>

      {/* LEFT PAGE BLOCK STACK (Only visible when book is open) */}
      {stage !== 'closed' && (
        <mesh
          position={[-BOOK_PAGE_WIDTH / 2, BOOK_COVER_THICKNESS + 0.012 + leftStackH / 2, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[BOOK_PAGE_WIDTH - 0.008, leftStackH, BOOK_PAGE_HEIGHT - 0.008]} />
          <meshStandardMaterial
            map={bookMaps.pageblockAlbedo}
            normalMap={bookMaps.pageblockNormal}
            normalScale={new THREE.Vector2(0.5, 0.5)}
            roughness={0.78}
          />
        </mesh>
      )}

      {/* STATIC LEFT PAGE (Visible when open or loading, cleanly above open cover bevel) */}
      {stage !== 'closed' && (
        <mesh
          geometry={pageGeo}
          material={leftPageMat.material}
          customDepthMaterial={leftPageMat.depthMaterial}
          position={[0, BOOK_COVER_THICKNESS + 0.014 + leftStackH, 0]}
          castShadow
          receiveShadow
          onPointerMove={handlePagePointerMove('left')}
          onPointerOut={clearHover}
          onClick={handlePageClick('left')}
        />
      )}

      {/* STATIC RIGHT PAGE (Visible when open or loading) */}
      {stage !== 'closed' && (
        <mesh
          geometry={pageGeo}
          material={rightPageMat.material}
          customDepthMaterial={rightPageMat.depthMaterial}
          position={[0, BOOK_COVER_THICKNESS + rightStackH + 0.003, 0]}
          castShadow
          receiveShadow
          onPointerMove={handlePagePointerMove('right')}
          onPointerOut={clearHover}
          onClick={handlePageClick('right')}
        />
      )}

      {/* LOADING PERCENTAGE COUNTER ON BOTTOM-RIGHT OF RIGHT PAGE */}
      {stage === 'loading' && (
        <mesh
          position={[BOOK_PAGE_WIDTH * 0.8, BOOK_COVER_THICKNESS + rightStackH + 0.008, BOOK_PAGE_HEIGHT * 0.34]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[0.68, 0.34]} />
          <meshBasicMaterial ref={counterMatRef} map={counterTex} transparent opacity={0.96} depthWrite={false} />
        </mesh>
      )}

      {/* CASCADING TURNING PAGES (64x64 subdivided meshes) */}
      {turningMats.map((tm, idx) => {
        const slot = turningSlots[idx]
        const active = Boolean(slot)
        return (
          <mesh
            key={idx}
            ref={(el) => {
              turningRefs.current[idx] = el
            }}
            visible={active}
            frustumCulled={false}
            geometry={pageGeo}
            material={tm.material}
            customDepthMaterial={tm.depthMaterial}
            position={[
              0,
              BOOK_COVER_THICKNESS + 0.015 + Math.max(leftStackH, rightStackH) + (slot ? slot.yOffset : 0),
              0,
            ]}
            castShadow
            receiveShadow
          />
        )
      })}
    </group>
  )
}
