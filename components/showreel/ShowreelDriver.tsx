'use client'

/**
 * Drives the home showreel (Showreel.tsx, timeline.ts). Renders nothing.
 *
 * html[data-showreel] decides the layout. UnifiedShell's inline script sets it before first paint
 * when motion is allowed; this keeps it in step afterwards (reduced-motion change, the Motion toggle)
 * and boots or tears down the scene to match. It is never removed on unmount, so a soft navigation
 * back to the home renders the showreel layout from the first frame.
 *
 * Booted: one ScrollTrigger over the track gives p (Lenis updates it on fine pointers, native scroll
 * elsewhere); each tick writes only the styles whose value changed. Shaders and the sculpture are
 * created when their range is near, render only inside it and while the document is visible, and are
 * disposed on teardown, which also restores every touched element to its server markup.
 */
import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MOTION_CHANGE_EVENT } from '@/components/film/useFilm'
import { sample, panelScale, heroLetter, labelLetter, recordLetter, type Letter } from './timeline'
import { createShaderCanvas, HERO_LIGHT, EDGE_GLOW, type ShaderCanvas } from './gl'
import type { PMarkScene } from './pMarkScene'

/**
 * Points of the P in its 64-unit mask box (y down; lib/brand/portlink-mark.ts markBoxTransform).
 * P_CENTRE is the middle of its bounding box (x 12.96 to 52.6, y 0.79 to 64.5). P_STEM sits in the
 * stem, solid from x 13 to 23.6 between y 44 and 58 (measured in the browser; P_STEM is its centre): it
 * covers the whole stage before the first record letter shows, at 1440x900 and 390x844.
 */
const P_CENTRE = [32.78, 32.65] as const
const P_STEM = [18.3, 51] as const
const smoothstep = (t: number) => t * t * (3 - 2 * t)
/** Marquee passes over the whole track: calibrated so words drift at ~1.2x scroll speed on desktop while visible. */
const MARQUEE_LOOPS = 2

/**
 * Hardware WebGL only. On a software rasteriser every frame of a canvas is drawn on the CPU and read
 * back for compositing: measured 28.11.2026 in Chromium with SwiftShader, the sculpture's first frame
 * blocked the page for 1 104 ms and each later one for 50 ms or more. Those visitors keep the static
 * ground and the static P; the showreel itself still runs. failIfMajorPerformanceCaveat alone does
 * not catch SwiftShader, so the renderer name is read as well.
 */
const SOFTWARE_GL = /swiftshader|llvmpipe|softpipe|software|basic render/i
function webgl() {
  try {
    const g = document.createElement('canvas').getContext('webgl', { failIfMajorPerformanceCaveat: true })
    if (!g) return false
    const info = g.getExtension('WEBGL_debug_renderer_info')
    const renderer = String(g.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : g.RENDERER))
    g.getExtension('WEBGL_lose_context')?.loseContext()
    return !SOFTWARE_GL.test(renderer)
  } catch { return false }
}

