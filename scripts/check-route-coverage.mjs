#!/usr/bin/env node
/**
 * Rendered route coverage, read from a running production server (`next start`).
 *
 * Crawls every route reachable from the seeds below, through server HTML only (every page here is
 * server rendered, so its links and form fields are in the HTML), and records per route: status,
 * whether it is on the new design (`data-unified` on the page shell), its internal links and its
 * form field names.
 *
 *   node scripts/check-route-coverage.mjs --base http://127.0.0.1:4462 --snapshot <file>
 *       writes the snapshot (run once before a redesign).
 *   node scripts/check-route-coverage.mjs --base http://127.0.0.1:4462 --kept <file>
 *       fails when a route, a link or a form field from the snapshot is gone.
 *   node scripts/check-route-coverage.mjs --base http://127.0.0.1:4462
 *       the design gate (ASSESSMENT-2026-11-28.md step 5): fails when a link on a new-design page
 *       lands on a page that is not on the new design, or when a route does not return its
 *       expected status.
 *
 *   Every mode also reads /sitemap.xml: every listed URL must answer 200 on the new design, and
 *   every page must answer with the robots rule lib/routes.ts gives this build (noindex, nofollow
 *   on every non-production build; pass --production for a build made with CONTEXT=production).
 *
 * Run with tsx (`npm run check:routes -- --base ...`): the route list is lib/routes.ts, the same
 * list the sitemap and every page's robots metadata read (fix plan step 8, E3).
 *
 * The rendered crawl exists because the source scanner (wiring-snapshot.mjs) reads only literal
 * href attributes and misses links built from data and form fields rendered by components.
 */
import { readFileSync, writeFileSync } from 'node:fs'

const args = process.argv.slice(2)
const opt = name => { const i = args.indexOf(`--${name}`); return i === -1 ? undefined : args[i + 1] }
const base = (opt('base') ?? 'http://127.0.0.1:4462').replace(/\/$/, '')
const snapshotOut = opt('snapshot')
const keptIn = opt('kept')
const asJson = args.includes('--json')

