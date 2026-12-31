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
import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { MOTION_CHANGE_EVENT, useMotionAllowed } from '@/components/film/useFilm'
import { isInnerScrollable } from '@/lib/motion/lenis'

const INPUT = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
const SCROLL_KEYS = new Set(['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', ' '])
const isEditableTarget = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
}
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

function hashTargetTop(): number | null {
  const raw = window.location.hash.slice(1)
  if (!raw) return null
  let id = raw
  try { id = decodeURIComponent(raw) } catch { /* keep raw */ }
  const target = document.getElementById(id)
  if (!target) return null
  const marginTop = parseFloat(getComputedStyle(target).scrollMarginTop) || 0
  return Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY - marginTop))
}

export default function UnifiedMotion() {
  const motion = useMotionAllowed()
  const pathname = usePathname()
  const lastPathnameRef = useRef<string | null>(null)
  const scrolledByVisitorRef = useRef(false)
  const manualMotionToggledRef = useRef(false)

  useEffect(() => {
    // Only allow automatic hash alignment on initial mount or pathname change, never on motion toggle.
    if (lastPathnameRef.current !== pathname) {
      lastPathnameRef.current = pathname
      scrolledByVisitorRef.current = false
      manualMotionToggledRef.current = false
    }
    const markInput = () => {
      scrolledByVisitorRef.current = true
      INPUT.forEach(t => window.removeEventListener(t, markInput, true))
    }
    const markManualToggle = () => {
      manualMotionToggledRef.current = true
    }
    INPUT.forEach(t => window.addEventListener(t, markInput, { capture: true, passive: true }))
    window.addEventListener(MOTION_CHANGE_EVENT, markManualToggle)
    return () => {
      INPUT.forEach(t => window.removeEventListener(t, markInput, true))
      window.removeEventListener(MOTION_CHANGE_EVENT, markManualToggle)
    }
  }, [pathname])

  useEffect(() => {
    let scrolledSinceSetup = false
    const markSetupInput = () => {
      scrolledSinceSetup = true
      INPUT.forEach(t => window.removeEventListener(t, markSetupInput, true))
    }
    INPUT.forEach(t => window.addEventListener(t, markSetupInput, { capture: true, passive: true }))
    const canAlignHash = () => !scrolledByVisitorRef.current && !manualMotionToggledRef.current

    if (!motion) {
      document.documentElement.style.removeProperty('scroll-behavior')
      // Even when motion is off, hydration (e.g. PlatformRoles collapsing tabs) can shift a direct hash target.
      const alignStatic = () => {
        if (!canAlignHash()) return
        const top = hashTargetTop()
        if (top !== null && Math.abs(window.scrollY - top) > 2) window.scrollTo({ top, behavior: 'instant' })
      }
      const raf = requestAnimationFrame(alignStatic)
      window.addEventListener('load', alignStatic)
      return () => {
        cancelAnimationFrame(raf)
        window.removeEventListener('load', alignStatic)
        INPUT.forEach(t => window.removeEventListener(t, markSetupInput, true))
      }
    }

    gsap.registerPlugin(ScrollTrigger)
    const root = document.querySelector<HTMLElement>('[data-unified] main')
    if (!root) {
      return () => { INPUT.forEach(t => window.removeEventListener(t, markSetupInput, true)) }
    }

    let lenis: Lenis | null = null
    let tick: ((time: number) => void) | null = null
    let onOutsideScroll: (() => void) | null = null
    let onHashChange: (() => void) | null = null
    let onScrollKeyDown: ((event: KeyboardEvent) => void) | null = null
    let stopJumps: (() => void) | null = null
    if (window.matchMedia('(pointer: fine) and (min-width: 1024px)').matches) {
      document.documentElement.style.removeProperty('scroll-behavior')
      lenis = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        prevent: isInnerScrollable,
      })
      // Start Lenis at the browser's current scroll position so direct hash / restored loads never snap back to 0.
      lenis.scrollTo(window.scrollY, { immediate: true, force: true })
      lenis.on('scroll', ScrollTrigger.update)
      const instance = lenis
      tick = (time: number) => instance.raf(time * 1000)
      // Prioritize Lenis at the head of GSAP's ticker so ScrollTrigger and ShowreelDriver always
      // read the current frame's scroll position instead of lagging one frame behind.
      gsap.ticker.add(tick, false, true)
      gsap.ticker.lagSmoothing(0)
      // Adopt genuine outside jumps (hash link, keyboard, find in page, programmatic scrollTo)
      // without snapping Lenis mid-ease on normal mousewheel steps or 1-frame compositor lag.
      // Lenis's built-in onNativeScroll already syncs when isScrolling !== 'smooth'.
      onOutsideScroll = () => {
        if (instance.isStopped || instance.isScrolling !== 'smooth') return
        const threshold = Math.max(80, Math.abs(instance.velocity) * 4)
        if (Math.abs(window.scrollY - instance.animatedScroll) > threshold) {
          instance.scrollTo(window.scrollY, { immediate: true, force: true })
        }
      }
      onHashChange = () => {
        if (instance.isStopped) return
        const top = hashTargetTop() ?? window.scrollY
        instance.scrollTo(top, { immediate: true, force: true })
        ScrollTrigger.update()
      }
      onScrollKeyDown = (event: KeyboardEvent) => {
        if (instance.isStopped || instance.isScrolling !== 'smooth') return
        if (event.metaKey || event.ctrlKey || event.altKey || !SCROLL_KEYS.has(event.key)) return
        if (isEditableTarget(event.target)) return
        instance.scrollTo(window.scrollY, { immediate: true, force: true })
      }
      window.addEventListener('scroll', onOutsideScroll, { passive: true })
      window.addEventListener('hashchange', onHashChange)
      window.addEventListener('keydown', onScrollKeyDown, { passive: true })
    } else {
      // Two things stop a native smooth jump to an in-page link short of its target:
      //  - Chromium can drop it when another smooth scroll is running (focusing an off-screen field starts one);
      //  - ScrollTrigger.refresh() puts back the scroll position it recorded, which cancels a jump in flight.
      // Asking again at that moment can be dropped the same way, so follow the jump: whenever the page rests
      // short of the target, ask again, until it lands, the visitor does something else, or time is up.
      // Not started by hashchange: that also fires on Back, where the browser restores the visitor's position.
      let jumpFrame = 0
      const endJump = () => {
        cancelAnimationFrame(jumpFrame)
        jumpFrame = 0
      }
      const followJump = () => {
        endJump()
        const started = performance.now()
        let lastY = window.scrollY
        let movedAt = started
        const ask = () => {
          const top = hashTargetTop()
          // Explicit, because ScrollTrigger leaves an inline scroll-behavior: auto until the next frame.
          if (top !== null) window.scrollTo({ top, behavior: 'smooth' })
        }
        const step = () => {
          const now = performance.now()
          if (window.scrollY !== lastY) {
            lastY = window.scrollY
            movedAt = now
          }
          if (now - movedAt > 120) {
            const top = hashTargetTop()
            const max = document.documentElement.scrollHeight - window.innerHeight
            if (top === null || now - started > 4000 || Math.abs(lastY - Math.min(top, max)) <= 2) {
              jumpFrame = 0
              return
            }
            ask()
            movedAt = now
          }
          jumpFrame = requestAnimationFrame(step)
        }
        ask()
        jumpFrame = requestAnimationFrame(step)
      }
      const onAnchorClick = (event: MouseEvent) => {
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href*="#"]') : null
        if (!link?.hash || (link.target && link.target !== '_self')) return
        // Assistive tech can follow a link with a click alone; the load-time hash alignment must not cut in.
        scrolledByVisitorRef.current = true
        window.setTimeout(() => {
          if (link.href === window.location.href) followJump()
        })
      }
      INPUT.forEach(t => window.addEventListener(t, endJump, { capture: true, passive: true }))
      window.addEventListener('popstate', endJump)
      window.addEventListener('click', onAnchorClick)
      stopJumps = () => {
        endJump()
        INPUT.forEach(t => window.removeEventListener(t, endJump, true))
        window.removeEventListener('popstate', endJump)
        window.removeEventListener('click', onAnchorClick)
      }
    }

    const restores: (() => void)[] = []
    // Entrances play only for content the visitor scrolls to. Content that is on screen or above
    // before the visitor has scrolled (first paint, direct hash arrival, or reload/back restore)
    // is shown immediately so nothing stays hidden at opacity 0.
    const pendingReveals: { trigger: Element; tween: gsap.core.Tween; st: ScrollTrigger; done: boolean }[] = []
    const reveal = (trigger: Element, tween: gsap.core.Tween, start: string) => {
      const entry = { trigger, tween, st: null as unknown as ScrollTrigger, done: false }
      entry.st = ScrollTrigger.create({
        trigger,
        start,
        once: true,
        onEnter: () => {
          entry.done = true
          if (scrolledSinceSetup) tween.play()
          else tween.progress(1)
        },
        onEnterBack: () => {
          entry.done = true
          tween.progress(1)
        },
      })
      pendingReveals.push(entry)
    }
    const isRtl = document.documentElement.dir === 'rtl'
    const flushVisible = () => {
      if (scrolledSinceSetup) return
      for (const entry of pendingReveals) {
        if (entry.done) continue
        if (entry.trigger.getBoundingClientRect().top < window.innerHeight) {
          entry.done = true
          entry.tween.progress(1)
          entry.st.kill()
        }
      }
    }
    const alignHash = () => {
      if (canAlignHash()) {
        const top = hashTargetTop()
        if (top !== null && Math.abs(window.scrollY - top) > 2) {
          if (lenis) lenis.scrollTo(top, { immediate: true, force: true })
          else window.scrollTo({ top, behavior: 'instant' })
          ScrollTrigger.update()
        }
      }
      flushVisible()
    }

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

      // Product evidence frames: scrubbed clip wipe on CaptureFrame boxes outside CameraStage.
      root.querySelectorAll<HTMLElement>('.unified-evidence .cap-raster, .unified-evidence .cap[data-soft] .cap-surface').forEach(frame => {
        if (!outsideOwned(frame)) return
        gsap.fromTo(
          frame,
          { clipPath: 'inset(8% 2% 0% 2% round 12px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 12px)',
            ease: 'none',
            scrollTrigger: { trigger: frame, start: 'top 98%', end: 'top 60%', scrub: lenis ? true : 0.4 },
          },
        )
      })

      // Upright phone captures rise instead: a clip on that tall lazy image kept Chrome from loading it.
      root.querySelectorAll<HTMLElement>('.u-phone').forEach(phone => {
        if (outsideOwned(phone)) {
          reveal(phone, gsap.from(phone, { y: 48, opacity: 0, duration: 0.9, ease: 'power3.out', paused: true }), 'top 85%')
        }
      })

      // Section-to-section: navy chapters expand from an inset panel to full bleed.
      root.querySelectorAll<HTMLElement>('.u-chapter[data-ds-scope="brand"], .u-marquee').forEach(section => {
        gsap.fromTo(section, { clipPath: 'inset(4% 3% 4% 3% round 32px)' }, {
          clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
          scrollTrigger: { trigger: section, start: 'top bottom', end: 'top 30%', scrub: lenis ? true : 0.5 },
        })
      })

      // Product marks turn in like emblems.
      root.querySelectorAll<HTMLElement>('.u-suite-row').forEach(row => {
        const mark = row.querySelector('.u-product-name img')
        if (mark) {
          reveal(row, gsap.from(mark, { rotate: isRtl ? 180 : -180, scale: 0.4, opacity: 0, duration: 0.9, ease: 'back.out(1.6)', paused: true }), 'top 80%')
        }
      })

      // Scroll progress.
      const bar = document.querySelector<HTMLElement>('[data-unified] .u-progress span')
      if (bar) {
        gsap.set(bar, { transformOrigin: isRtl ? '100% 50%' : '0% 50%' })
        gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: lenis ? true : 0.3 } })
      }

      // Marquee: moves with the visitor's scroll only, never on its own (WCAG 2.2.2, ASSESSMENT C4).
      root.querySelectorAll<HTMLElement>('.u-marquee-track').forEach(track => {
        gsap.fromTo(track, { xPercent: 0 }, { xPercent: isRtl ? 25 : -25, ease: 'none', scrollTrigger: { trigger: track.parentElement, start: 'top bottom', end: 'bottom top', scrub: lenis ? true : 0.4 } })
      })
    }, root)

    const syncLenisState = () => {
      if (!lenis) return
      const shouldStop = document.visibilityState !== 'visible' || Boolean(document.querySelector('dialog[open]')) || document.documentElement.dataset.motion === 'off'
      if (shouldStop) lenis.stop()
      else lenis.start()
    }
    syncLenisState()
    alignHash()
    document.addEventListener('visibilitychange', syncLenisState)
    window.addEventListener('portlink:dialog-state', syncLenisState)
    window.addEventListener(MOTION_CHANGE_EVENT, syncLenisState)
    // Images, CameraStage, Showreel and PlatformRoles settle layout after mount/load; refresh and re-align hash.
    const refresh = () => {
      // A forced refresh resets the scroll position mid-flight on an early fragment jump.
      ScrollTrigger.refresh(ScrollTrigger.isScrolling())
      alignHash()
    }
    const raf = requestAnimationFrame(() => refresh())
    const settleTimer = window.setTimeout(refresh, 180)
    window.addEventListener('load', refresh)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(settleTimer)
      INPUT.forEach(t => window.removeEventListener(t, markSetupInput, true))
      window.removeEventListener('load', refresh)
      document.removeEventListener('visibilitychange', syncLenisState)
      window.removeEventListener('portlink:dialog-state', syncLenisState)
      window.removeEventListener(MOTION_CHANGE_EVENT, syncLenisState)
      ctx.revert()
      restores.forEach(fn => fn())
      if (tick) gsap.ticker.remove(tick)
      if (onOutsideScroll) window.removeEventListener('scroll', onOutsideScroll)
      if (onHashChange) window.removeEventListener('hashchange', onHashChange)
      if (onScrollKeyDown) window.removeEventListener('keydown', onScrollKeyDown)
      stopJumps?.()
      lenis?.destroy()
      document.documentElement.style.removeProperty('scroll-behavior')
    }
  }, [motion, pathname])

  return null
}
