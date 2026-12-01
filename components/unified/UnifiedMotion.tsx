'use client'

/**
 * Motion spine for the unified routes (DIRECTION.md, Storyboard & Motion Spine, ruling 27.11.2026).
 *
 * Content is complete in server HTML. Only once useMotionAllowed() is true (never on the server,
 * never under reduced motion or Motion off) does this island:
 *  - run Lenis on fine pointers from 1024px, synced to the GSAP ticker, adopting outside jumps;
 *  - raise each chapter's h2 word by word from a mask, then its copy, points and samples;
 *  - open product pictures with a scrubbed clip wipe while they settle from 1.12 scale;
 *  - expand navy chapters from an inset rounded panel to full bleed as they arrive;
 *  - turn the product marks in like emblems, fill the scroll progress bar, pause the marquee
 *    while it is off screen.
 * The hero entrance is CSS (html[data-intro]); the camera stages and the home showreel own themselves.
 * Everything is reverted on unmount or when motion is switched off, so no element is left hidden.
 */
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { useMotionAllowed } from '@/components/film/useFilm'

const COPY = ':scope .u-intro p, :scope .u-copy > p, :scope .u-copy > .u-next, :scope [data-reveal], :scope .u-roles li, :scope .u-points li, :scope .u-record-types li, :scope .u-sample, :scope .u-role-tabs, :scope .u-pilot-list li'
const outsideOwned = (el: Element) => !el.closest('[data-ui], .unified-hero, .u-camera, .sr')

/** Wrap each word of a text-only heading in a mask; returns the restore function. */
function splitWords(heading: HTMLElement) {
  if (heading.children.length || !heading.textContent?.trim()) return null
  const original = heading.textContent
  heading.textContent = ''
  original.split(/(\s+)/).forEach(part => {
    if (/^\s+$/.test(part) || !part) { heading.append(part); return }
    const mask = document.createElement('span')
    mask.className = 'u-w'
    const word = document.createElement('span')
    word.textContent = part
    mask.append(word)
    heading.append(mask)
  })
  return () => { heading.textContent = original }
}