/** Every page a visitor can reach, with the status it must answer: lib/routes.ts, one list. */
const { SITE_ROUTES, REDIRECT_ROUTES } = await import('../lib/routes.ts')
const production = args.includes('--production')
export const EXPECTED = Object.fromEntries(SITE_ROUTES.filter(r => !/^\/leads\//.test(r.path)).map(r => [r.path, r.status]))
const ROBOTS = Object.fromEntries(SITE_ROUTES.map(r => [r.path, production ? r : { index: false, follow: false }]))
/** Routes that answer with a redirect and are not pages (target is checked separately). */
const REDIRECTS = new Set(REDIRECT_ROUTES)
/** Not part of the public site. */
const SKIP = [/^\/api\//, /^\/leads\//, /^\/_next\//]

const decode = s => s.replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"')
const pathOf = href => {
  const u = new URL(decode(href), `${base}/`)
  if (u.origin !== new URL(base).origin) return null
  let p = u.pathname
  if (!p.endsWith('/') && !/\.[a-z0-9]+$/i.test(p)) p += '/'
  return p
}

async function load(path) {
  const res = await fetch(base + path, { redirect: 'manual' })
  const html = res.status >= 300 && res.status < 400 ? '' : await res.text()
  const unified = /<div[^>]*\sdata-unified(="[^"]*")?[\s>]/.test(html)
  const links = [...html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map(m => decode(m[1]))
    .filter(h => !/^(mailto:|tel:|https?:\/\/(?!127\.0\.0\.1))/.test(h) || h.startsWith(base))
  const inputs = [...html.matchAll(/<(?:input|select|textarea)\b[^>]*\sname="([^"]+)"/g)].map(m => m[1])
  // All robots metas: Next adds its own `noindex` on a 404 beside the page's; crawlers combine them.
  const robots = [...html.matchAll(/<meta name="robots" content="([^"]*)"/g)].map(m => m[1])
  return { status: res.status, location: res.headers.get('location'), unified, robots, links: [...new Set(links)].sort(), inputs: [...new Set(inputs)].sort() }
}

const pages = {}
const queue = Object.keys(EXPECTED)
while (queue.length) {
  const path = queue.shift()
  if (pages[path] || SKIP.some(r => r.test(path))) continue
  pages[path] = await load(path)
  for (const href of pages[path].links) {
    const p = pathOf(href)
    if (!p || /\.[a-z0-9]+\/?$/i.test(p) || SKIP.some(r => r.test(p))) continue
    if (!pages[p] && !queue.includes(p)) queue.push(p)
  }
}

const problems = []
// The sitemap and the robots rule hold in every mode (fix plan step 8 gate).
const sitemapRes = await fetch(`${base}/sitemap.xml`)
const listed = sitemapRes.ok ? [...(await sitemapRes.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname) : []
if (!sitemapRes.ok) problems.push(`/sitemap.xml: status ${sitemapRes.status}`)
for (const path of listed) {
  const page = pages[path] ?? (pages[path] = await load(path))
  if (page.status !== 200) problems.push(`sitemap ${path}: status ${page.status}`)
  else if (!page.unified) problems.push(`sitemap ${path}: not on the new design`)
}
// Structured data on the home page: parses, names the contact mailbox, and its logo and image exist.
{
  const { CONTACT_EMAIL } = await import('../lib/site.ts')
  const home = await (await fetch(`${base}/`)).text()
  const raw = home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1]
  let ld = null
  try { ld = raw ? JSON.parse(raw) : null } catch { /* reported below */ }
  if (!ld) problems.push('/: Organization JSON-LD missing or not valid JSON')
  else {
    if (ld.email !== CONTACT_EMAIL) problems.push(`/: JSON-LD email ${ld.email}, expected ${CONTACT_EMAIL}`)
    for (const key of ['logo', 'image']) {
      const res = await fetch(base + new URL(ld[key]).pathname, { method: 'HEAD' })
      if (res.status !== 200) problems.push(`/: JSON-LD ${key} ${new URL(ld[key]).pathname} answers ${res.status}`)
    }
  }
}
for (const [path, want] of Object.entries(ROBOTS)) {
  const page = pages[path]
  if (!page || page.status >= 300 && page.status !== 404) continue
  const expect = `${want.index ? 'index' : 'noindex'}, ${want.follow ? 'follow' : 'nofollow'}`
  const words = page.robots.flatMap(r => r.split(/\s*,\s*/))
  const contradicts = (!want.index && words.includes('index')) || (!want.follow && words.includes('follow')) || (want.index && words.includes('noindex')) || (want.follow && words.includes('nofollow'))
  if (!page.robots.includes(expect) || contradicts) problems.push(`${path}: robots ${JSON.stringify(page.robots)}, expected "${expect}"`)
}
if (snapshotOut) {
  writeFileSync(snapshotOut, JSON.stringify({ base, takenAt: new Date().toISOString(), pages }, null, 1))
  console.log(`route coverage snapshot: ${Object.keys(pages).length} routes -> ${snapshotOut}`)
} else if (keptIn) {
  const before = JSON.parse(readFileSync(keptIn, 'utf8')).pages
  for (const [path, was] of Object.entries(before)) {
    const now = pages[path]
    if (!now) { problems.push(`route gone from the crawl: ${path}`); continue }
    // A route that answered 5xx in the snapshot and now answers its registry status was repaired
    // (step 8: /seatrade/report/ 500 -> 200); any other status change is a regression.
    const repaired = was.status >= 500 && now.status === EXPECTED[path]
    if (now.status !== was.status && !repaired) problems.push(`${path}: status ${was.status} -> ${now.status}`)
    const nowLinks = new Set(now.links.map(h => pathOf(h) ?? h))
    for (const h of was.links) {
      const p = pathOf(h) ?? h
      const hash = decode(h).includes('#') ? decode(h).slice(decode(h).indexOf('#')) : ''
      const same = now.links.some(n => (pathOf(n) ?? n) === p && (!hash || n.endsWith(hash)))
      if (!same && !nowLinks.has(p + hash)) problems.push(`${path}: link dropped ${h}`)
    }
    // A React useId token (`_R_15lbsnlb_`) is regenerated whenever the component tree above the field
    // changes, so it is not part of a field's identity: `intent-_R_epbsnlb_` and `intent-_R_15lbsnlb_`
    // are the same radio group. Normalised on both sides; a field whose name is gone still fails.
    const field = (n) => n.replace(/_R_[A-Za-z0-9]+_/g, '_R_(useId)_')
    const nowFields = new Set(now.inputs.map(field))
    for (const i of was.inputs) if (!nowFields.has(field(i))) problems.push(`${path}: form field dropped ${i}`)
  }
} else {
  for (const [path, want] of Object.entries(EXPECTED)) {
    if (pages[path]?.status !== want) problems.push(`${path}: expected ${want}, got ${pages[path]?.status}`)
  }
  for (const [path, page] of Object.entries(pages)) {
    if (page.status === 200 && !page.unified && EXPECTED[path] !== undefined) problems.push(`${path}: not on the new design`)
    if (page.status === 404 && !page.unified) problems.push(`${path}: the 404 is not on the new design`)
    if (!page.unified) continue
    for (const href of page.links) {
      const p = pathOf(href)
      if (!p || REDIRECTS.has(p) || /\.[a-z0-9]+\/?$/i.test(p) || SKIP.some(r => r.test(p))) continue
      const target = pages[p]
      if (!target) problems.push(`${path}: link ${href} was not crawled`)
      else if (!target.unified) problems.push(`${path}: link ${href} lands on an old-design page`)
    }
  }
}

const unifiedCount = Object.values(pages).filter(p => p.unified && p.status === 200).length
if (asJson) console.log(JSON.stringify({ routes: Object.keys(pages).length, unified: unifiedCount, problems, pages }, null, 1))
else {
  console.log(`route coverage: ${Object.keys(pages).length} routes crawled, ${unifiedCount} on the new design; sitemap ${listed.length} URLs, robots checked on ${Object.keys(ROBOTS).filter(p => pages[p]).length} routes (${production ? 'production' : 'non-production'} rule)`)
  for (const p of problems) console.log(`  FAIL ${p}`)
  if (!problems.length) console.log('  0 FAIL')
}
process.exit(problems.length ? 1 : 0)
