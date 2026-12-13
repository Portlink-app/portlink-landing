#!/usr/bin/env node
/**
 * Grid contract check (ASSESSMENT-2026-11-28.md F, fix plan step 4). The contract lives in
 * app/master-palette.css: --ds-container, --u-gutter, --u-cols, --u-gap, --u-section, .unified-wrap, .u-grid.
 *
 * Static (default): every stylesheet and inline style the new-design pages load (SCOPE) must use
 *   spacing   px or rem values in margin, padding and gap on the --pl-space scale
 *             (0 4 8 12 16 20 24 32 40 48 64 80 96 128 px);
 *   container width, max-width, min-width or inline-size of 720 px or more only as var(--ds-container);
 *   radius    border-radius of 0, 4, 8, 12 or 16 px, or 50 % (dots). No pills.
 * An exception lives in scripts/grid-allowlist.txt, one per line: `file :: text in the declaration :: reason`.
 *
 * --live: loads the new-design routes at 1440, 1280, 768 and 390 and fails when a section-level block
 *   starts more than 3 px off a column line: every h2, every child of .unified-wrap, and every child of a
 *   grid that spans the whole container. Column lines come from the container and the computed
 *   --u-cols and --u-gap. BASE=http://127.0.0.1:4462 (default).
 *
 *   node scripts/check-grid.mjs            static
 *   node scripts/check-grid.mjs --selftest proves each static rule and the allowlist fire
 *   node scripts/check-grid.mjs --live     runtime column lines (needs a running server)
 *   node scripts/check-grid.mjs --selftest-live  proves --live catches two planted 20 px offsets
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createRequire } from 'node:module'

const ROOT = new URL('..', import.meta.url).pathname
const SCALE = new Set([0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128])
const RADII = new Set([0, 4, 8, 12, 16])

/** What the new-design pages load. The coded scene replicas inside PlatformExplorer (components/scenes/*
 *  except PlatformExplorer itself) copy the product's own UI density, like the product captures do, and
 *  are not page layout. Step 5 added the pages rebuilt on the shell (team, contact, privacy, 404),
 *  the topic page modal body, the restyled Seatrade shell and the whole Grieg Connect page (scope
 *  correction 28.11.2026: every page on the new design). The bodies still kept as they are
 *  (components/seatrade/*, InnovasjonNorgeSection and the /harbour/ film) stay out until rebuilt. */
export const SCOPE = [
  'app/globals.css',
  'app/master-palette.css',
  'app/(default)/(product)/product.css',
  'components/unified', 'components/showreel', 'components/product', 'components/brand',
  'components/platform-surfaces', 'components/embark-surfaces', 'components/i18n',
  'components/acquisition/ProductJourney.module.css',
  'components/sections/AccessSection.tsx', 'components/sections/AccessSection.module.css',
  'components/sections/TeamProofSection.tsx', 'components/sections/TeamProofSection.module.css',
  'components/scenes/PlatformExplorer.tsx', 'components/scenes/PlatformExplorer.module.css',
  'components/contact/ContactForm.tsx',
  'app/(default)/team/page.tsx', 'app/(default)/contact/page.tsx', 'app/(default)/help/page.tsx', 'app/(default)/privacy/page.tsx', 'app/global-not-found.tsx', 'app/(default)/not-found.tsx', 'components/NotFoundContent.tsx',
  'components/acquisition/ProductFragment.tsx',
  'components/seatrade/Shell.tsx', 'components/havn',
  'components/embark-docs/docs.css',
  'components/resources',
  'components/embark-verticals',
  'components/customers',
]

const files = () => SCOPE.flatMap(p => {
  const abs = join(ROOT, p)
  if (!existsSync(abs)) return []
  if (/\.(css|tsx)$/.test(p)) return [abs]
  return readdirSync(abs).filter(f => /\.(css|tsx)$/.test(f)).map(f => join(abs, f))
})

