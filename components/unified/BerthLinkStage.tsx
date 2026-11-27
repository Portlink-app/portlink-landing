'use client'

/**
 * Homepage symbol stage. The SVG is complete in server HTML (it is the static frame).
 * Signature move, once: the quay and vessel brackets close in and the gangway extends between
 * them, the ship-to-shore idea in 1.4 s. Desktop plays it once when the stage is visible; phones
 * show the static symbol with an explicit "Animate symbol" control. Nothing runs without
 * useMotionAllowed(), and the move is reverted on unmount. Geometry: lib/brand/portlink-symbol.ts.
 *
 * Chose: SVG transforms on the canonical geometry. Over: the optional WebGL sculpture in the
 * visual contract (2.6). Because: same silhouette and meaning, zero renderer download, no GPU
 * lifecycle to manage. Revisit-if: founders ask for the brushed-metal 3D treatment.
 */
import { useCallback, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { berthLink, symbolRectPath } from '@/lib/brand/portlink-symbol'
import { useMotionAllowed, useNarrow } from '@/components/film/useFilm'

const { ink, link } = berthLink.variants.brand
const quay = berthLink.quay.map(symbolRectPath).join('')
const vessel = berthLink.vessel.map(symbolRectPath).join('')
const gangway = symbolRectPath(berthLink.gangway)

export default function BerthLinkStage() {
  const motion = useMotionAllowed()
  const narrow = useNarrow()
  const svg = useRef<SVGSVGElement>(null)
  const played = useRef(false)

  const play = useCallback(() => {
    const root = svg.current
    if (!root) return
    played.current = true
    gsap.timeline()
      .fromTo(root.querySelector('[data-part="quay"]'), { x: -6 }, { x: 0, duration: 0.7, ease: 'power3.out' }, 0)
      .fromTo(root.querySelector('[data-part="vessel"]'), { x: 6 }, { x: 0, duration: 0.7, ease: 'power3.out' }, 0)
      .fromTo(root.querySelector('[data-part="gangway"]'), { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'power2.inOut', transformOrigin: '0% 50%' }, 0.55)
  }, [])

  useEffect(() => {
    const root = svg.current
    if (!motion || narrow || played.current || !root) return
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && document.visibilityState === 'visible' && !played.current) { play(); io.disconnect() }
    }, { threshold: 0.4 })
    io.observe(root)
    return () => io.disconnect()
  }, [motion, narrow, play])

  return (
    <figure className="unified-symbol-figure">
      <div className="unified-symbol-stage">
        <svg ref={svg} viewBox="0 0 64 64" role="img" aria-label="Berth Link, Portlink's proposed company symbol">
          <path data-part="quay" d={quay} fill={ink} />
          <path data-part="vessel" d={vessel} fill={ink} />
          <path data-part="gangway" d={gangway} fill={link} />
        </svg>
      </div>
      <figcaption>
        <span>Berth Link: a quay and a vessel joined by one gangway, the record they share.</span>
        {motion && narrow && <button type="button" className="interactive-link" onClick={play}>Animate symbol</button>}
      </figcaption>
    </figure>
  )
}