function boot(root: HTMLElement): () => void {
  gsap.registerPlugin(ScrollTrigger)
  const q = (k: string) => root.querySelector<HTMLElement>(`[data-sr="${k}"]`)!
  const el = {
    stage: q('stage'), backdrop: q('backdrop'), glow: q('glow'), marquee: q('marquee'), rig: q('rig'), carousel: q('carousel'),
    hero: q('hero'), heroCopy: q('heroCopy'), slider: q('slider'), pan1: q('pan1'), pan2: q('pan2'),
    side1: q('side1'), side2: q('side2'), side3: q('side3'), panel: q('panel'), recordBody: q('recordBody'),
    finale: q('finale'), finaleCopy: q('finaleCopy'), finaleFrame: q('finaleFrame'), cta: q('cta'), rail: q('rail'), railTrack: q('railTrack'),
  }
  const maskGroup = root.querySelector<SVGGElement>('[data-sr="maskGroup"]')!
  const marqueeTrack = el.marquee.querySelector<HTMLElement>('.sr-marquee-track')
  const letters = (kind: string) => [...root.querySelectorAll<HTMLElement>(`[data-l="${kind}"]`)]
  const heroLetters = letters('hero')
  const labelLetters = letters('label')
  const recordLetters = [...letters('record'), ...letters('record2')]
  const sideLeads = [{ e: el.side1, base: 90 }, { e: el.side2, base: 180 }, { e: el.side3, base: 270 }].map(({ e, base }) => ({ e: e.querySelector<HTMLElement>('.sr-side-lead')!, base, company: e === el.side3 }))

  // Write cache: one DOM write per changed property; originals restored on teardown.
  const cache = new Map<HTMLElement, Record<string, string>>()
  const original = new Map<HTMLElement, string | null>()
  const w = (e: HTMLElement, prop: string, value: string) => {
    let c = cache.get(e)
    if (!c) { c = {}; cache.set(e, c); original.set(e, e.getAttribute('style')) }
    if (c[prop] === value) return
    c[prop] = value
    e.style.setProperty(prop, value)
  }
  // A layer faded to nothing is hidden too, so its text leaves hit testing and the accessibility tree.
  const fade = (e: HTMLElement, o: number) => {
    w(e, 'opacity', o.toFixed(3))
    w(e, 'visibility', o > 0.001 ? 'visible' : 'hidden')
  }
  const letter = (e: HTMLElement, l: Letter, u: number) => {
    w(e, 'transform', `translate3d(0, ${l.y.toFixed(2)}%, 0)`)
    w(e, 'filter', l.blur > 0.02 ? `blur(${(l.blur * u).toFixed(1)}px)` : 'none')
    w(e, 'opacity', l.opacity.toFixed(3))
  }

  // Geometry, read from the stage (CSS owns the numbers per layout).
  const geo = { W: 0, H: 0, u: 0, cw: 42, ch: 62, r: 27, fb: 40, cardW: 0, cardH: 0, boxW: 0, boxH: 0, maxPan: 0, railStops: [] as number[], h0f: 0.62 }
  const railCards = [...el.railTrack.children] as HTMLElement[]
  const measure = () => {
    const cs = getComputedStyle(el.stage)
    const num = (name: string, fallback: number) => parseFloat(cs.getPropertyValue(name)) || fallback
    geo.W = el.stage.clientWidth
    geo.H = el.stage.clientHeight
    geo.u = Math.min(geo.W, geo.H) / 100
    geo.h0f = num('--sr-h0f', 0.62)
    geo.cw = num('--sr-cw', 42); geo.ch = num('--sr-ch', 62); geo.r = num('--sr-r', 27); geo.fb = num('--sr-fb', 40)
    geo.cardW = el.hero.offsetWidth
    geo.cardH = el.hero.offsetHeight
    geo.boxW = el.slider.offsetWidth
    geo.boxH = el.slider.offsetHeight
    const vp = el.rail.clientWidth
    geo.maxPan = Math.max(0, el.railTrack.scrollWidth - vp + 3 * geo.u)
    // Phones (--sr-rail-snap: 1): the rail rests on one whole, centred card at a time, so a
    // neighbour only ever peeks in without its text (ASSESSMENT B9).
    geo.railStops = num('--sr-rail-snap', 0) ? railCards.map(card => Math.max(0, card.offsetLeft - (vp - card.offsetWidth) / 2)) : []
    cache.clear()
  }
  measure()

  const reflow = () => { measure(); dirty = true }
  root.querySelectorAll('img').forEach(img => { if (!img.complete) img.addEventListener('load', reflow, { once: true }) })

  // Pointer: hero tilt and the light field lean towards the cursor (fine pointers only).
  const fine = window.matchMedia('(pointer: fine)').matches
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 }
  const onPointer = (e: PointerEvent) => {
    tilt.tx = -((e.clientY / window.innerHeight) * 2 - 1) * 9
    tilt.ty = ((e.clientX / window.innerWidth) * 2 - 1) * 12
    const r = el.hero.getBoundingClientRect()
    heroLight?.setPointer((e.clientX - r.left) / Math.max(1, r.width), 1 - (e.clientY - r.top) / Math.max(1, r.height))
  }
  if (fine) window.addEventListener('pointermove', onPointer, { passive: true })

  // Scenes, created on demand, and never in the start-up task (ASSESSMENT C1): the WebGL probe and each
  // shader compile get an idle slot of their own after the first paint, one scene per slot.
  let gl = false
  let slotFree = false
  const idle = (cb: () => void) => {
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
    if (ric) { const id = ric(cb, { timeout: 1200 }); return () => window.cancelIdleCallback?.(id) }
    const id = window.setTimeout(cb, 120); return () => window.clearTimeout(id)
  }
  let cancelCreate = () => {}
  let cancelIdle = idle(() => { gl = webgl(); slotFree = true; dirty = true })
  const take = () => {
    if (!slotFree) return false
    slotFree = false
    cancelIdle = idle(() => { slotFree = true; dirty = true })
    return true
  }
  const wide = window.matchMedia('(min-width: 1024px)').matches
  let heroLight: ShaderCanvas | null = null
  let glow: ShaderCanvas | null = null
  let sculpture: PMarkScene | null = null
  let sculptureLoading = false
  let disposed = false
  const canvases: HTMLCanvasElement[] = []
  const mount = (slot: string, cls = 'sr-canvas') => {
    const host = root.querySelector<HTMLElement>(`[data-sr-slot="${slot}"]`)!
    const c = document.createElement('canvas')
    c.className = cls
    c.setAttribute('aria-hidden', 'true')
    host.appendChild(c)
    canvases.push(c)
    return { host, c }
  }
  const ensureHero = () => {
    if (heroLight || !gl || !take()) return
    const { host, c } = mount('hero-light')
    try { heroLight = createShaderCanvas(c, HERO_LIGHT, { fps: 36, pixelRatio: 1, onReady: () => { host.dataset.gl = 'ready' } }) } catch { heroLight = null }
  }
  const ensureGlow = () => {
    if (glow || !gl || !wide || !take()) return
    const { c } = mount('glow')
    try { glow = createShaderCanvas(c, EDGE_GLOW, { fps: 30, pixelRatio: 1 }) } catch { glow = null }
  }
  const ensureSculpture = () => {
    if (sculpture || sculptureLoading || !gl || !take()) return
    sculptureLoading = true
    // The three.js chunk evaluates in this slot; the scene is created in a later one, and builds
    // itself in further idle slots (pMarkScene), so no step shares a task with another.
    import('./pMarkScene').then(({ createPMarkScene }) => { cancelCreate = idle(() => {
      if (disposed) return
      const { host, c } = mount('sculpture')
      const narrow = window.matchMedia('(max-width: 767px)').matches
      sculpture = createPMarkScene(c, { pixelRatio: Math.min(window.devicePixelRatio || 1, narrow ? 1.5 : 1.75), assembly: 'manual', onFirstFrame: () => { host.dataset.gl = 'ready' } })
      const r = host.getBoundingClientRect()
      sculpture.resize(Math.max(1, host.clientWidth || r.width), Math.max(1, host.clientHeight || r.height))
      dirty = true
    }) }).catch(() => { /* the static P stays */ })
  }

  let p = 0
  let dirty = true
  let onScreen = false
  let docVisible = document.visibilityState === 'visible'
  const run = (scene: { start(): void; stop(): void } | null, on: boolean) => { if (!scene) return; if (on && onScreen && docVisible) scene.start(); else scene.stop() }

  function apply() {
    const f = sample(p)
    const { W, H, u } = geo
    const rtlSign = document.documentElement.dir === 'rtl' ? -1 : 1
    w(el.backdrop, 'opacity', f.backdrop.toFixed(3))
    w(el.glow, 'opacity', f.glow.toFixed(3))
    fade(el.marquee, f.marqueeOpacity)
    // The product words move with scroll only, never on their own (WCAG 2.2.2, ASSESSMENT C4).
    if (marqueeTrack) w(marqueeTrack, 'transform', `translateX(${(rtlSign * -((p * MARQUEE_LOOPS) % 1) * 50).toFixed(2)}%)`)
    w(el.marquee, 'filter', f.marqueeBlur > 0.1 ? `blur(${f.marqueeBlur.toFixed(1)}px)` : 'none')
    w(el.rig, 'transform', `translate3d(${(rtlSign * f.rigX * W / 100).toFixed(1)}px, ${(f.rigY * H / 100).toFixed(1)}px, 0)`)
    w(el.rig, '--rz', `${f.rigZ.toFixed(1)}px`)
    w(el.carousel, 'transform', `translateZ(${(-f.fly * geo.fb * u).toFixed(1)}px) rotateY(${f.carouselRotate.toFixed(2)}deg)`)

    // Hero card: clip from the full card to the carousel card, turn 90 degrees, step out to the radius.
    const ix = Math.max(0, (f.turn * (geo.cardW - geo.ch * u)) / 2)
    const iy = Math.max(0, (f.turn * (geo.cardH - geo.cw * u)) / 2)
    w(el.hero, 'clip-path', `inset(${iy.toFixed(1)}px ${ix.toFixed(1)}px round ${(2.2 * u).toFixed(1)}px)`)
    w(el.hero, 'transform', `rotateZ(${f.cardRotate.toFixed(2)}deg) translateZ(${(f.open * geo.r * u + 1).toFixed(1)}px)`)
    w(el.hero, 'opacity', f.heroVisible ? '1' : '0')
    fade(el.heroCopy, f.heroCopy)
    heroLetters.forEach((e, i) => letter(e, heroLetter(f, i, heroLetters.length), u))
    labelLetters.forEach((e, i) => letter(e, labelLetter(f, i), u))

    // Slider: from the portrait hero window to just past the carousel face (card plus 4 units, as the
    // reference does on desktop), by clip; tilt fades as it turns.
    const sw = Math.min(0.9 * W, 0.46 * H) * (1 - f.turn) + (geo.ch + 4) * u * f.turn
    const sh = geo.h0f * H * (1 - f.turn) + (geo.cw + 4) * u * f.turn
    const sx = Math.max(0, (geo.boxW - sw) / 2)
    const sy = Math.max(0, (geo.boxH - sh) / 2)
    w(el.slider, 'clip-path', `inset(${sy.toFixed(1)}px ${sx.toFixed(1)}px round ${(1.6 * u).toFixed(1)}px)`)
    w(el.slider, 'transform', `translate(-50%, -50%) rotateX(${(tilt.x * f.tilt).toFixed(2)}deg) rotateY(${(tilt.y * f.tilt).toFixed(2)}deg)`)
    w(el.pan1, 'transform', `translateX(${f.heroPan.toFixed(2)}%)`)
    w(el.pan2, 'transform', `translateX(${f.heroPan.toFixed(2)}%)`)

    // Side cards open out of the hero card's edge.
    const sideZ = (f.open * geo.r * u).toFixed(1)
    const side = (e: HTMLElement, base: number, opacity: number) => {
      w(e, 'transform', `rotateY(${base}deg) translateZ(${sideZ}px) scaleX(${f.sideScale.toFixed(4)})`)
      w(e, 'visibility', f.sidesVisible && opacity > 0 ? 'visible' : 'hidden')
      w(e, 'opacity', opacity.toFixed(3))
    }
    side(el.side1, 90, f.heroVisible ? 1 : 0)
    side(el.side2, 180, f.heroVisible ? 1 : 0)
    // A card's line shows only while that card faces the viewer, so no turning card ever lies over it.
    sideLeads.forEach(({ e, base, company }) => {
      const facing = Math.cos(((base + f.carouselRotate) * Math.PI) / 180)
      const o = Math.min(1, Math.max(0, (facing - 0.75) / 0.2))
      fade(e, company ? o * f.companyLead : o)
    })
    side(el.side3, 270, f.companyCardOpacity)

    // Into the P: the panel holds screen size while the carousel flies back and the P grows. The
    // point held at the centre of the screen moves from the middle of the P to its solid stem, so
    // the camera ends inside the letterform and the frame is navy.
    const s = panelScale(f, u, geo.r, geo.fb)
    w(el.panel, 'transform', `translate(-50%, calc(-50% - ${(f.panelRise * H / 100).toFixed(1)}px)) scale(${s.toFixed(4)})`)
    const k = (f.maskSize * u) / 64
    const m = smoothstep(Math.min(1, Math.max(0, (f.maskSize - 8) / 40)))
    const ax = P_CENTRE[0] + (P_STEM[0] - P_CENTRE[0]) * m
    const ay = P_CENTRE[1] + (P_STEM[1] - P_CENTRE[1]) * m
    const t = `translate(${(W / 2 - ax * k).toFixed(2)} ${(H / 2 - ay * k).toFixed(2)}) scale(${k.toFixed(4)})`
    if (maskGroup.getAttribute('transform') !== t) maskGroup.setAttribute('transform', t)
    recordLetters.forEach((e, i) => letter(e, recordLetter(f, i, recordLetters.length), u))
    fade(el.recordBody, f.recordCopy)
    w(el.recordBody, 'transform', `translateY(${((1 - f.recordCopy) * 3 * u).toFixed(1)}px)`)

    fade(el.cta, f.carouselCta)
    w(el.cta, 'transform', `translate(-50%, ${((1 - f.carouselCta) * 2.5 * H / 100).toFixed(1)}px)`)
    w(el.cta, 'pointer-events', f.carouselCta > 0.5 ? 'auto' : 'none')

    // Products rail.
    w(el.rail, 'visibility', f.railActive ? 'visible' : 'hidden')
    w(el.rail, 'transform', `translate(${(rtlSign * f.railX * W / 100).toFixed(1)}px, ${f.railY.toFixed(2)}%) scale(${f.railScale.toFixed(4)})`)
    let railX = f.railPan * geo.maxPan
    if (geo.railStops.length > 1) {
      const t = f.railPan * (geo.railStops.length - 1)
      const i = Math.min(geo.railStops.length - 2, Math.floor(t))
      const e = smoothstep(Math.min(1, Math.max(0, (t - i - 0.3) / 0.4)))
      railX = geo.railStops[i] + (geo.railStops[i + 1] - geo.railStops[i]) * e
      const active = String(i + Math.round(e))
      railCards.forEach((card, n) => { const on = String(n) === active; if (card.hasAttribute('data-active') !== on) card.toggleAttribute('data-active', on) })
    }
    w(el.railTrack, 'transform', `translateX(${(rtlSign * -railX).toFixed(1)}px)`)

    // Flight and finale.
    fade(el.finale, f.finaleVisible ? 1 : 0)
    w(el.finale, 'border-radius', `${f.finaleRadius.toFixed(1)}px`)
    // Full contrast as soon as the copy is legible; only the sculpture keeps fading (ASSESSMENT B14).
    fade(el.finaleCopy, Math.min(1, f.finaleCopy * 2.5))
    w(el.finaleCopy, 'transform', `translateY(${((1 - f.finaleCopy) * 6 * H / 100).toFixed(1)}px)`)
    fade(el.finaleFrame, f.finaleFrame)

    // Scenes.
    if (f.live.hero) ensureHero()
    run(heroLight, f.live.hero)
    if (f.live.glow) ensureGlow()
    run(glow, f.live.glow)
    if (f.live.finalePrep) ensureSculpture()
    if (sculpture) { sculpture.setAssemble(f.assemble); sculpture.setScroll(0.15 * (1 - f.assemble)) }
    run(sculpture, f.live.finale)
  }

  const trigger = ScrollTrigger.create({
    trigger: root.querySelector('[data-sr-track]'),
    start: () => `top ${parseFloat(getComputedStyle(el.stage).top) || 0}px`,
    end: 'bottom bottom',
    invalidateOnRefresh: true,
    onUpdate: self => { p = self.progress; dirty = true },
    onRefresh: self => { measure(); p = self.progress; dirty = true; heroLight?.resize(); glow?.resize(); if (sculpture) { const h = root.querySelector<HTMLElement>('[data-sr-slot="sculpture"]')!; sculpture.resize(h.clientWidth, h.clientHeight) } },
  })
  p = trigger.progress

  // The stage is on screen from the track's top entering until its bottom leaves.
  const io = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; dirty = true })
  io.observe(root.querySelector('[data-sr-track]')!)
  const onVis = () => { docVisible = document.visibilityState === 'visible'; dirty = true }
  document.addEventListener('visibilitychange', onVis)

  const tick = () => {
    if (fine) {
      const dx = tilt.tx - tilt.x
      const dy = tilt.ty - tilt.y
      if (Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01) { tilt.x += dx * 0.1; tilt.y += dy * 0.1; if (p < 0.1) dirty = true }
    }
    if (!dirty) return
    dirty = false
    apply()
  }
  gsap.ticker.add(tick)
  apply()

  return () => {
    disposed = true
    cancelIdle()
    cancelCreate()
    gsap.ticker.remove(tick)
    trigger.kill()
    io.disconnect()
    document.removeEventListener('visibilitychange', onVis)
    if (fine) window.removeEventListener('pointermove', onPointer)
    heroLight?.dispose(); glow?.dispose(); sculpture?.dispose()
    canvases.forEach(c => { const host = c.parentElement; c.remove(); if (host) delete host.dataset.gl })
    original.forEach((style, e) => { if (style === null) e.removeAttribute('style'); else e.setAttribute('style', style) })
    maskGroup.removeAttribute('transform')
  }
}