const px = (num, unit) => unit === 'rem' ? Number(num) * 16 : Number(num)
const lengths = (value) => [...value.matchAll(/(-?\d*\.?\d+)(px|rem)\b/g)].map(m => ({ v: Math.abs(px(m[1], m[2])), raw: m[0] }))

/** One declaration -> problems. kind: spacing | container | radius | null. */
export function judge(prop, value) {
  const p = prop.replace(/[A-Z]/g, c => '-' + c.toLowerCase())
  const out = []
  if (/^(margin|padding)(-[a-z]+)*$|^(row-|column-)?gap$/.test(p)) {
    for (const l of lengths(value)) if (!SCALE.has(Math.round(l.v * 100) / 100)) out.push(`spacing ${l.raw} is off the --pl-space scale`)
  } else if (/^(max-|min-)?(width|inline-size)$|^max-inline-size$/.test(p)) {
    if (!/var\(--landing-container[,)]/.test(value)) for (const l of lengths(value)) if (l.v >= 720) out.push(`container width ${l.raw}: use var(--landing-container)`)
  } else if (/^border(-[a-z]+)*-radius$/.test(p)) {
    for (const l of lengths(value)) if (!RADII.has(l.v)) out.push(`radius ${l.raw} is not 4, 8, 12 or 16`)
    for (const m of value.matchAll(/(\d+)%/g)) if (m[1] !== '50') out.push(`radius ${m[0]} is not 50 %`)
  }
  return out
}

/** CSS declarations and JSX inline style properties, with line numbers. */
export function declarations(src, isTsx) {
  const out = []
  const lineOf = (i) => src.slice(0, i).split('\n').length
  if (!isTsx) {
    const clean = src.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '))
    for (const m of clean.matchAll(/([a-z-]+)\s*:\s*([^;{}]+?)\s*(?=;|})/g)) out.push({ prop: m[1], value: m[2], line: lineOf(m.index), text: m[0] })
  } else {
    // Inline style objects: camelCase keys with a number (px) or a string value.
    for (const m of src.matchAll(/\b(padding\w*|margin\w*|gap|rowGap|columnGap|borderRadius|border\w*Radius|maxWidth|minWidth|width)\s*:\s*(?:'([^']*)'|"([^"]*)"|(-?\d+(?:\.\d+)?)(?![\w.]))/g)) {
      const value = m[2] ?? m[3] ?? `${m[4]}px`
      out.push({ prop: m[1], value, line: lineOf(m.index), text: m[0] })
    }
  }
  return out
}

export function loadAllowlist(text) {
  return text.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(l => {
    const [file, needle, reason] = l.split('::').map(s => s.trim())
    if (!file || !needle || !reason) throw new Error(`grid-allowlist: needs "file :: text :: reason": ${l}`)
    return { file, needle, reason }
  })
}

export function lint(entries, allow) {
  const problems = []
  let count = 0
  for (const { file, src } of entries) {
    for (const d of declarations(src, file.endsWith('.tsx'))) {
      count++
      for (const why of judge(d.prop, d.value)) {
        if (allow.some(a => a.file === file && d.text.includes(a.needle))) continue
        problems.push(`${file}:${d.line}  ${d.text.trim()}  (${why})`)
      }
    }
  }
  return { problems, count }
}

const allowPath = join(ROOT, 'scripts/grid-allowlist.txt')

