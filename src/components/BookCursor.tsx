import { useEffect, useRef, useState } from 'react'
import { useBookStore } from '../store/bookStore'

export function BookCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLDivElement>(null)
  const cursorState = useBookStore((s) => s.cursor)
  const reducedMotion = useBookStore((s) => s.reducedMotion)

  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches
    if (!fine || reducedMotion) {
      document.body.classList.remove('custom-cursor-active')
      setEnabled(false)
      return
    }
    setEnabled(true)
    document.body.classList.add('custom-cursor-active')
    return () => {
      document.body.classList.remove('custom-cursor-active')
    }
  }, [reducedMotion])

  useEffect(() => {
    if (!enabled) return

    const pos = { tx: -120, ty: -120, rx: -120, ry: -120, dx: -120, dy: -120 }
    let rafId = 0
    let isVis = false

    const setCursorFromDom = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return
      const interactive = target.closest('[data-cursor-label], a, button, input, textarea, [role="button"]')
      if (interactive instanceof HTMLElement) {
        const customLabel = interactive.getAttribute('data-cursor-label')
        const customMode = interactive.getAttribute('data-cursor-mode') as 'link' | 'view' | 'back' | 'open' | 'flip' | null
        useBookStore.getState().setCursor(customMode || 'link', customLabel || '')
      } else if (!target.closest('canvas')) {
        useBookStore.getState().setCursor('default', '')
      }
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        if (isVis) {
          isVis = false
          setVisible(false)
        }
        return
      }
      pos.tx = e.clientX
      pos.ty = e.clientY
      if (!isVis) {
        pos.rx = e.clientX
        pos.ry = e.clientY
        pos.dx = e.clientX
        pos.dy = e.clientY
        isVis = true
        setVisible(true)
      }
      setCursorFromDom(e.target)
    }

    const onLeave = () => {
      isVis = false
      setVisible(false)
    }

    const onEnter = () => {
      isVis = true
      setVisible(true)
    }

    const loop = () => {
      pos.dx += (pos.tx - pos.dx) * 0.45
      pos.dy += (pos.ty - pos.dy) * 0.45
      pos.rx += (pos.tx - pos.rx) * 0.16
      pos.ry += (pos.ty - pos.ry) * 0.16

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.dx}px, ${pos.dy}px, 0) translate(-50%, -50%)`
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${pos.rx}px, ${pos.ry}px, 0) translate(-50%, -50%)`
      }
      if (labelRef.current) {
        labelRef.current.style.transform = `translate3d(${pos.rx}px, ${pos.ry}px, 0) translate(-50%, -50%)`
      }
      rafId = requestAnimationFrame(loop)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    document.addEventListener('mouseenter', onEnter)
    window.addEventListener('blur', onLeave)
    rafId = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('mouseenter', onEnter)
      window.removeEventListener('blur', onLeave)
    }
  }, [enabled])

  if (!enabled) return null

  const { mode, label } = cursorState
  const hasLabel = Boolean(label) && mode !== 'default'
  const isMosaic = mode === 'mosaic'

  const ringSize = isMosaic ? 54 : hasLabel ? 56 : mode === 'link' ? 42 : 30

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[120] transition-opacity duration-150"
      style={{ opacity: visible ? 1 : 0 }}
    >
      {/* Central crisp dot (mix-blend-difference for dark & light contrast) */}
      <div
        ref={dotRef}
        className="fixed left-0 top-0 rounded-full bg-white mix-blend-difference transition-[width,height,opacity] duration-150"
        style={{
          width: hasLabel || isMosaic ? 6 : 7,
          height: hasLabel || isMosaic ? 6 : 7,
          opacity: hasLabel && !isMosaic ? 0 : 1,
        }}
      />

      {/* Trailing outer ring */}
      <div
        ref={ringRef}
        className="fixed left-0 top-0 rounded-full transition-[width,height,border-color,background-color] duration-200 ease-out"
        style={{
          width: ringSize,
          height: ringSize,
          border: isMosaic ? '1.5px solid rgba(255, 118, 36, 0.92)' : '1.5px solid rgba(255,255,255,0.85)',
          mixBlendMode: isMosaic || hasLabel ? 'normal' : 'difference',
          backgroundColor: isMosaic
            ? 'rgba(255, 106, 26, 0.16)'
            : hasLabel
              ? 'rgba(18, 18, 22, 0.88)'
              : 'transparent',
          backdropFilter: hasLabel ? 'blur(8px)' : undefined,
        }}
      />

      {/* Label or Pixel-Mosaic Grid inside trailing ring */}
      <div ref={labelRef} className="fixed left-0 top-0 flex items-center justify-center">
        {isMosaic ? (
          <div className="grid grid-cols-3 gap-[2px]">
            {Array.from({ length: 9 }).map((_, idx) => (
              <span
                key={idx}
                className="h-[7px] w-[7px] rounded-[1px] bg-[#ff6a1a]"
                style={{
                  animation: `mosaicPulse 0.75s ease-in-out ${(idx * 0.08).toFixed(2)}s infinite`,
                }}
              />
            ))}
          </div>
        ) : (
          hasLabel && (
            <span className="whitespace-nowrap px-2 text-[10px] font-semibold tracking-wider text-white uppercase">
              {label}
            </span>
          )
        )}
      </div>
    </div>
  )
}
