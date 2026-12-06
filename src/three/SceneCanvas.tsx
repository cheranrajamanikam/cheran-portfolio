import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import {
  Bloom,
  ChromaticAberration,
  DepthOfField,
  EffectComposer,
  N8AO,
  Noise,
  SMAA,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing'
import { BlendFunction, ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import { useDrag } from '@use-gesture/react'
import { DeskProps } from './DeskProps'
import { BookModel } from './BookModel'
import { CameraRig } from './CameraRig'
import { useBookStore } from '../store/bookStore'
import { computeDesktopBufferDpr, getQualityConfig, hasQualityOverride } from '../utils/quality'

interface LoadedSceneAssets {
  hdr: THREE.DataTexture | null
  deskAlbedo: THREE.Texture
  deskNormal: THREE.Texture
  deskRoughness: THREE.Texture
  deskAo: THREE.Texture
  coverAlbedo: THREE.Texture
  coverNormal: THREE.Texture
  coverRoughness: THREE.Texture
  paperNormal: THREE.Texture
  paperRoughness: THREE.Texture
  pageblockAlbedo: THREE.Texture
  pageblockNormal: THREE.Texture
  metalNormal: THREE.Texture
  metalRoughness: THREE.Texture
}

function loadTextureAsync(loader: THREE.TextureLoader, url: string, srgb: boolean): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (tex) => {
        tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
        tex.minFilter = THREE.LinearMipmapLinearFilter
        tex.magFilter = THREE.LinearFilter
        tex.generateMipmaps = true
        resolve(tex)
      },
      undefined,
      (err) => reject(err)
    )
  })
}

function PerformanceAndEnvironment({ assets }: { assets: LoadedSceneAssets }) {
  const { gl, scene } = useThree()
  const setPerf = useBookStore((s) => s.setPerf)
  const setAdaptiveDowngradeLevel = useBookStore((s) => s.setAdaptiveDowngradeLevel)

  useEffect(() => {
    if (assets.hdr) {
      const pmrem = new THREE.PMREMGenerator(gl)
      pmrem.compileEquirectangularShader()
      const envRT = pmrem.fromEquirectangular(assets.hdr)
      scene.environment = envRT.texture
      scene.environmentIntensity = 0.68
      return () => {
        scene.environment = null
        envRT.dispose()
        pmrem.dispose()
      }
    }
  }, [assets.hdr, gl, scene])

  // Adaptive frame-time safety net + live metrics telemetry
  const samplesRef = useRef<number[]>([])
  const slowMsAccumRef = useRef(0)
  const lastReportRef = useRef(0)

  useFrame((_, delta) => {
    const dtMs = Math.min(100, delta * 1000)
    samplesRef.current.push(dtMs)
    if (samplesRef.current.length > 180) samplesRef.current.shift()

    const st = useBookStore.getState()
    if (!hasQualityOverride() && dtMs > 20 && st.stage !== 'loading') {
      slowMsAccumRef.current += dtMs
      if (slowMsAccumRef.current > 3200 && st.adaptiveDowngradeLevel < 3) {
        setAdaptiveDowngradeLevel(st.adaptiveDowngradeLevel + 1)
        slowMsAccumRef.current = 0
      }
    } else {
      slowMsAccumRef.current = Math.max(0, slowMsAccumRef.current - dtMs * 0.5)
    }

    const now = performance.now()
    if (now - lastReportRef.current > 400 && samplesRef.current.length >= 10) {
      lastReportRef.current = now
      const sorted = [...samplesRef.current].sort((a, b) => a - b)
      const avg = sorted.reduce((acc, v) => acc + v, 0) / sorted.length
      const p99 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.99))]
      const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory

      // Count actual scene meshes & triangles (since EffectComposer resets gl.info on final quad pass)
      let meshCount = 0
      let triCount = 0
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh && obj.visible) {
          meshCount += 1
          const geo = (obj as THREE.Mesh).geometry
          if (geo) {
            triCount += geo.index ? Math.round(geo.index.count / 3) : Math.round((geo.attributes.position?.count || 0) / 3)
          }
        }
      })

      setPerf({
        fps: Math.round(1000 / Math.max(1, avg)),
        frameTimeMs: Number(avg.toFixed(2)),
        p99FrameTimeMs: Number(p99.toFixed(2)),
        drawCalls: meshCount,
        triangles: triCount,
        textures: gl.info.memory.textures,
        geometries: gl.info.memory.geometries,
        jsHeapMB: mem ? Math.round(mem.usedJSHeapSize / (1024 * 1024)) : 0,
      })
    }
  })

  return null
}

