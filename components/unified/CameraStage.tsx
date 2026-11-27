'use client'

/**
 * Camera stage for the product heroes (DIRECTION.md, motion ruling 27.11.2026; the harbour-v4
 * pattern on a real capture). Server HTML is the static frame: the complete capture with its three
 * steps listed under it, which is also what phones, reduced motion and Motion off get.
 *
 * Live (fine pointer, 1024px and up, motion allowed): the section grows by 75vh per step, the stage
 * holds with CSS sticky (no pin spacer, no layout shift) and one scrubbed ScrollTrigger timeline
 * moves the camera over the same image to each region, shows that step's note and fills the bar,
 * then pulls back to the whole screen. Regions are fractions of the capture, read from the image.
 */
import { useEffect, useRef, useSyncExternalStore, type CSSProperties } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useMotionAllowed } from '@/components/film/useFilm'
import { evidenceSrcSet, type ProductEvidence } from '@/lib/unified-media'

export type CameraStep = { title: string; body: string; region: { x: number; y: number; w: number; h: number } }

/** Scale and offset (fractions of the frame) that centre a region, never showing past the image edge. */
function frame({ x, y, w, h }: CameraStep['region']) {
  const scale = Math.min(2.6, 0.92 / Math.max(w, h))
  const clamp = (offset: number) => Math.min(0, Math.max(1 - scale, offset))
  // GSAP applies the translate after the scale, so the offset is a plain fraction of the frame.
  return { scale, xPercent: clamp(0.5 - (x + w / 2) * scale) * 100, yPercent: clamp(0.5 - (y + h / 2) * scale) * 100 }
}

const WIDE = '(pointer: fine) and (min-width: 1024px)'
function subscribeWide(onChange: () => void) {
  const mq = window.matchMedia(WIDE)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

export default function CameraStage({ asset, steps }: { asset: ProductEvidence; steps: CameraStep[] }) {
  const motion = useMotionAllowed()
  const root = useRef<HTMLDivElement>(null)
  const live = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false) && motion

  useEffect(() => {
    const el = root.current
    if (!live || !el) return
    gsap.registerPlugin(ScrollTrigger)
    const ctx = gsap.context(() => {
      const img = el.querySelector<HTMLImageElement>('.u-camera-viewport img')
      const notes = gsap.utils.toArray<HTMLElement>('.u-camera-steps li', el)
      const bar = el.querySelector('.u-camera-bar span')
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: { trigger: el, start: 'top 88px', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true },
      })
      tl.set(img, { scale: 1, xPercent: 0, yPercent: 0, transformOrigin: '0 0' }, 0)
      steps.forEach((step, i) => {
        const at = 0.4 + i * 2
        tl.to(img, { ...frame(step.region), duration: 1 }, at)
        tl.to(notes[i], { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' }, at + 0.6)
        if (i < steps.length - 1) tl.to(notes[i], { autoAlpha: 0, y: -12, duration: 0.3, ease: 'power2.in' }, at + 1.75)
      })
      const end = 0.4 + steps.length * 2
      tl.to(notes[steps.length - 1], { autoAlpha: 0, duration: 0.3 }, end - 0.1)
      tl.to(img, { scale: 1, xPercent: 0, yPercent: 0, duration: 1 }, end)
      tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: end + 1 }, 0)
      gsap.set(notes, { y: 12 })
    }, el)
    ScrollTrigger.refresh()
    return () => ctx.revert()
  }, [live, steps])

  return (
    <div ref={root} className="u-camera" data-live={live ? '' : undefined} style={{ '--steps': steps.length } as CSSProperties}>
      <div className="u-camera-sticky">
        <figure className="unified-evidence">
          <div className="u-camera-frame">
            <div className="u-camera-bar" aria-hidden="true"><span /></div>
            <div className="u-camera-viewport">
              <picture><source type="image/webp" srcSet={evidenceSrcSet(asset)} sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1343px) calc(100vw - 64px), 1280px" /><img src={asset.src} width={asset.width} height={asset.height} alt={asset.alt} loading="eager" fetchPriority="high" decoding="async" /></picture>
            </div>
            <ol className="u-camera-steps">
              {steps.map((step, i) => <li key={step.title}><span className="u-step-count">{i + 1} of {steps.length}</span><strong>{step.title}</strong><p>{step.body}</p></li>)}
            </ol>
          </div>
          <figcaption>{asset.caption}</figcaption>
        </figure>
      </div>
    </div>
  )
}