export default function UnifiedMotion() {
  const motion = useMotionAllowed()
  const pathname = usePathname()

  useEffect(() => {
    if (!motion) return
    gsap.registerPlugin(ScrollTrigger)
    const root = document.querySelector<HTMLElement>('[data-unified] main')
    if (!root) return

    let lenis: Lenis | null = null
    let tick: ((time: number) => void) | null = null
    let resync: (() => void) | null = null
    if (window.matchMedia('(pointer: fine) and (min-width: 1024px)').matches) {
      lenis = new Lenis({
        duration: 1,
        smoothWheel: true,
        prevent: (node) => node.tagName === 'DIALOG',
      })
      lenis.on('scroll', ScrollTrigger.update)
      const instance = lenis
      tick = (time: number) => instance.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      // A jump made outside Lenis (fragment link, keyboard, find in page, scrollTo) during an
      // ease would be overwritten on the next frame, pulling the page back. Lenis writes scrollY
      // to its animated position itself, so a native scroll more than 2px away from it is an
      // outside jump: adopt it. Scroll events run before animation frames, so this lands first.
      // A wheel turn straight after a jump can arrive before that scroll event; it would ease from
      // the old position and pull the page back, so the same check runs first on wheel (capture).
      resync = () => { if (!instance.isStopped && Math.abs(window.scrollY - instance.animatedScroll) > 2) instance.scrollTo(window.scrollY, { immediate: true, force: true }) }
      window.addEventListener('scroll', resync, { passive: true })
      window.addEventListener('wheel', resync, { passive: true, capture: true })
    }

    const restores: (() => void)[] = []
    // Entrances play only for content the visitor scrolls to. Content that is on screen before the
    // visitor has scrolled (first paint, or a position the browser restores after load on reload or
    // back) is simply there; a restored position must never show half-revealed headings.
    let scrolledByVisitor = false
    const INPUT = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
    const markInput = () => { scrolledByVisitor = true; INPUT.forEach(t => window.removeEventListener(t, markInput, true)) }
    INPUT.forEach(t => window.addEventListener(t, markInput, { capture: true, passive: true }))
    const reveal = (trigger: Element, tween: gsap.core.Tween, start: string) => {
      ScrollTrigger.create({ trigger, start, once: true, onEnter: () => { if (scrolledByVisitor) tween.play(); else tween.progress(1) } })
    }
    const isRtl = document.documentElement.dir === 'rtl'
    const ctx = gsap.context(() => {
      // Chapter headings and copy.
      root.querySelectorAll<HTMLElement>('.u-chapter').forEach(chapter => {
        const headings = [...chapter.querySelectorAll<HTMLElement>('h2')].filter(outsideOwned)
        headings.forEach(h => {
          const restore = splitWords(h)
          if (!restore) return
          restores.push(restore)
          reveal(h, gsap.from(h.querySelectorAll('.u-w > span'), { yPercent: 108, duration: 0.5, ease: 'expo.out', stagger: 0.03, paused: true }), 'top bottom')
        })
        const copy = [...chapter.querySelectorAll<HTMLElement>(COPY)].filter(outsideOwned)
        if (copy.length) reveal(chapter, gsap.from(copy, { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.07, paused: true }), 'top 78%')
      })

      // Product pictures: scrubbed clip wipe and settle.
      root.querySelectorAll<HTMLElement>('.unified-evidence > picture, .u-figures picture').forEach(picture => {
        if (!outsideOwned(picture)) return
        const img = picture.querySelector('img')
        const trigger = { trigger: picture, start: 'top 96%', end: 'top 45%', scrub: 0.5 }
        gsap.fromTo(picture, { clipPath: 'inset(16% 4% 0% 4% round 16px)' }, { clipPath: 'inset(0% 0% 0% 0% round 12px)', ease: 'none', scrollTrigger: trigger })
        if (img) gsap.fromTo(img, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: trigger })
      })

      // Upright phone captures rise instead: a clip on that tall lazy image kept Chrome from loading it.
      root.querySelectorAll<HTMLElement>('.u-phone').forEach(phone => {
        if (outsideOwned(phone)) gsap.from(phone, { y: 48, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: phone, start: 'top 85%', once: true } })
      })

      // Section-to-section: navy chapters expand from an inset panel to full bleed.
      root.querySelectorAll<HTMLElement>('.u-chapter[data-ds-scope="brand"], .u-marquee').forEach(section => {
        gsap.fromTo(section, { clipPath: 'inset(4% 3% 4% 3% round 32px)' }, {
          clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
          scrollTrigger: { trigger: section, start: 'top bottom', end: 'top 30%', scrub: 0.5 },
        })
      })

      // Product marks turn in like emblems.
      root.querySelectorAll<HTMLElement>('.u-suite-row').forEach(row => {
        const mark = row.querySelector('.u-product-name img')
        if (mark) gsap.from(mark, { rotate: isRtl ? 180 : -180, scale: 0.4, opacity: 0, duration: 0.9, ease: 'back.out(1.6)', scrollTrigger: { trigger: row, start: 'top 80%', once: true } })
      })

      // Scroll progress.
      const bar = document.querySelector<HTMLElement>('[data-unified] .u-progress span')
      if (bar) {
        gsap.set(bar, { transformOrigin: isRtl ? '100% 50%' : '0% 50%' })
        gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.3 } })
      }

      // Marquee: moves with the visitor's scroll only, never on its own (WCAG 2.2.2, ASSESSMENT C4).
      root.querySelectorAll<HTMLElement>('.u-marquee-track').forEach(track => {
        gsap.fromTo(track, { xPercent: 0 }, { xPercent: isRtl ? 25 : -25, ease: 'none', scrollTrigger: { trigger: track.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.4 } })
      })
    }, root)

    const syncLenisState = () => {
      if (!lenis) return
      const shouldStop = document.visibilityState !== 'visible' || Boolean(document.querySelector('dialog[open]'))
      if (shouldStop) lenis.stop()
      else lenis.start()
    }
    syncLenisState()
    document.addEventListener('visibilitychange', syncLenisState)
    window.addEventListener('portlink:dialog-state', syncLenisState)
    // Images and the sculpture settle the layout after load; measure again once they have.
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    return () => {
      INPUT.forEach(t => window.removeEventListener(t, markInput, true))
      window.removeEventListener('load', refresh)
      document.removeEventListener('visibilitychange', syncLenisState)
      window.removeEventListener('portlink:dialog-state', syncLenisState)
      ctx.revert()
      restores.forEach(fn => fn())
      if (tick) gsap.ticker.remove(tick)
      if (resync) { window.removeEventListener('scroll', resync); window.removeEventListener('wheel', resync, { capture: true }) }
      lenis?.destroy()
    }
  }, [motion, pathname])

  return null
}
