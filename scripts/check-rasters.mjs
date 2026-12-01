#!/usr/bin/env node
/**
 * Raster check (ASSESSMENT-2026-11-28.md, fix plan step 2 gate 1). Loads every page in a real browser
 * at 1440 and 1280 (2x), 768 (2x) and 390 (3x, touch), in Chromium and WebKit, scrolls it so lazy
 * images load, samples the home showreel at its resting frames, and measures every visible raster:
 *
 *   density   served pixels per device pixel. FAIL below 1 (2x widths) or 0,9 (3x phone).
 *   text      the capture's own smallest body text as rendered: its size in the product (CAPTURES,
 *             1x CSS px) x the capture's pixel ratio x the rendered scale. FAIL below 11 px.
 *   letterbox share of the image's box (or its frame) left empty by `contain`. FAIL above 8 %.
 *   focus     a `cover` image that is actually cropped, with no data-focus or inline
 *             object-position on it or its wrapper. FAIL.
 *
 *   node scripts/check-rasters.mjs                     every route, both engines, 4 widths
 *   node scripts/check-rasters.mjs --routes /,/embark/ --engines chromium --widths 390
 *   BASE=http://127.0.0.1:4462 (default) ; --json <file> writes every measurement
 *   node scripts/check-rasters.mjs --selftest          proves each rule fires on a planted page
 *
 * Images under 48 CSS px, hidden, transparent or not yet decoded are skipped, as are SVGs.
 */
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import http from 'node:http'

const require = createRequire(import.meta.url)
let pw
// PLAYWRIGHT_MODULE points at another installed playwright(-core) whose browser builds are on disk (e.g. a WebKit revision).
if (process.env.PLAYWRIGHT_MODULE) pw = require(process.env.PLAYWRIGHT_MODULE)
else try { pw = require('playwright') } catch { pw = require('/Users/nyx/.hermes/node/lib/node_modules/@playwright/cli/node_modules/playwright') }

const arg = (name, fallback) => { const i = process.argv.indexOf(name); return i > -1 ? process.argv[i + 1] : fallback }
const BASE = process.env.BASE ?? 'http://127.0.0.1:4462'
export const ROUTES = ['/', '/platform/', '/embark/', '/wheelhouse/', '/portlink/', '/team/', '/contact/', '/privacy/',
  '/portlink/planning/', '/portlink/coordination/', '/portlink/accounts/', '/embark/departures/', '/embark/capacity/', '/embark/bookings/',
  '/innovasjon-norge/', '/seatrade/', '/portlink+griegconnect/', '/this-page-does-not-exist/']
const WIDTHS = { 1440: { width: 1440, height: 900, dpr: 2 }, 1280: { width: 1280, height: 800, dpr: 2 }, 768: { width: 768, height: 1024, dpr: 2 }, 390: { width: 390, height: 844, dpr: 3 } }
/**
 * Product captures: smallest body text in the product (CSS px) and the CSS width of the screen that
 * was captured. Rendered text = textPx x displayed width / cssWidth, whichever derivative is served.
 * Inside a CaptureFrame the spec comes from lib/unified-media.ts via its data-capture attribute; this
 * table is only the fallback for rasters placed outside CaptureFrame (legacy and topic pages).
 */
