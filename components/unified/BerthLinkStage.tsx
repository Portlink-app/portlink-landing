'use client'

/**
 * Homepage symbol stage. The SVG is complete in server HTML: it is the static frame for no
 * JavaScript, reduced motion, Motion off and any browser without WebGL.
 *
 * With motion allowed, the procedural Three.js sculpture (berthLinkScene.ts) is imported once the
 * stage is within 200px of the viewport, fades in over the SVG on its first frame, assembles once,
 * idles with bounded pointer parallax on fine pointers and turns as the hero scrolls away. It renders
 * only while the stage is visible and the document is visible, and is disposed on unmount or when
 * motion is switched off. If WebGL or the import fails, the SVG plays the GSAP assembly instead.
 *
 * Chose: procedural Three.js on the canonical geometry. Over: the SVG-only move (rejected by David,
 * 27.11.2026) and a .glb model. Because: the reference motion level with no model download and the
 * exact silhouette. Revisit-if: phone frame time p95 exceeds 20 ms.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { berthLink, symbolRectPath } from '@/lib/brand/portlink-symbol'
import { useMotionAllowed } from '@/components/film/useFilm'

const { ink, link } = berthLink.variants.brand
const quay = berthLink.quay.map(symbolRectPath).join('')
const vessel = berthLink.vessel.map(symbolRectPath).join('')
const gangway = symbolRectPath(berthLink.gangway)

function webglAvailable() {
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
}

export default function BerthLinkStage() {
  const motion = useMotionAllowed()
  const stage = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const [fallback, setFallback] = useState(false)

  const playSvg = useCallback(() => {
    const root = svg.current
    if (!root) return
    gsap.timeline()
      .fromTo(root.querySelector('[data-part="quay"]'), { x: -6 }, { x: 0, duration: 0.7, ease: 'power3.out' }, 0)
      .fromTo(root.querySelector('[data-part="vessel"]'), { x: 6 }, { x: 0, duration: 0.7, ease: 'power3.out' }, 0)
      .fromTo(root.querySelector('[data-part="gangway"]'), { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'power2.inOut', transformOrigin: '0% 50%' }, 0.55)
  }, [])

  useEffect(() => {
    const el = stage.current
    if (!motion || !el) return
    let disposed = false
    let scene: import('./berthLinkScene').BerthLinkScene | null = null
    let canvas: HTMLCanvasElement | null = null
    let visible = false
    const cleanups: (() => void)[] = []
    const run = () => { if (!scene) return; if (visible && document.visibilityState === 'visible') scene.start(); else scene.stop() }

    const boot = async () => {
      if (!webglAvailable()) { setFallback(true); playSvg(); return }
      try {
        const { createBerthLinkScene } = await import('./berthLinkScene')
        if (disposed) return
        canvas = document.createElement('canvas')
        canvas.setAttribute('aria-hidden', 'true')
        el.appendChild(canvas)
        const narrow = window.matchMedia('(max-width: 767px)').matches
        scene = createBerthLinkScene(canvas, {
          pixelRatio: Math.min(window.devicePixelRatio || 1, narrow ? 1.5 : 1.75),
          onFirstFrame: () => { el.dataset.gl = 'ready' },
        })
        const size = () => { const r = el.getBoundingClientRect(); scene?.resize(r.width, r.height) }
        size()
        const ro = new ResizeObserver(size)
        ro.observe(el)
        cleanups.push(() => ro.disconnect())
        if (window.matchMedia('(pointer: fine)').matches) {
          const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); scene?.setPointer((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1) }
          const leave = () => scene?.setPointer(0, 0)
          el.addEventListener('pointermove', move)
          el.addEventListener('pointerleave', leave)
          cleanups.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) })
        }
        const hero = el.closest('section') ?? el
        const onScroll = () => { const r = hero.getBoundingClientRect(); scene?.setScroll(-r.top / Math.max(1, r.height)) }
        onScroll()
        window.addEventListener('scroll', onScroll, { passive: true })
        cleanups.push(() => window.removeEventListener('scroll', onScroll))
        run()
      } catch {
        setFallback(true)
        playSvg()
      }
    }

    let booted = false
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !booted) { booted = true; void boot() }
      run()
    }, { rootMargin: '200px 0px' })
    io.observe(el)
    document.addEventListener('visibilitychange', run)

    return () => {
      disposed = true
      io.disconnect()
      document.removeEventListener('visibilitychange', run)
      cleanups.forEach(fn => fn())
      scene?.dispose()
      canvas?.remove()
      delete el.dataset.gl
    }
  }, [motion, playSvg])

  return (
    <figure className="unified-symbol-figure">
      <div ref={stage} className="unified-symbol-stage">
        <svg ref={svg} viewBox="0 0 64 64" role="img" aria-label="Berth Link, Portlink's proposed company symbol">
          <path data-part="quay" d={quay} fill={ink} />
          <path data-part="vessel" d={vessel} fill={ink} />
          <path data-part="gangway" d={gangway} fill={link} />
        </svg>
      </div>
      <figcaption>
        <span>Berth Link: a quay and a vessel joined by one gangway, the record they share.</span>
        {motion && fallback && <button type="button" className="interactive-link" onClick={playSvg}>Animate symbol</button>}
      </figcaption>
    </figure>
  )
}