function PostFXPipeline() {
  const stage = useBookStore((s) => s.stage)
  const qualityTier = useBookStore((s) => s.qualityTier)
  const adaptiveLevel = useBookStore((s) => s.adaptiveDowngradeLevel)
  const reducedMotion = useBookStore((s) => s.reducedMotion)
  const cfg = getQualityConfig(qualityTier, adaptiveLevel)

  const chromOffset = useMemo(
    () => (stage === 'flipping' && !reducedMotion ? new THREE.Vector2(0.00055, 0.00035) : new THREE.Vector2(0, 0)),
    [stage, reducedMotion]
  )

  const enableDofNow = cfg.enableDOF && stage !== 'zoomed' && !reducedMotion

  return (
    <EffectComposer multisampling={cfg.msaaSamples} frameBufferType={THREE.HalfFloatType}>
      <>
        {cfg.enableAO ? <N8AO aoRadius={0.42} intensity={1.35} distanceFalloff={0.8} quality="medium" /> : <></>}
        {enableDofNow ? <DepthOfField focusDistance={0.014} focalLength={0.05} bokehScale={1.45} /> : <></>}
        {cfg.enableBloom ? <Bloom mipmapBlur luminanceThreshold={1.12} intensity={0.22} radius={0.62} /> : <></>}
        {cfg.enableChromatic ? (
          <ChromaticAberration offset={chromOffset} radialModulation={false} modulationOffset={0.15} />
        ) : (
          <></>
        )}
        <Vignette offset={0.26} darkness={0.78} blendFunction={BlendFunction.NORMAL} />
        {cfg.enableNoise ? <Noise opacity={0.022} blendFunction={BlendFunction.OVERLAY} /> : <></>}
        {cfg.enableSMAA ? <SMAA /> : <></>}
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </>
    </EffectComposer>
  )
}

function SceneContent({ assets }: { assets: LoadedSceneAssets }) {
  const qualityTier = useBookStore((s) => s.qualityTier)
  const adaptiveLevel = useBookStore((s) => s.adaptiveDowngradeLevel)
  const reducedMotion = useBookStore((s) => s.reducedMotion)
  const cfg = getQualityConfig(qualityTier, adaptiveLevel)

  const spotRef = useRef<THREE.SpotLight>(null)
  const spotTarget = useMemo(() => new THREE.Object3D(), [])

  useEffect(() => {
    spotTarget.position.set(0, 0, 0.08)
    if (spotRef.current) {
      spotRef.current.target = spotTarget
    }
  }, [spotTarget])

  return (
    <>
      <color attach="background" args={['#050506']} />
      <fog attach="fog" args={['#050506', 6.5, 13.5]} />

      <PerformanceAndEnvironment assets={assets} />
      <CameraRig />

      <primitive object={spotTarget} />
      {/* Primary soft studio spotlight creating the desk light pool */}
      <spotLight
        ref={spotRef}
        position={[0.1, 5.2, 1.95]}
        angle={0.58}
        penumbra={0.86}
        intensity={52}
        decay={1.8}
        color="#fff9f1"
        castShadow
        shadow-mapSize={[cfg.shadowMapSize, cfg.shadowMapSize]}
        shadow-camera-near={1.0}
        shadow-camera-far={10.5}
        shadow-bias={-0.00018}
        shadow-normalBias={0.018}
        shadow-radius={3.2}
      />
      {/* Subtle cool studio rim light */}
      <directionalLight position={[-3.2, 2.2, -2.6]} intensity={0.42} color="#b7d2ff" />
      <ambientLight intensity={0.06} />

      <DeskProps
        deskMaps={{
          albedo: assets.deskAlbedo,
          normal: assets.deskNormal,
          roughness: assets.deskRoughness,
          ao: assets.deskAo,
        }}
        metalMaps={{
          normal: assets.metalNormal,
          roughness: assets.metalRoughness,
        }}
        reducedMotion={reducedMotion}
      />

      <BookModel
        bookMaps={{
          coverAlbedo: assets.coverAlbedo,
          coverNormal: assets.coverNormal,
          coverRoughness: assets.coverRoughness,
          paperNormal: assets.paperNormal,
          paperRoughness: assets.paperRoughness,
          pageblockAlbedo: assets.pageblockAlbedo,
          pageblockNormal: assets.pageblockNormal,
        }}
      />

      {/* Contact grounding shadows */}
      <ContactShadows position={[0, 0.002, 0.08]} opacity={0.46} scale={8.5} blur={1.8} far={1.5} frames={1} />

      <PostFXPipeline />
    </>
  )
}