export default function ShowreelDriver() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-sr-root]')
    if (!root) return
    const html = document.documentElement
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    let teardown: (() => void) | null = null
    let alive = true
    const sync = () => {
      if (!alive) return
      const manual = html.dataset.motion
      const motionOn = manual === 'on' || (!mq.matches && manual !== 'off')
      const wasOn = html.dataset.showreel === '1'
      const track = root.querySelector<HTMLElement>('[data-sr-track]')
      const beforeScrollY = window.scrollY
      const trackRect = track?.getBoundingClientRect()
      const trackTop = trackRect ? trackRect.top + beforeScrollY : 0
      const trackBottom = trackRect ? trackRect.bottom + beforeScrollY : 0

      const beforeDocHeight = document.documentElement.scrollHeight
      const anchorScroll = () => {
        const afterDocHeight = document.documentElement.scrollHeight
        const delta = beforeDocHeight - afterDocHeight
        let nextY: number | null = null
        if (beforeScrollY > trackBottom) {
          nextY = Math.max(0, Math.round(beforeScrollY - delta))
        } else if (beforeScrollY >= trackTop) {
          nextY = 0
        }
        if (nextY !== null) {
          const targetY = nextY
          window.scrollTo({ top: targetY, behavior: 'instant' })
          requestAnimationFrame(() => {
            window.scrollTo({ top: targetY, behavior: 'instant' })
            ScrollTrigger.refresh()
          })
        }
      }

      if (motionOn) {
        html.dataset.showreel = '1'
        if (!teardown) teardown = boot(root)
        if (!wasOn) {
          anchorScroll()
          ScrollTrigger.refresh()
        }
      } else {
        delete html.dataset.showreel
        teardown?.()
        teardown = null
        if (wasOn) anchorScroll()
        ScrollTrigger.refresh()
      }
    }
    // First boot after the first paint that shows the H1, in a task of its own (ASSESSMENT C1). The
    // stage is laid out by CSS from html[data-showreel] already, so the wait shifts nothing.
    let timer = 0
    const frame = requestAnimationFrame(() => { timer = window.setTimeout(sync, 0) })
    mq.addEventListener('change', sync)
    window.addEventListener(MOTION_CHANGE_EVENT, sync)
    return () => {
      alive = false
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      mq.removeEventListener('change', sync)
      window.removeEventListener(MOTION_CHANGE_EVENT, sync)
      teardown?.()
    }
  }, [])
  return null
}
