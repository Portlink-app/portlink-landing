'use client'

/**
 * Motion spine for the unified routes (DIRECTION.md, Storyboard & Motion Spine).
 *
 * Content is complete in server HTML. Only once useMotionAllowed() is true (never on the server,
 * never under reduced motion or Motion off) does this island:
 *  - run Lenis on desktop fine pointers, synced to the GSAP ticker;
 *  - give the parts of each chapter one entrance: at most 12px of travel over 320ms, staggered,
 *    triggered once by ScrollTrigger as the chapter enters.
 * Everything is reverted on unmount or when motion is switched off, so no element is left hidden.
 */
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { useMotionAllowed } from '@/components/film/useFilm'

const PARTS = ':scope h2, :scope .u-intro p, :scope [data-reveal], :scope .unified-evidence, :scope .u-suite-row, :scope .u-roles li, :scope .u-points li'

export default function UnifiedMotion() {
  const motion = useMotionAllowed()
  const pathname = usePathname()

  useEffect(() => {
    if (!motion) return
    gsap.registerPlugin(ScrollTrigger)
    const root = document.querySelector('[data-unified] main')
    if (!root) return

    let lenis: Lenis | null = null
    let tick: ((time: number) => void) | null = null
    let resync: (() => void) | null = null
    if (window.matchMedia('(pointer: fine) and (min-width: 1024px)').matches) {
      lenis = new Lenis({ duration: 1, smoothWheel: true })
      lenis.on('scroll', ScrollTrigger.update)
      const instance = lenis
      tick = (time: number) => instance.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      // A jump made outside Lenis (fragment link, keyboard, find in page, scrollTo) during an
      // ease would be overwritten on the next frame, pulling the page back. Lenis writes scrollY
      // to its animated position itself, so a native scroll more than 2px away from it is an
      // outside jump: adopt it. Scroll events run before animation frames, so this lands first.
      resync = () => { if (Math.abs(window.scrollY - instance.animatedScroll) > 2) instance.scrollTo(window.scrollY, { immediate: true, force: true }) }
      window.addEventListener('scroll', resync, { passive: true })
    }

    const ctx = gsap.context(() => {
      root.querySelectorAll<HTMLElement>(':scope > section, :scope > div > section, :scope .u-chapter').forEach(chapter => {
        const parts = [...chapter.querySelectorAll<HTMLElement>(PARTS)].filter(el => !el.closest('[data-ui]'))
        if (!parts.length) return
        gsap.from(parts, {
          y: 12,
          opacity: 0,
          duration: 0.32,
          ease: 'power2.out',
          stagger: 0.07,
          scrollTrigger: { trigger: chapter, start: 'top 85%', once: true },
        })
      })
    }, root)

    const onHidden = () => { if (document.visibilityState !== 'visible') lenis?.stop(); else lenis?.start() }
    document.addEventListener('visibilitychange', onHidden)
    return () => {
      document.removeEventListener('visibilitychange', onHidden)
      ctx.revert()
      if (tick) gsap.ticker.remove(tick)
      if (resync) window.removeEventListener('scroll', resync)
      lenis?.destroy()
    }
  }, [motion, pathname])

  return null
}
