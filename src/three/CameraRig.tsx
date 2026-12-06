import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { BOOK_PAGE_WIDTH } from './pageShader'
import { useBookStore } from '../store/bookStore'

export function CameraRig() {
  const { camera, size } = useThree()
  const stage = useBookStore((s) => s.stage)
  const zoomSide = useBookStore((s) => s.zoomSide)
  const activeSpread = useBookStore((s) => s.activeSpread)
  const isMobile = useBookStore((s) => s.isMobile)
  const reducedMotion = useBookStore((s) => s.reducedMotion)

  const lookAtTarget = useRef(new THREE.Vector3(0, 0.06, 0.04))
  const pointerOffset = useRef({ x: 0, y: 0 })
  const basePos = useRef(new THREE.Vector3(0, 3.82, 1.78))

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerOffset.current.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2
      pointerOffset.current.y = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height)
    const portrait = aspect < 1.05 || isMobile
    const dur = reducedMotion ? 0.01 : stage === 'opening' ? 1.18 : 0.88
    const ease = 'power3.inOut'

    let tx = 0
    let ty = 3.82
    let tz = 1.78
    let lx = 0
    let ly = 0.06
    let lz = 0.04

    if (stage === 'closed') {
      if (portrait) {
        tx = 0
        ty = 6.45
        tz = 2.75
        lx = 0
        ly = 0.05
        lz = -0.55
      } else {
        tx = 0
        ty = 4.72
        tz = 2.36
        lx = 0
        ly = 0.05
        lz = -0.22
      }
    } else if (stage === 'zoomed') {
      if (zoomSide === 'left') {
        tx = -BOOK_PAGE_WIDTH * 0.5
        ty = portrait ? 3.2 : 2.18
        tz = 0.16
        lx = -BOOK_PAGE_WIDTH * 0.5
        ly = 0.12
        lz = 0.06
      } else if (zoomSide === 'right') {
        tx = BOOK_PAGE_WIDTH * 0.5
        ty = portrait ? 3.2 : 2.18
        tz = 0.16
        lx = BOOK_PAGE_WIDTH * 0.5
        ly = 0.12
        lz = 0.06
      } else {
        tx = 0
        ty = portrait ? 4.4 : 3.16
        tz = 0.2
        lx = 0
        ly = 0.12
        lz = 0.06
      }
    } else {
      // loading, opening, open, flipping
      if (portrait) {
        // Focus cleanly on active single page in portrait
        const sideX = zoomSide === 'left' ? -BOOK_PAGE_WIDTH * 0.5 : BOOK_PAGE_WIDTH * 0.5
        tx = sideX
        ty = 3.65
        tz = 1.28
        lx = sideX
        ly = 0.08
        lz = 0.05
      } else {
        // Ultrawide vs 16:9 adjustment so open spread fills ~80-84% width
        const wideScale = aspect > 2.0 ? 0.94 : aspect < 1.5 ? 1.12 : 1.0
        // Subtle breathing shift per spread so camera feels alive after flips
        const microShift = (activeSpread % 2 === 0 ? -1 : 1) * 0.03
        tx = microShift
        ty = 3.84 * wideScale
        tz = 1.78 * wideScale
        lx = microShift * 0.5
        ly = 0.06
        lz = 0.04
      }
    }

    gsap.killTweensOf([basePos.current, lookAtTarget.current])
    gsap.to(basePos.current, { x: tx, y: ty, z: tz, duration: dur, ease })
    gsap.to(lookAtTarget.current, { x: lx, y: ly, z: lz, duration: dur, ease })
  }, [stage, zoomSide, activeSpread, size.width, size.height, isMobile, reducedMotion])

  useFrame((_, delta) => {
    const allowParallax = !reducedMotion && (stage === 'closed' || stage === 'open')
    const px = allowParallax ? pointerOffset.current.x * 0.075 : 0
    const py = allowParallax ? pointerOffset.current.y * 0.05 : 0

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, basePos.current.x + px, Math.min(1, delta * 7))
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, basePos.current.y, Math.min(1, delta * 7))
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, basePos.current.z + py, Math.min(1, delta * 7))
    camera.lookAt(lookAtTarget.current)
    ;(window as unknown as { __BOOK_CAMERA_Y__?: number }).__BOOK_CAMERA_Y__ = camera.position.y
  })

  return null
}