if (process.argv.includes('--selftest')) {
  const planted = [{ file: 'x.css', src: `.a{padding:14px 16px}.b{max-width:1100px}.c{border-radius:2rem}.d{gap:clamp(28px,4vw,44px)}.ok{padding:var(--pl-space-4) 24px;max-width:var(--landing-container);width:min(100%,390px);border-radius:50%}.e{margin:0 0 .9rem}.f{border-radius:20px}.g{padding:1px}` },
    { file: 'y.tsx', src: `<div style={{ padding: 18, maxWidth: '1100px', borderRadius: 9999, gap: 12 }} />` }]
  const allow = loadAllowlist('x.css :: padding:1px :: planted exception')
  const { problems } = lint(planted, allow)
  const want = [/x\.css.*14px/, /x\.css.*1100px/, /x\.css.*2rem/, /x\.css.*28px/, /x\.css.*44px/, /x\.css.*\.9rem/, /x\.css.*20px/, /y\.tsx.*padding: 18/, /y\.tsx.*1100px/, /y\.tsx.*9999/]
  const missing = want.filter(re => !problems.some(p => re.test(p)))
  const falsePos = problems.filter(p => /\.ok|padding:1px|gap: 12|390px|50%/.test(p))
  const ok = !missing.length && !falsePos.length && problems.length === want.length
  console.log(ok ? `check-grid selftest: ok (${problems.length} planted violations caught, allowlist and valid values pass)` : `check-grid selftest: FAIL\nmissing ${missing.join(' ')}\nfalse positives ${falsePos.join(' | ')}\n${problems.join('\n')}`)
  process.exit(ok ? 0 : 1)
}

