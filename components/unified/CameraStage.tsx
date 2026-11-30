'use client'

/**
 * Camera stage for the product heroes (DIRECTION.md, motion ruling 27.11.2026; fix plan step 3).
 *
 * The capture sits in a CaptureFrame at a fixed readable scale (its own text at 11 px or more, sharp
 * at 2x), so the camera never zooms past the pixels (ASSESSMENT B4, C7). It pans instead: each step
 * moves the frame's focus to the centre of that step's region, a whole component read from the
 * capture, which the 9-column frame shows whole (B5). The note docks beside the frame from 1200px and
 * below it from 1024px, never over the capture.
 *
 * Static (server HTML, phones, reduced motion, Motion off): the frame on step 1's region with the
 * three steps listed below; phones get the coded surface. Live (fine pointer, 1024px and up, motion
 * allowed): CSS reserves the scroll height before paint (html[data-intro], C3) and one scrubbed
 * ScrollTrigger timeline moves --fx/--fy and swaps the notes. Captures too soft at 2x (data-soft)
 * stay static.
 */
import { useEffect, useRef, type CSSProperties } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useMotionAllowed } from '@/components/film/useFilm'
import CaptureFrame from '@/components/unified/CaptureFrame'
import { isSharp, type ProductEvidence } from '@/lib/unified-media'

export type CameraStep = { title: string; body: string; region: { x: number; y: number; w: number; h: number } }

const centre = ({ x, y, w, h }: CameraStep['region']) => ({ x: x + w / 2, y: y + h / 2 })
const LIVE = '(pointer: fine) and (min-width: 1024px)'

export default function CameraStage({ asset, steps }: { asset: ProductEvidence; steps: CameraStep[] }) {
  const motion = useMotionAllowed()
  const root = useRef<HTMLDivElement>(null)
  const pan = isSharp(asset)

  useEffect(() => {
    const el = root.current
    if (!pan || !motion || !el || !window.matchMedia(LIVE).matches) return
    gsap.registerPlugin(ScrollTrigger)
    const ctx = gsap.context(() => {
      const frame = el.querySelector<HTMLElement>('.cap')
      const notes = gsap.utils.toArray<HTMLElement>('.u-camera-steps li', el)
      const bar = el.querySelector('.u-camera-bar span')
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: { trigger: el, start: 'top 88px', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true },
      })
      const first = centre(steps[0].region)
      tl.set(frame, { '--fx': first.x, '--fy': first.y }, 0)
      tl.set(notes, { autoAlpha: 0, y: 12 }, 0)
      tl.set(notes[0], { autoAlpha: 1, y: 0 }, 0)
      steps.forEach((step, i) => {
        if (i === 0) return
        const at = i * 2
        const c = centre(step.region)
        tl.to(notes[i - 1], { autoAlpha: 0, y: -12, duration: 0.3, ease: 'power2.in' }, at - 0.25)
        tl.to(frame, { '--fx': c.x, '--fy': c.y, duration: 1 }, at)
        tl.to(notes[i], { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' }, at + 0.6)
      })
      const end = steps.length * 2
      tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: end }, 0)
    }, el)
    ScrollTrigger.refresh()
    return () => ctx.revert()
  }, [pan, motion, steps])

  return (
    <div ref={root} className="u-camera" data-camera={pan ? 'pan' : 'static'} style={{ '--steps': steps.length } as CSSProperties}>
      <div className="u-camera-sticky">
        <figure className="unified-evidence">
          <div className="u-camera-frame">
            <div className="u-camera-bar" aria-hidden="true"><span /></div>
            <CaptureFrame asset={asset} focus={centre(steps[0].region)} eager />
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