export function SceneCanvas() {
  const stage = useBookStore((s) => s.stage)
  const nextSpread = useBookStore((s) => s.nextSpread)
  const prevSpread = useBookStore((s) => s.prevSpread)
  const openBook = useBookStore((s) => s.openBook)
  const setContextLost = useBookStore((s) => s.setContextLost)
  const setAssetError = useBookStore((s) => s.setAssetError)
  const setLoadProgress = useBookStore((s) => s.setLoadProgress)

  const [assets, setAssets] = useState<LoadedSceneAssets | null>(null)
  const [dpr, setDpr] = useState(() => computeDesktopBufferDpr())

  useEffect(() => {
    const updateDpr = () => setDpr(computeDesktopBufferDpr())
    window.addEventListener('resize', updateDpr)
    return () => window.removeEventListener('resize', updateDpr)
  }, [])

  useEffect(() => {
    let cancelled = false
    async function loadAllPBR() {
      const texLoader = new THREE.TextureLoader()
      const hdrLoader = new HDRLoader()
      try {
        const hdrPromise = new Promise<THREE.DataTexture | null>((resolve) => {
          hdrLoader.load(
            '/assets/hdri/studio-desk-2k.hdr',
            (t) => resolve(t),
            undefined,
            () => resolve(null)
          )
        })

        const [
          hdr,
          deskAlbedo,
          deskNormal,
          deskRoughness,
          deskAo,
          coverAlbedo,
          coverNormal,
          coverRoughness,
          paperNormal,
          paperRoughness,
          pageblockAlbedo,
          pageblockNormal,
          metalNormal,
          metalRoughness,
        ] = await Promise.all([
          hdrPromise,
          loadTextureAsync(texLoader, '/assets/textures/desk-4k-albedo.webp', true),
          loadTextureAsync(texLoader, '/assets/textures/desk-4k-normal.webp', false),
          loadTextureAsync(texLoader, '/assets/textures/desk-4k-roughness.webp', false),
          loadTextureAsync(texLoader, '/assets/textures/desk-4k-ao.webp', false),
          loadTextureAsync(texLoader, '/assets/textures/cover-2k-albedo.webp', true),
          loadTextureAsync(texLoader, '/assets/textures/cover-2k-normal.webp', false),
          loadTextureAsync(texLoader, '/assets/textures/cover-2k-roughness.webp', false),
          loadTextureAsync(texLoader, '/assets/textures/paper-2k-normal.webp', false),
          loadTextureAsync(texLoader, '/assets/textures/paper-2k-roughness.webp', false),
          loadTextureAsync(texLoader, '/assets/textures/pageblock-2k-albedo.webp', true),
          loadTextureAsync(texLoader, '/assets/textures/pageblock-2k-normal.webp', false),
          loadTextureAsync(texLoader, '/assets/textures/metal-1k-normal.webp', false),
          loadTextureAsync(texLoader, '/assets/textures/metal-1k-roughness.webp', false),
        ])

        if (cancelled) return
        setLoadProgress(22)
        setAssets({
          hdr,
          deskAlbedo,
          deskNormal,
          deskRoughness,
          deskAo,
          coverAlbedo,
          coverNormal,
          coverRoughness,
          paperNormal,
          paperRoughness,
          pageblockAlbedo,
          pageblockNormal,
          metalNormal,
          metalRoughness,
        })
      } catch (err) {
        if (!cancelled) {
          setAssetError(err instanceof Error ? err.message : 'Failed to load 3D assets')
        }
      }
    }

    loadAllPBR()
    return () => {
      cancelled = true
    }
  }, [setAssetError, setLoadProgress])

  // Dispose loaded PBR textures on unmount
  useEffect(() => {
    return () => {
      if (!assets) return
      assets.hdr?.dispose()
      assets.deskAlbedo.dispose()
      assets.deskNormal.dispose()
      assets.deskRoughness.dispose()
      assets.deskAo.dispose()
      assets.coverAlbedo.dispose()
      assets.coverNormal.dispose()
      assets.coverRoughness.dispose()
      assets.paperNormal.dispose()
      assets.paperRoughness.dispose()
      assets.pageblockAlbedo.dispose()
      assets.pageblockNormal.dispose()
      assets.metalNormal.dispose()
      assets.metalRoughness.dispose()
    }
  }, [assets])

  // Drag / swipe gesture to flip pages or open cover
  const bindDrag = useDrag(
    ({ last, movement: [mx], velocity: [vx], direction: [dx] }) => {
      if (!last) return
      if (Math.abs(mx) > 55 || (vx > 0.35 && Math.abs(mx) > 20)) {
        if (stage === 'closed' && dx < 0) {
          openBook()
        } else if (stage === 'open') {
          if (dx < 0) nextSpread()
          else prevSpread()
        }
      }
    },
    { filterTaps: true }
  )

  return (
    <div {...bindDrag()} className="fixed inset-0 z-0 touch-none select-none bg-[#050506]">
      {assets && (
        <Canvas
          shadows
          dpr={dpr}
          camera={{ position: [0, 3.84, 1.78], fov: 38, near: 0.1, far: 30 }}
          gl={{
            antialias: false,
            powerPreference: 'high-performance',
            toneMapping: THREE.NoToneMapping,
            stencil: false,
          }}
          onCreated={({ gl }) => {
            const maxRb = gl.capabilities.maxTextures ? 8192 : 4096
            const clamped = computeDesktopBufferDpr(
              gl.getContext().getParameter(gl.getContext().MAX_RENDERBUFFER_SIZE) || maxRb,
              gl.capabilities.maxTextureSize || 8192
            )
            setDpr(clamped)
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault()
              setContextLost(true)
            })
            gl.domElement.addEventListener('webglcontextrestored', () => {
              setContextLost(false)
            })
          }}
        >
          <Suspense fallback={null}>
            <SceneContent assets={assets} />
          </Suspense>
        </Canvas>
      )}
    </div>
  )
}