export const CAPTURES = [
  { match: /portlink-ch4-gangway-signoff-mobile/, textPx: 12, cssWidth: 390 },
  { match: /\/product-pages\/d14\//, textPx: 13, cssWidth: 1440 },
  { match: /\/wheelhouse\/.*-390-/, textPx: 13, cssWidth: 390 },
  { match: /\/wheelhouse\//, textPx: 13, cssWidth: 1440 },
]
/** Showreel resting frames on the home page (g on the timeline, see components/showreel/timeline.ts). */
const SHOWREEL_G = [0, 0.13, 0.18, 0.24, 0.36, 0.95, 1.3, 1.6]

const measure = async (captures) => {
  const out = []
  // naturalWidth is divided by the density srcset picked; the file's own size comes from a plain load.
  const files = (window.__rasterFiles ??= new Map())
  const fileSize = (u) => files.get(u) ?? files.set(u, new Promise(res => { const i = new Image(); i.onload = () => res([i.naturalWidth, i.naturalHeight]); i.onerror = () => res(null); i.src = u })).get(u)
  const src = (img) => img.currentSrc || img.src
  for (const img of document.querySelectorAll('img')) {
    const s = src(img)
    if (!s || /\.svg(\?|$)/.test(s) || !img.complete || !img.naturalWidth) continue
    const r = img.getBoundingClientRect()
    if (r.width < 48 || r.height < 48) continue
    let hidden = false
    for (let e = img; e && e !== document.body; e = e.parentElement) {
      const cs = getComputedStyle(e)
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.05) { hidden = true; break }
    }
    if (hidden) continue
    const cs = getComputedStyle(img)
    const fit = cs.objectFit
    const size = await fileSize(s)
    if (!size) continue
    const [nw, nh] = size
    const sx = r.width / nw, sy = r.height / nh
    const scale = fit === 'cover' ? Math.max(sx, sy) : fit === 'contain' || fit === 'scale-down' ? Math.min(sx, sy) : sx
    const contentW = nw * (fit === 'fill' ? sx : scale), contentH = nh * (fit === 'fill' ? sy : scale)
    // Letterbox: against the image box for `contain`, and against a framing parent that is larger. A
    // figure's caption is not part of the image's box, so its height is taken off the frame.
    const parent = img.parentElement?.matches('[class*="frame"], figure, picture') ? img.parentElement : null
    const frame = parent ? parent.getBoundingClientRect() : r
    const caption = parent?.matches('figure') ? [...parent.children].filter(c => c.matches('figcaption')).reduce((h, c) => h + c.getBoundingClientRect().height + parseFloat(getComputedStyle(c).marginTop || '0'), 0) : 0
    const box = { w: Math.max(r.width, frame.width), h: Math.max(r.height, frame.height - caption) }
    const shownW = Math.min(contentW, r.width), shownH = Math.min(contentH, r.height)
    const empty = 1 - (shownW * shownH) / (box.w * box.h)
    const cropped = fit === 'cover' && Math.abs(sx - sy) / Math.max(sx, sy) > 0.02
    const focus = [img, img.parentElement, img.parentElement?.parentElement].some(e => e && (e.hasAttribute('data-focus') || /object-position/.test(e.getAttribute('style') || '')))
    // The registry's own spec, published by CaptureFrame, wins; the pattern table covers rasters outside it.
    const pub = img.closest('[data-capture]')?.getAttribute('data-capture')?.split(' ').map(Number)
    const cap = pub ? { cssWidth: pub[0], textPx: pub[1] } : captures.find(c => new RegExp(c.match).test(s))
    // Edge-slicing guard: non-CameraStage CaptureFrame rasters must show >= 92 % of their width.
    const capRaster = img.closest('.cap-raster')
    const inCamera = Boolean(img.closest('.u-camera'))
    const visibleShare = capRaster && !inCamera && r.width > 0 ? Math.min(1, capRaster.getBoundingClientRect().width / r.width) : null
    out.push({ src: s.replace(location.origin, ''), css: [Math.round(r.width), Math.round(r.height)], natural: [nw, nh], fit, scale, empty, cropped, focus, visibleShare, textPx: cap ? cap.textPx * contentW / cap.cssWidth : null })
  }
  return out
}

async function run({ routes, engines, widths, json, base = BASE }) {
  const problems = []
  const rows = []
  const captures = CAPTURES.map(c => ({ ...c, match: c.match.source }))
  for (const name of engines) {
    const browser = await pw[name].launch()
    for (const wk of widths) {
      const v = WIDTHS[wk]
      const ctx = await browser.newContext({ viewport: { width: v.width, height: v.height }, deviceScaleFactor: v.dpr, isMobile: name === 'chromium' && v.dpr === 3, hasTouch: v.dpr === 3 })
      await ctx.addCookies([{ name: 'pl_consent', value: 'v4.1.analytics-0_remember-0', url: base }])
      const page = await ctx.newPage()
      for (const route of routes) {
        await page.goto(base + route, { waitUntil: 'load' }).catch(() => {})
        const states = []
        const sr = await page.$('[data-sr-track]')
        if (sr) for (const g of SHOWREEL_G) states.push(async () => {
          await page.evaluate(g => { const t = document.querySelector('[data-sr-track]'); const stage = document.querySelector('[data-sr="stage"]'); const top = t.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(stage).top) || 0); const len = t.offsetHeight - stage.offsetHeight; scrollTo(0, top + Math.min(1, g * 2000 / (+t.dataset.srVmax || 4750)) * len) }, g)
          return `g ${g}`
        })
        const H = await page.evaluate(() => document.documentElement.scrollHeight)
        const step = Math.round(v.height * 0.8)
        for (let y = sr ? await page.evaluate(() => { const t = document.querySelector('[data-sr-track]'); return t.getBoundingClientRect().bottom + scrollY }) : 0; y < H; y += step) {
          const yy = y
          states.push(async () => { await page.evaluate(y => scrollTo(0, y), yy); return `y ${yy}` })
        }
        const seen = new Map()
        for (const go of states) {
          const where = await go()
          await page.waitForTimeout(sr && where.startsWith('g') ? 700 : 250)
          await page.evaluate(() => Promise.all([...document.images].filter(i => {
            if (i.complete) return false
            const b = i.getBoundingClientRect()
            return b.width > 0 && b.top < innerHeight * 1.5 && b.bottom > -200
          }).map(i => new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 1500) }))))
          for (const m of await page.evaluate(measure, captures)) {
            const key = `${m.src}|${m.css.join('x')}`
            if (!seen.has(key)) seen.set(key, { ...m, where })
          }
        }
        for (const m of seen.values()) {
          const density = 1 / (m.scale * v.dpr)
          const tag = `${name} ${wk} ${route} [${m.where}] ${m.src} ${m.css.join('x')}`
          const row = { engine: name, width: wk, route, ...m, density }
          rows.push(row)
          const minDensity = v.dpr === 3 ? 0.9 : 1
          if (density < minDensity - 1e-3) problems.push(`${tag}: density ${density.toFixed(2)} < ${minDensity}`)
          if (m.textPx !== null && m.textPx < 11) problems.push(`${tag}: capture text ${m.textPx.toFixed(1)} px < 11`)
          if (m.fit !== 'cover' && m.empty > 0.08) problems.push(`${tag}: letterbox ${(m.empty * 100).toFixed(0)} % > 8 %`)
          if (m.cropped && !m.focus) problems.push(`${tag}: cover image without a focal point`)
          if (m.visibleShare !== null && m.visibleShare < 0.92) problems.push(`${tag}: edge-sliced capture (${Math.round(m.visibleShare * 100)} % visible < 92 %)`)
        }
      }
      await ctx.close()
    }
    await browser.close()
  }
  if (json) writeFileSync(json, JSON.stringify(rows, null, 1))
  return { problems, rows }
}