const plant = process.argv.includes('--selftest-live')
if (process.argv.includes('--live') || plant) {
  const require = createRequire(import.meta.url)
  let pw
  if (process.env.PLAYWRIGHT_MODULE) pw = require(process.env.PLAYWRIGHT_MODULE)
  else try { pw = require('playwright') } catch { pw = require('/Users/nyx/.hermes/node/lib/node_modules/@playwright/cli/node_modules/playwright') }
  const BASE = process.env.BASE ?? 'http://127.0.0.1:4462'
  const routes = plant ? ['/'] : (process.argv.includes('--routes') ? process.argv[process.argv.indexOf('--routes') + 1] : '/,/platform/,/embark/,/wheelhouse/,/customers/vela-nordic/,/team/,/contact/,/privacy/,/portlink/planning/,/portlink/coordination/,/portlink/accounts/,/embark/departures/,/embark/capacity/,/embark/bookings/,/embark/help/,/embark/guides/,/embark/help/getting-started/create-your-first-tour/,/embark/guides/avoid-overbooking-boat-tours/,/no-such-page/,/portlink+griegconnect/').split(',')
  const widths = plant ? [[1440, 900]] : [[1440, 900], [1280, 800], [768, 1024], [390, 844]]
  const browser = await pw.chromium.launch()
  const problems = []
  let measured = 0
  for (const [w, h] of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })
    await ctx.addCookies([{ name: 'pl_consent', value: 'v4.1.analytics-0_remember-0', url: BASE }])
    const page = await ctx.newPage()
    for (const route of routes) {
      await page.goto(BASE + route, { waitUntil: 'load' })
      // --selftest-live: push one intro paragraph and the access form column 20 px off their column lines.
      if (plant) await page.addStyleTag({ content: '#suite .u-intro > p, #access .unified-wrap > :nth-child(2) { margin-left: 20px !important }' })
      const res = await page.evaluate(() => {
        const root = document.querySelector('[data-unified]')
        const cs = getComputedStyle(root)
        const cols = Number(cs.getPropertyValue('--u-cols'))
        const wrap = document.querySelector('main .unified-wrap')
        const wr = wrap.getBoundingClientRect()
        // --u-gap computes to a rem string; a probe resolves it to px the way layout does.
        const probe = document.createElement('div')
        probe.style.cssText = 'position:absolute;visibility:hidden;column-gap:var(--u-gap)'
        wrap.append(probe)
        const gap = parseFloat(getComputedStyle(probe).columnGap)
        probe.remove()
        const col = (wr.width - (cols - 1) * gap) / cols
        const lines = Array.from({ length: cols }, (_, k) => wr.left + k * (col + gap))
        const visible = (e) => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; for (let x = e; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || s.position === 'fixed' || x.getAttribute('aria-hidden') === 'true') return false } return true }
        // Decorative layers, product captures and coded product UI ([data-ui], .ps) keep their own inner layout.
        const skip = (e) => e.closest('[data-sr-root], .u-marquee, .cap, .ps, [data-ui], figure figcaption, dialog, .unified-products-panel, .unified-header')
        const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + ` "${(e.textContent || '').trim().slice(0, 32)}"`
        const set = new Set()
        document.querySelectorAll('main h2').forEach(e => set.add(e))
        // A wrap that is a flex row (a row of links) starts once: its first item is the block start.
        document.querySelectorAll('main .unified-wrap').forEach(w => { const kids = [...w.children]; for (const c of /flex/.test(getComputedStyle(w).display) ? kids.slice(0, 1) : kids) set.add(c) })
        document.querySelectorAll('main *').forEach(g => {
          const s = getComputedStyle(g)
          if (!/grid/.test(s.display)) return
          // Only a grid whose content box spans the container lays blocks out on the page columns;
          // a padded card's inner grid is the card's own layout (the card itself is measured).
          const r = g.getBoundingClientRect()
          const pl = parseFloat(s.paddingLeft) + parseFloat(s.borderLeftWidth), pr = parseFloat(s.paddingRight) + parseFloat(s.borderRightWidth)
          if (Math.abs(r.left + pl - wr.left) > 3 || Math.abs(r.width - pl - pr - wr.width) > 3) return
          if (g.matches('[role="tablist"]')) return  // one control; the tablist itself is measured
          for (const c of g.children) set.add(c)
        })
        const out = []
        let n = 0
        for (const e of set) {
          if (skip(e) || !visible(e)) continue
          if (getComputedStyle(e).position === 'absolute') continue
          n++
          const left = e.getBoundingClientRect().left
          const off = Math.min(...lines.map(l => Math.abs(left - l)))
          if (off > 3) out.push(`${name(e)} starts at x ${left.toFixed(0)}, ${off.toFixed(0)} px off a column line`)
        }
        return { n, out, cols, gap, wrap: [Math.round(wr.left), Math.round(wr.width)] }
      })
      measured += res.n
      for (const p of res.out) problems.push(`${w} ${route}: ${p}`)
    }
    await ctx.close()
  }
  await browser.close()
  if (plant) {
    const ok = problems.some(p => /Plan the call/.test(p)) && problems.some(p => /form|Step 1/.test(p))
    console.log(ok ? `check-grid --selftest-live: ok (${problems.length} planted offsets caught)` : `check-grid --selftest-live: FAIL\n${problems.join('\n')}`)
    process.exit(ok ? 0 : 1)
  }
  console.log(`check-grid --live: ${measured} section-level blocks on ${routes.length} routes at 1440/1280/768/390`)
  if (problems.length) { console.log(`check-grid --live: ${problems.length} FAIL`); for (const p of problems) console.log(`  ${p}`); process.exit(1) }
  console.log('check-grid --live: 0 FAIL')
  process.exit(0)
}

const allow = existsSync(allowPath) ? loadAllowlist(readFileSync(allowPath, 'utf8')) : []
const entries = files().map(abs => ({ file: relative(ROOT, abs), src: readFileSync(abs, 'utf8') }))
const { problems, count } = lint(entries, allow)
const used = allow.filter(a => entries.some(e => e.file === a.file && e.src.includes(a.needle)))
const stale = allow.filter(a => !used.includes(a))
if (stale.length) problems.push(...stale.map(a => `grid-allowlist: stale entry, nothing matches: ${a.file} :: ${a.needle}`))
console.log(`check-grid: ${count} declarations in ${entries.length} files, ${allow.length} allowlisted`)
if (problems.length) { console.log(`check-grid: ${problems.length} FAIL`); for (const p of problems) console.log(`  ${p}`); process.exit(1) }
console.log('check-grid: 0 FAIL')
