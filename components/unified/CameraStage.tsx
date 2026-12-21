'use client'

/**
 * Camera stage for the product heroes (DIRECTION.md, motion ruling 27.11.2026; fix plan step 3).
 *
 * Raster captures sit in a CaptureFrame at a fixed readable scale (its own text at 11 px or more,
 * sharp at 2x) and pan across each step's region. Live coded surfaces (such as Embark departures)
 * render directly in .u-camera-live and highlight semantic regions via activeStep as the visitor
 * scrolls or selects a step.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useMotionAllowed } from '@/components/film/useFilm'
import CaptureFrame from '@/components/unified/CaptureFrame'
import EmbarkDeparturesSurface from '@/components/embark-surfaces/EmbarkDeparturesSurface'
import PlatformReadinessSurface from '@/components/platform-surfaces/PlatformReadinessSurface'
import WheelhouseBoardSurface from '@/components/wheelhouse-surfaces/WheelhouseBoardSurface'
import { isSharp, type ProductEvidence } from '@/lib/unified-media'

export type CameraStep = { title: string; body: string; region: { x: number; y: number; w: number; h: number } }

const centre = ({ x, y, w, h }: CameraStep['region']) => ({ x: x + w / 2, y: y + h / 2 })
const LIVE = '(pointer: fine) and (min-width: 1024px)'

export default function CameraStage({
  asset,
  liveSurface,
  caption,
  steps,
}: {
  asset?: ProductEvidence
  liveSurface?: 'embark-departures' | 'platform-readiness' | 'wheelhouse-board'
  caption?: string
  steps: CameraStep[]
}) {
  const motion = useMotionAllowed()
  const root = useRef<HTMLDivElement>(null)
  const [activeStep, setActiveStep] = useState(0)
  const isLive = Boolean(liveSurface)
  const pan = isLive || (asset ? isSharp(asset) : false)

  const selectStep = (index: number) => {
    setActiveStep(index)
    const el = root.current
    if (!pan || !motion || !el || !window.matchMedia(LIVE).matches) return
    const rect = el.getBoundingClientRect()
    const startOffset = window.innerHeight <= 840 ? 72 : 80
    const startY = rect.top + window.scrollY - startOffset
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight + startOffset)
    const progress = (index + 0.5) / steps.length
    const targetY = Math.max(0, Math.round(startY + scrollable * progress))
    window.scrollTo({ top: targetY, behavior: 'smooth' })
  }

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
        scrollTrigger: {
          trigger: el,
          start: () => `top ${window.innerHeight <= 840 ? 72 : 80}px`,
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: isLive
            ? (self) => {
                const idx = Math.min(steps.length - 1, Math.floor(self.progress * steps.length))
                setActiveStep((prev) => (prev === idx ? prev : idx))
              }
            : undefined,
        },
      })
      const first = centre(steps[0].region)
      const r0 = steps[0].region
      if (frame) tl.set(frame, { '--fx': first.x, '--fy': first.y, '--sx': r0.x, '--sy': r0.y, '--sw': r0.w, '--sh': r0.h }, 0)
      tl.set(notes, { autoAlpha: 0, y: 8 }, 0)
      tl.set(notes[0], { autoAlpha: 1, y: 0 }, 0)
      steps.forEach((step, i) => {
        if (i === 0) return
        const at = i * 2
        const c = centre(step.region)
        const r = step.region
        // Sequential exit -> enter with a clean gap so two step captions never overlap mid-scroll.
        tl.to(notes[i - 1], { autoAlpha: 0, y: -6, duration: 0.16, ease: 'power2.in' }, at - 0.18)
        if (frame) tl.to(frame, { '--fx': c.x, '--fy': c.y, '--sx': r.x, '--sy': r.y, '--sw': r.w, '--sh': r.h, duration: 0.7 }, at - 0.1)
        tl.fromTo(notes[i], { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.22, ease: 'power2.out' }, at + 0.02)
      })
      const isRtl = document.documentElement.dir === 'rtl'
      if (bar) gsap.set(bar, { transformOrigin: isRtl ? '100% 50%' : '0% 50%' })
      const end = steps.length * 2
      tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: end }, 0)
    }, el)
    ScrollTrigger.refresh()
    return () => ctx.revert()
  }, [pan, isLive, motion, steps])

  return (
    <div ref={root} className="u-camera" data-camera={pan ? 'pan' : 'static'} style={{ '--steps': steps.length } as CSSProperties}>
      <div className="u-camera-sticky">
        <figure className="unified-evidence">
          <div className="u-camera-frame">
            <div className="u-camera-bar" aria-hidden="true"><span /></div>
            {liveSurface === 'embark-departures' ? (
              <div className="u-camera-live">
                <EmbarkDeparturesSurface activeStep={activeStep} />
              </div>
            ) : liveSurface === 'platform-readiness' ? (
              <div className="u-camera-live">
                <PlatformReadinessSurface activeStep={activeStep} />
              </div>
            ) : liveSurface === 'wheelhouse-board' ? (
              <div className="u-camera-live">
                <WheelhouseBoardSurface activeStep={activeStep} />
              </div>
            ) : asset ? (
              <CaptureFrame asset={asset} focus={centre(steps[0].region)} spotlight={pan ? steps[0].region : undefined} eager />
            ) : null}
            <div className="u-camera-header">
              <ol className="u-camera-steps">
                {steps.map((step, i) => (
                  <li key={step.title} data-active={isLive && activeStep === i ? 'true' : undefined}>
                    {isLive ? (
                      <button
                        type="button"
                        className="u-step-trigger"
                        aria-pressed={activeStep === i}
                        onClick={() => selectStep(i)}
                      >
                        <span className="u-step-head">
                          <span className="u-step-count">{i + 1} of {steps.length}</span>
                          <strong>{step.title}</strong>
                        </span>
                        <p>{step.body}</p>
                      </button>
                    ) : (
                      <>
                        <span className="u-step-head">
                          <span className="u-step-count">{i + 1} of {steps.length}</span>
                          <strong>{step.title}</strong>
                        </span>
                        <p>{step.body}</p>
                      </>
                    )}
                  </li>
                ))}
              </ol>
              {isLive && (
                <div className="u-camera-nav" role="group" aria-label="Showcase steps">
                  {steps.map((step, i) => (
                    <button
                      key={step.title}
                      type="button"
                      className="u-camera-nav-btn"
                      aria-pressed={activeStep === i}
                      aria-label={`Step ${i + 1} of ${steps.length}: ${step.title}`}
                      onClick={() => selectStep(i)}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <figcaption>{caption ?? asset?.caption}</figcaption>
        </figure>
      </div>
    </div>
  )
}
