import { lazy, Suspense, useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import gsap from 'gsap'
import { BookOverlay } from './components/BookOverlay'
import { BookCursor } from './components/BookCursor'
import { ContactDrawer, ProjectDetailModal } from './components/ContactDrawer'
import { SemanticMirror } from './components/SemanticMirror'
import { FallbackPortfolio } from './components/FallbackPortfolio'
import { ErrorBoundary } from './components/ErrorBoundary'
import { useBookStore } from './store/bookStore'
import { checkWebGL2Support } from './utils/quality'

const SceneCanvas = lazy(() => import('./three/SceneCanvas').then((m) => ({ default: m.SceneCanvas })))

export default function App() {
  const webglSupported = useBookStore((s) => s.webglSupported)
  const contextLost = useBookStore((s) => s.contextLost)
  const assetError = useBookStore((s) => s.assetError)
  const setWebglSupported = useBookStore((s) => s.setWebglSupported)
  const setIsMobile = useBookStore((s) => s.setIsMobile)
  const setReducedMotion = useBookStore((s) => s.setReducedMotion)

  useEffect(() => {
    setWebglSupported(checkWebGL2Support())

    const onResize = () => setIsMobile(window.innerWidth < 768)
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMotion = () => setReducedMotion(mq.matches)

    window.addEventListener('resize', onResize)
    mq.addEventListener('change', onMotion)

    ;(window as unknown as { __BOOK_DEBUG__: unknown }).__BOOK_DEBUG__ = {
      getState: () => useBookStore.getState(),
      openBook: () => useBookStore.getState().openBook(),
      closeBook: () => useBookStore.getState().closeBook(),
      jumpToSpread: (i: number) => useBookStore.getState().jumpToSpread(i),
      zoomIn: (side: 'spread' | 'left' | 'right' = 'spread') => useBookStore.getState().zoomIn(side),
      zoomOut: () => useBookStore.getState().zoomOut(),
      setTimeScale: (s: number) => gsap.globalTimeline.timeScale(s),
      pauseTimeline: (p: boolean) => (p ? gsap.globalTimeline.pause() : gsap.globalTimeline.resume()),
      triggerHoverMosaic: (active: boolean) => {
        if (active) {
          useBookStore.getState().setHoveredHotspot({
            id: 'debug-mosaic',
            pageSide: 'left',
            uvRect: [0.06, 0.56, 0.58, 0.85],
            label: 'Read',
            isMosaic: true,
            cursorKind: 'mosaic',
            action: { type: 'mosaicOnly' },
          })
          useBookStore.getState().setCursor('mosaic', 'Read')
        } else {
          useBookStore.getState().setHoveredHotspot(null)
          useBookStore.getState().setCursor('default', '')
        }
      },
    }

    return () => {
      window.removeEventListener('resize', onResize)
      mq.removeEventListener('change', onMotion)
    }
  }, [setWebglSupported, setIsMobile, setReducedMotion])

  if (!webglSupported || contextLost || assetError) {
    return (
      <FallbackPortfolio
        reason={!webglSupported ? 'WebGL2 unsupported' : contextLost ? 'WebGL context lost' : assetError || undefined}
      />
    )
  }

  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <div className="relative h-full w-full overflow-hidden bg-[#050506]">
          <Suspense fallback={<div className="fixed inset-0 bg-[#050506]" />}>
            <SceneCanvas />
          </Suspense>
          <BookOverlay />
          <BookCursor />
          <ContactDrawer />
          <ProjectDetailModal />
          <SemanticMirror />
        </div>
      </ErrorBoundary>
    </MotionConfig>
  )
}