if (process.argv.includes('--selftest')) {
  // One page that breaks each rule once, and one image that passes all four.
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64')
  const big = await require('sharp')({ create: { width: 2000, height: 2000, channels: 3, background: '#ffffff' } }).png().toBuffer()
  const server = http.createServer((req, res) => {
    if (req.url.startsWith('/img/')) { res.setHeader('content-type', 'image/png'); return res.end(png) }
    if (req.url.startsWith('/product-pages/')) { res.setHeader('content-type', 'image/png'); return res.end(big) }
    if (req.url.startsWith('/big/')) { res.setHeader('content-type', 'image/png'); return res.end(big) }
    res.setHeader('content-type', 'text/html')
    res.end(`<!doctype html><body style="margin:0">
      <img id="soft" src="/img/a.png" style="width:200px;height:200px">
      <div class="frame" style="width:400px;height:200px"><img id="box" src="/img/b.png" style="width:400px;height:200px;object-fit:contain"></div>
      <img id="cover" src="/img/c.png" style="width:300px;height:100px;object-fit:cover">
      <img id="cap" src="/product-pages/d14/x.png" style="width:100px;height:100px">
      <figure style="margin:0;width:400px"><img src="/img/e.png" style="display:block;width:400px;height:100px;object-fit:contain"><figcaption style="height:80px">a caption does not hide a letterbox</figcaption></figure>
      <figure style="margin:0;width:200px"><img src="/big/f.png" style="display:block;width:200px;height:200px"><figcaption style="height:120px">a caption is not empty image box</figcaption></figure>
      <div class="cap"><div class="cap-raster" style="width:400px;height:250px;overflow:hidden"><img id="sliced" src="/big/g.png" style="display:block;width:800px;height:500px;max-width:none"></div></div>
    </body>`)
  })
  await new Promise(r => server.listen(0, '127.0.0.1', r))
  const { problems } = await run({ routes: ['/'], engines: ['chromium'], widths: [1440], json: null, base: `http://127.0.0.1:${server.address().port}` }).catch(e => ({ problems: [String(e)] }))
  server.close()
  const want = [/#?soft|a\.png.*density/, /b\.png.*letterbox/, /c\.png.*without a focal point/, /x\.png.*capture text/, /e\.png.*letterbox/, /g\.png.*edge-sliced/]
  const ok = want.every(re => problems.some(p => re.test(p))) && !problems.some(p => /f\.png/.test(p))
  console.log(ok ? `check-rasters selftest: ok (${problems.length} planted failures caught)` : `check-rasters selftest: FAIL\n${problems.join('\n')}`)
  process.exit(ok ? 0 : 1)
}

const routes = arg('--routes', ROUTES.join(',')).split(',')
const engines = arg('--engines', 'chromium,webkit').split(',')
const widths = arg('--widths', '1440,1280,768,390').split(',').map(Number)
const { problems, rows } = await run({ routes, engines, widths, json: arg('--json', null) })
console.log(`check-rasters: ${rows.length} raster placements measured on ${routes.length} routes, ${engines.join(' + ')}, ${widths.join('/')} px`)
if (problems.length) { console.log(`check-rasters: ${problems.length} FAIL`); for (const p of problems) console.log(`  ${p}`); process.exit(1) }
console.log('check-rasters: 0 FAIL')
