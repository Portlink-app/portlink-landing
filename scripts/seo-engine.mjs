#!/usr/bin/env node
/**
 * seo-engine.mjs: finds what to change on portlink.app to rank better, and later judges whether it worked.
 * The data half of the SEO loop in docs/SEO-ENGINE.md; an agent turns its digest into article drafts and
 * wording changes, shipped by pull request.
 *
 *   op run --env-file=.env.op -- node scripts/seo-engine.mjs            digest as text
 *   op run --env-file=.env.op -- node scripts/seo-engine.mjs --json     one JSON document (schema portlink.seo-run/1)
 *   op run --env-file=.env.op -- node scripts/seo-engine.mjs --write    also writes seo/runs/<date>.{json,md} and ledger verdicts
 *   op run --env-file=.env.op -- node scripts/seo-engine.mjs --record --url /embark/ --kind title \
 *       --summary "Title leads with booking system" --pr 123 [--query "tour operator booking system"]...
 *                                                                        adds a shipped change to seo/ledger.json with its baseline
 *   node scripts/seo-engine.mjs --selftest                              no network, no credential (npm run check:seo-engine)
 *   Flags: --no-crawl, --no-autocomplete, --end YYYY-MM-DD, --days N (default 28)
 *
 *   Exit 0 = a digest was produced (it may be empty, and says so). 1 = Google refused or the property is
 *   not readable. 2 = no credential or a bad argument; nothing was measured.
 *
 * WHAT IT READS, AND NOTHING ELSE. Search Console (sites.list, sitemaps.list, searchAnalytics.query) and
 * GA4 (runReport) with read-only scopes, so Google refuses any write made with the token; the live site's
 * sitemap and pages over plain GET; Google's public autocomplete for the seeds in seo/config.json. The
 * selftest fails if any other request leaves the process. It never edits the site: proposals are text.
 *
 * WHAT IT FINDS (each finding carries kind, product, url, query, numbers, score and the action to take):
 *   striking   a query ranking 8 to 20 with impressions: one push can bring it to page one
 *   ctr        a query whose click rate is under half the usual rate for its position: rewrite title and meta
 *   cannibal   one query split across several pages: pick one page, point the others at it
 *   wording    an on-target phrase that one page's main text answers but its title, headings and description
 *              do not: put the phrase in that page's title, H1 or description (no new page)
 *   gap        an autocomplete phrase buyers type that no page answers and we do not rank for: an article
 *              (only on-target phrases: a product anchor plus an intent word and no noise word, see relevant())
 *              wording and gap findings carry the phrase's language and the digest prints it
 *   technical  missing, duplicate or overlong titles and descriptions, missing or repeated H1, noindex, non-200
 * score = extra clicks over the period if the finding is fixed (striking: reaching position 3; ctr: reaching
 * the usual rate). Gaps have no volume source yet, so their score is null and they rank after scored items.
 *
 * JUDGING. The loop runs every 3 to 4 days, but a change is judged only on a 28-day window after it shipped,
 * against the 28 days before (Search Console trails real time by about 3 days; rankings move over weeks).
 */
import { generateKeyPairSync, createVerify } from 'node:crypto'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadKey, accessToken, call, Refused } from './seo-report.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
export const SCOPES = 'https://www.googleapis.com/auth/webmasters.readonly https://www.googleapis.com/auth/analytics.readonly'
const GOOGLE = {
  tokenUrl: 'https://oauth2.googleapis.com/token',
  gscBase: 'https://www.googleapis.com/webmasters/v3',
  ga4Base: 'https://analyticsdata.googleapis.com/v1beta',
  suggestUrl: 'https://suggestqueries.google.com/complete/search',
}
const LAG_DAYS = 3
const UA = 'portlink-seo-engine/1 (+https://portlink.app)'

const iso = (d) => d.toISOString().slice(0, 10)
const day = (s) => new Date(`${s}T00:00:00Z`)
const addDays = (d, n) => new Date(d.getTime() + n * 86400_000)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** A period of `days` ending `end` (default: three days ago), and the equally long one before it. */
export function windows({ days = 28, end, now = new Date() }) {
  const last = end ? day(end) : addDays(day(iso(now)), -LAG_DAYS)
  if (Number.isNaN(last.getTime())) throw new RangeError(`--end is not a date: ${end}`)
  const first = addDays(last, -(days - 1))
  return {
    current: { start: iso(first), end: iso(last), days },
    previous: { start: iso(addDays(first, -days)), end: iso(addDays(first, -1)), days },
  }
}

/** Usual organic click rate by position (rough public benchmarks; only ratios against it are used). */
export function expectedCtr(position) {
  const curve = [0.28, 0.15, 0.1, 0.07, 0.05, 0.04, 0.03, 0.025, 0.02, 0.018]
  if (!position || position < 1) return curve[0]
  return position <= 10 ? curve[Math.round(position) - 1] : Math.max(0.002, 0.015 * (10 / position) ** 2)
}

const LOCALE = /^\/[a-z]{2}(?:-[A-Z][A-Za-z]{1,3})?(?=\/)/
/** Path without host and locale prefix: https://portlink.app/zh-Hans/embark/ -> /embark/ */
export function basePath(url) {
  let p
  try { p = new URL(url).pathname } catch { p = url }
  if (!p.endsWith('/')) p += '/'
  return p.replace(LOCALE, '') || '/'
}
export function productOf(url, products) {
  const p = basePath(url)
  for (const [id, cfg] of Object.entries(products)) {
    if (cfg.paths.some((pre) => (pre === '/' ? p === '/' : p.startsWith(pre)))) return id
  }
  return 'other'
}

const STOP = new Set('a an and the for of to in on with by at from is are how what best app apps software system systems tool tools online free i my your our vs or og for til med en et å'.split(' '))
export const terms = (s) => (s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9æøå]+/g) ?? []).filter((t) => !STOP.has(t))

const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// Whole-word match with English plural and -ing endings ("tour" hits "tours", never "tourism"; "port" never
// "portal"); a trailing * matches any ending, for Norwegian compounds ("båt*" hits "båtturer").
const has = (phrase, term) => {
  const t = term.toLowerCase()
  const body = t.endsWith('*') ? esc(t.slice(0, -1)) : `${esc(t)}(?:s|es|ing)?(?![a-z0-9æøå])`
  return new RegExp(`(?:^|[^a-z0-9æøå])${body}`).test(phrase)
}

/** Strips common English endings so "systems", "operators", "tours" and "booking" meet their stems. */
export const stem = (t) => {
  for (const suf of ['ings', 'ing', 'ers', 'es', 's']) {
    if (t.endsWith(suf) && t.length - suf.length >= 4) {
      const r = t.slice(0, -suf.length)
      return suf.startsWith('ing') && /([a-z])\1$/.test(r) && !/(ll|ss)$/.test(r) ? r.slice(0, -1) : r // shipping -> ship
    }
  }
  return t
}
const canon = (cfg) => { const syn = cfg.relevance?.synonyms ?? {}; return (t) => { const s = stem(t); return syn[t] ?? syn[s] ?? s } }

/** Is an autocomplete phrase on target for this product? Seeds always are; others need an anchor, an intent word and no noise. */
export function relevant(phrase, seed, product, cfg) {
  const p = phrase.toLowerCase()
  if (p === seed.toLowerCase()) return true
  const rel = cfg.relevance ?? {}
  if ((rel.noise ?? []).some((t) => has(p, t))) return false
  const anchors = cfg.products[product]?.anchors ?? []
  return anchors.some((t) => has(p, t)) && (rel.intent ?? []).some((t) => has(p, t))
}

/**
 * The page's own text: inside <main>, else inside <body>, else the whole document, with scripts, styles and the
 * shared chrome (header, nav, footer, aside) cut out so the navigation never makes every page cover everything.
 */
export function mainText(html) {
  const inner = html.match(/<main\b[^>]*>([\s\S]*)<\/main>/i)?.[1] ?? html.match(/<body\b[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? html
  const stripped = inner
    .replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<(header|nav|footer|aside)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
  return decodeEntities(stripped).replace(/\s+/g, ' ').trim()
}

/** Pulls what ranking depends on out of one HTML page. */
export function parsePage(html) {
  const text = (re) => { const m = html.match(re); return m ? decodeEntities(m[1].replace(/<[^>]+>/g, '').trim()) : null }
  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => decodeEntities(m[1].replace(/<[^>]+>/g, '').trim()))
  const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ')
  return {
    title: text(/<title[^>]*>([\s\S]*?)<\/title>/i),
    description: attr(html, 'meta', 'name', 'description', 'content'),
    canonical: attr(html, 'link', 'rel', 'canonical', 'href'),
    noindex: /noindex/i.test(attr(html, 'meta', 'name', 'robots', 'content') ?? ''),
    h1: h1s,
    h2: [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => decodeEntities(m[1].replace(/<[^>]+>/g, '').trim())),
    words: (body.match(/[A-Za-zÀ-ÿ0-9]{2,}/g) ?? []).length,
    main: mainText(html),
  }
}
function attr(html, tag, key, value, want) {
  for (const m of html.matchAll(new RegExp(`<${tag}\\b[^>]*>`, 'gi'))) {
    const t = m[0]
    if (new RegExp(`${key}=["']${value}["']`, 'i').test(t)) {
      const v = t.match(new RegExp(`${want}=["']([^"']*)["']`, 'i'))
      return v ? decodeEntities(v[1]) : null
    }
  }
  return null
}
function decodeEntities(s) {
  return s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
}

// ---------------------------------------------------------------- gather (network)

async function gsc(token, ep, site, range, dimensions, extra = {}) {
  const r = await call(token, `${ep.gscBase}/sites/${encodeURIComponent(site)}/searchAnalytics/query`, {
    startDate: range.start, endDate: range.end, dimensions, rowLimit: 25000, ...extra,
  })
  return (r.rows ?? []).map((x) => ({ keys: x.keys ?? [], clicks: x.clicks ?? 0, impressions: x.impressions ?? 0, ctr: x.ctr ?? 0, position: x.position ?? null }))
}

async function readable(token, ep, site, email) {
  const visible = (await call(token, `${ep.gscBase}/sites`)).siteEntry ?? []
  const entry = visible.find((s) => s.siteUrl === site)
  if (!entry || /unverified/i.test(entry.permissionLevel ?? '')) {
    throw new Refused(`${email} cannot read ${site}: ${entry ? `permission ${entry.permissionLevel}` : `not among the ${visible.length} properties it can see`}`)
  }
  return entry.permissionLevel
}

async function crawl(cfg, ep, fetchImpl) {
  const xml = await (await fetchImpl(`${ep.siteBase ?? cfg.site}/sitemap.xml`, { headers: { 'user-agent': UA } })).text()
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
  const pages = []
  for (let i = 0; i < urls.length; i += 6) {
    pages.push(...await Promise.all(urls.slice(i, i + 6).map(async (url) => {
      const target = ep.siteBase ? url.replace(cfg.site, ep.siteBase) : url
      try {
        const res = await fetchImpl(target, { headers: { 'user-agent': UA }, redirect: 'manual' })
        const html = res.status === 200 ? await res.text() : ''
        return { url, status: res.status, ...(html ? parsePage(html) : {}) }
      } catch (e) {
        return { url, status: 0, error: e.cause?.code ?? e.message }
      }
    })))
  }
  return pages
}

async function suggest(cfg, ep, fetchImpl, delayMs = 250) {
  const out = []
  for (const [product, p] of Object.entries(cfg.products)) {
    for (const seed of p.seeds) {
      const u = new URL(ep.suggestUrl)
      u.search = new URLSearchParams({ client: 'firefox', q: seed, hl: cfg.autocomplete?.hl ?? 'en', gl: cfg.autocomplete?.gl ?? '' })
      let list = []
      try {
        const res = await fetchImpl(u, { headers: { 'user-agent': UA } })
        if (res.ok) {
          // client=firefox answers in the charset its header names (ISO-8859-1 for some locales), not always UTF-8.
          const charset = (res.headers.get('content-type') ?? '').match(/charset=([^;]+)/i)?.[1] ?? 'utf-8'
          list = JSON.parse(new TextDecoder(charset.trim()).decode(await res.arrayBuffer()))[1] ?? []
        }
      } catch { /* autocomplete is a hint, never a reason to fail the run */ }
      for (const phrase of new Set([seed, ...list])) out.push({ product, seed, phrase: phrase.toLowerCase(), hl: cfg.autocomplete?.hl ?? 'en' })
      if (delayMs) await sleep(delayMs)
    }
  }
  return out
}

export async function gather(key, cfg, { days = 28, end, now, endpoints = GOOGLE, fetchImpl = fetch, crawlSite = true, autocomplete = true, ledger = null } = {}) {
  const ep = { ...GOOGLE, ...endpoints }
  const w = windows({ days, end, now })
  const token = await accessToken(key, ep, SCOPES)
  const permissionLevel = await readable(token, ep, cfg.gscSite, key.client_email)
  const [rows, prevRows, sitemaps, ga4] = await Promise.all([
    gsc(token, ep, cfg.gscSite, w.current, ['query', 'page']),
    gsc(token, ep, cfg.gscSite, w.previous, ['query', 'page']),
    call(token, `${ep.gscBase}/sites/${encodeURIComponent(cfg.gscSite)}/sitemaps`).then((r) => r.sitemap ?? []),
    call(token, `${ep.ga4Base}/properties/${cfg.ga4Property}:runReport`, {
      dateRanges: [{ startDate: w.current.start, endDate: w.current.end }],
      dimensions: [{ name: 'landingPagePlusQueryString' }],
      metrics: [{ name: 'sessions' }, { name: 'engagedSessions' }, { name: 'keyEvents' }],
      limit: 1000,
    }).then((r) => (r.rows ?? []).map((x) => ({
      path: x.dimensionValues[0].value, sessions: Number(x.metricValues[0].value), engaged: Number(x.metricValues[1].value), keyEvents: Number(x.metricValues[2].value),
    }))),
  ])
  // Ledger: changes old enough to judge get their after-window read now; the baseline was stored when recorded.
  const judged = []
  const today = day(iso(now ?? new Date()))
  for (const c of ledger?.changes ?? []) {
    if (c.result) continue
    const after = { start: iso(addDays(day(c.shippedAt), LAG_DAYS)), end: iso(addDays(day(c.shippedAt), LAG_DAYS + (cfg.thresholds.judgeAfterDays - 1))) }
    if (addDays(day(after.end), LAG_DAYS) > today) continue
    const r = await gsc(token, ep, cfg.gscSite, after, [], { dimensionFilterGroups: [{ filters: [{ dimension: 'page', operator: 'equals', expression: new URL(c.url, cfg.site).href }] }] })
    judged.push({ id: c.id, after: { ...after, ...summarize(r) } })
  }
  return {
    window: w, serviceAccount: key.client_email, permissionLevel,
    rows: rows.map((r) => ({ query: r.keys[0], page: r.keys[1], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position })),
    previousRows: prevRows.map((r) => ({ query: r.keys[0], page: r.keys[1], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position })),
    sitemaps: sitemaps.map((s) => ({ path: s.path, errors: Number(s.errors ?? 0), warnings: Number(s.warnings ?? 0), submitted: Number(s.contents?.[0]?.submitted ?? 0), indexed: Number(s.contents?.[0]?.indexed ?? 0) })),
    ga4,
    pages: crawlSite ? await crawl(cfg, ep, fetchImpl) : [],
    suggestions: autocomplete ? await suggest(cfg, ep, fetchImpl, ep.suggestDelayMs ?? 250) : [],
    judged,
  }
}

const summarize = (rows) => {
  const r = rows[0] ?? {}
  return { clicks: r.clicks ?? 0, impressions: r.impressions ?? 0, ctr: r.ctr ?? 0, position: r.position ?? null }
}

/** Baseline for a change about to be recorded: the 28 days before it shipped, for its page. */
export async function baseline(key, cfg, { url, shippedAt, endpoints = GOOGLE }) {
  const ep = { ...GOOGLE, ...endpoints }
  const token = await accessToken(key, ep, SCOPES)
  await readable(token, ep, cfg.gscSite, key.client_email)
  const range = { start: iso(addDays(day(shippedAt), -cfg.thresholds.judgeAfterDays)), end: iso(addDays(day(shippedAt), -1)) }
  const r = await gsc(token, ep, cfg.gscSite, range, [], { dimensionFilterGroups: [{ filters: [{ dimension: 'page', operator: 'equals', expression: new URL(url, cfg.site).href }] }] })
  return { ...range, ...summarize(r) }
}

// ---------------------------------------------------------------- analyse (pure)

/** keep: clear gain. worse: clear loss. flat: neither. Clicks lead; position breaks a tie on low traffic. */
export function verdict(before, after) {
  // A relative move counts only with at least 3 clicks behind it, so one click on a zero baseline is not a win.
  const gain = after.clicks - before.clicks
  const dc = Math.abs(gain) < 3 ? 0 : before.clicks ? gain / before.clicks : Math.sign(gain)
  const dp = before.position && after.position ? before.position - after.position : 0
  if (dc >= 0.2 || (dp >= 2 && after.impressions >= before.impressions * 0.7)) return 'keep'
  if (dc <= -0.2 || dp <= -2) return 'worse'
  return 'flat'
}

const LANGUAGE_NAMES = { en: 'English', nb: 'Norwegian', no: 'Norwegian', nn: 'Norwegian', sv: 'Swedish', da: 'Danish', de: 'German' }
/** Language of a phrase: the autocomplete language when it is not English, else Norwegian when it holds a marker word or letter. */
export function languageOf(phrase, hl, cfg) {
  const code = (hl ?? 'en').toLowerCase().split('-')[0]
  if (code !== 'en') return LANGUAGE_NAMES[code] ?? code
  const p = phrase.toLowerCase()
  if (/[æøå]/.test(p) || (cfg.relevance?.norwegian ?? []).some((t) => has(p, t))) return 'Norwegian'
  return 'English'
}
const LANGUAGE_PREFIX = { Norwegian: '/nb/' }

export function analyse(data, cfg) {
  const t = cfg.thresholds
  const findings = []
  const add = (f) => findings.push({ product: productOf(f.url ?? cfg.site, cfg.products), ...f })
  const r1 = (n) => Math.round(n * 10) / 10

  // Per query: total impressions, and its pages.
  const byQuery = new Map()
  for (const r of data.rows) {
    const q = byQuery.get(r.query) ?? { query: r.query, impressions: 0, pages: [] }
    q.impressions += r.impressions; q.pages.push(r); byQuery.set(r.query, q)
  }
  for (const r of data.rows) {
    if (r.impressions < t.minImpressions || r.position == null) continue
    const [lo, hi] = t.strikingDistance
    if (r.position >= lo && r.position <= hi) {
      add({ kind: 'striking', url: r.page, query: r.query, impressions: r.impressions, clicks: r.clicks, position: r1(r.position),
        score: r1(r.impressions * Math.max(0, expectedCtr(3) - r.ctr)),
        action: `Strengthen ${basePath(r.page)} for "${r.query}": put the phrase in the title, H1 and first paragraph, answer it in a section, and link to the page from related pages.` })
    } else if (r.position < lo && r.ctr < expectedCtr(r.position) * t.lowCtrFactor) {
      add({ kind: 'ctr', url: r.page, query: r.query, impressions: r.impressions, clicks: r.clicks, position: r1(r.position), ctr: Math.round(r.ctr * 1000) / 1000,
        score: r1(r.impressions * (expectedCtr(r.position) - r.ctr)),
        action: `Rewrite the title and meta description of ${basePath(r.page)} so "${r.query}" searchers see their answer and a reason to click (usual rate at position ${Math.round(r.position)} is ${(expectedCtr(r.position) * 100).toFixed(1)} %, ours ${(r.ctr * 100).toFixed(1)} %).` })
    }
  }
  for (const q of byQuery.values()) {
    if (q.impressions < t.minImpressions) continue
    const split = q.pages.filter((p) => p.impressions / q.impressions >= t.cannibalShare)
    const distinct = new Set(split.map((p) => basePath(p.page)))
    if (distinct.size >= 2) {
      const best = [...split].sort((a, b) => (a.position ?? 99) - (b.position ?? 99))[0]
      add({ kind: 'cannibal', url: best.page, query: q.query, impressions: q.impressions, pages: [...distinct], score: null,
        action: `"${q.query}" is split across ${[...distinct].join(', ')}. Make ${basePath(best.page)} the one answer and point the others at it with a link and distinct wording.` })
    }
  }

  // Phrases buyers type, judged in three steps (best page wins, never the sum of pages; the phrase's own product pages first):
  //  1. head fields (title, headings, description, URL slug) hold gapCoverage of its stems: answered, nothing to do;
  //  2. else one page's MAIN text (inside <main>, never header, nav or footer: the shared chrome would make every
  //     page cover everything) holds bodyCoverage of its stems: the page answers it but not where Google weighs
  //     most, so a `wording` finding says to move the phrase into that page's title, H1 or description;
  //  3. else no page answers it: a `gap`, a new page or guide.
  // Stems and synonyms are compared in all steps. A phrase we already rank for on page two or better is skipped.
  const cn = canon(cfg)
  const live = data.pages.filter((p) => p.status === 200)
  const corpus = live.map((p) => ({
    url: p.url,
    words: new Set(terms(`${p.title ?? ''} ${p.h1?.join(' ') ?? ''} ${p.h2?.join(' ') ?? ''} ${p.description ?? ''} ${basePath(p.url).replace(/[/-]+/g, ' ')}`).map(cn)),
    body: terms(p.main ?? '').map(cn),
  }))
  const bodyNeed = t.bodyCoverage ?? t.gapCoverage
  const ranked = new Set(data.rows.filter((r) => r.position != null && r.position <= 20).map((r) => r.query.toLowerCase()))
  const seen = new Set()
  for (const s of data.suggestions) {
    if (seen.has(s.phrase) || ranked.has(s.phrase)) continue
    seen.add(s.phrase)
    if (!relevant(s.phrase, s.seed, s.product, cfg)) continue
    const need = [...new Set(terms(s.phrase).map(cn))]
    if (!need.length) continue
    const share = (set) => need.filter((w) => set.has(w)).length / need.length
    const best = corpus.reduce((acc, p) => Math.max(acc, share(p.words)), 0)
    // Body: the terms must sit together (a window of about a paragraph), so a page that mentions "port" in one
    // paragraph and "process" in another does not count as answering "port call process".
    const win = need.length * 8 + 8, wanted = new Set(need)
    const near = (tokens) => {
      const inWin = new Map(); let have = 0, top = 0
      for (let i = 0; i < tokens.length; i++) {
        const add = tokens[i]
        if (wanted.has(add)) { if (!inWin.get(add)) have++; inWin.set(add, (inWin.get(add) ?? 0) + 1) }
        const out = tokens[i - win]
        if (i >= win && wanted.has(out)) { inWin.set(out, inWin.get(out) - 1); if (!inWin.get(out)) have-- }
        top = Math.max(top, have)
        if (top === wanted.size) break
      }
      return top / need.length
    }
    if (best >= t.gapCoverage) continue
    const language = languageOf(s.phrase, s.hl, cfg)
    const prefer = LANGUAGE_PREFIX[language]
    const answering = corpus
      .map((p) => ({ url: p.url, share: near(p.body), own: productOf(p.url, cfg.products) === s.product, home: basePath(p.url) === '/', local: prefer ? new URL(p.url).pathname.startsWith(prefer) : !LOCALE.test(new URL(p.url).pathname) }))
      .filter((p) => p.share >= bodyNeed)
      .sort((a, b) => Number(b.own) - Number(a.own) || b.share - a.share || Number(a.home) - Number(b.home) || Number(b.local) - Number(a.local) || a.url.length - b.url.length)[0]
    const where = cfg.products[s.product]?.name ?? s.product
    if (answering) {
      add({ kind: 'wording', url: answering.url, product: s.product, query: s.phrase, seed: s.seed, language, coverage: r1(best), bodyCoverage: r1(answering.share), score: null,
        action: `Put "${s.phrase}" (${language}) in the title, H1 or meta description of ${basePath(answering.url)}: its text already answers it, its headline fields do not.` })
    } else {
      add({ kind: 'gap', url: null, product: s.product, query: s.phrase, seed: s.seed, language, coverage: r1(best), score: null,
        action: `Write a page or guide in ${language} that answers "${s.phrase}" (${language}) for ${where} buyers, linked from the product page.` })
    }
  }
  for (const f of findings) if (f.kind === 'gap') f.product = f.product ?? 'other'

  // Technical, on canonical pages only (locale copies share the fix).
  const titles = new Map()
  for (const p of data.pages) {
    if (p.status !== 200) { add({ kind: 'technical', url: p.url, issue: `answers ${p.status || p.error}`, score: null, action: `Fix or drop ${basePath(p.url)} from the sitemap: it answers ${p.status || p.error}.` }); continue }
    if (LOCALE.test(new URL(p.url).pathname)) continue
    const issues = []
    if (!p.title) issues.push('no title')
    else if (p.title.length > t.titleMax) issues.push(`title ${p.title.length} characters (over ${t.titleMax}, cut in results)`)
    if (!p.description) issues.push('no meta description')
    else if (p.description.length < t.descriptionMin || p.description.length > t.descriptionMax) issues.push(`meta description ${p.description.length} characters (aim ${t.descriptionMin} to ${t.descriptionMax})`)
    if (p.h1.length === 0) issues.push('no H1')
    if (p.h1.length > 1) issues.push(`${p.h1.length} H1s`)
    if (p.noindex) issues.push('noindex but in the sitemap')
    if (p.title) titles.set(p.title, [...(titles.get(p.title) ?? []), p.url])
    if (issues.length) add({ kind: 'technical', url: p.url, issue: issues.join('; '), score: null, action: `${basePath(p.url)}: ${issues.join('; ')}.` })
  }
  for (const [title, urls] of titles) {
    if (urls.length > 1) add({ kind: 'technical', url: urls[0], issue: `title shared by ${urls.length} pages`, pages: urls.map(basePath), score: null, action: `Give each of ${urls.map(basePath).join(', ')} its own title (all read "${title}").` })
  }

  const order = { striking: 0, ctr: 1, cannibal: 2, wording: 3, gap: 4, technical: 5 }
  findings.sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || order[a.kind] - order[b.kind])
  return findings
}

export function totals(rows) {
  const clicks = rows.reduce((s, r) => s + r.clicks, 0)
  const impressions = rows.reduce((s, r) => s + r.impressions, 0)
  const position = impressions ? rows.reduce((s, r) => s + (r.position ?? 0) * r.impressions, 0) / impressions : null
  return { clicks, impressions, ctr: impressions ? clicks / impressions : 0, position: position && Math.round(position * 10) / 10 }
}

export function buildRun(data, cfg, ledger, now = new Date()) {
  const findings = analyse(data, cfg)
  const products = {}
  for (const id of [...Object.keys(cfg.products), 'other']) {
    const rows = data.rows.filter((r) => productOf(r.page, cfg.products) === id)
    const prev = data.previousRows.filter((r) => productOf(r.page, cfg.products) === id)
    const ga = data.ga4.filter((g) => productOf(g.path.split('?')[0], cfg.products) === id)
    products[id] = { search: totals(rows), previous: totals(prev), sessions: ga.reduce((s, g) => s + g.sessions, 0), keyEvents: ga.reduce((s, g) => s + g.keyEvents, 0), findings: findings.filter((f) => f.product === id).length }
  }
  const judgements = data.judged.map((j) => {
    const c = (ledger?.changes ?? []).find((x) => x.id === j.id)
    return { id: j.id, url: c?.url, summary: c?.summary, before: c?.baseline, after: j.after, verdict: c?.baseline ? verdict(c.baseline, j.after) : 'no baseline' }
  })
  const empty = data.rows.length === 0
  return {
    schema: 'portlink.seo-run/1', generatedAt: now.toISOString(), site: cfg.gscSite, serviceAccount: data.serviceAccount, permissionLevel: data.permissionLevel,
    window: data.window, totals: totals(data.rows), previousTotals: totals(data.previousRows), products,
    sitemaps: data.sitemaps, pagesCrawled: data.pages.length, suggestionsRead: data.suggestions.length,
    findings, judgements, empty,
    note: empty ? 'Search Console has no rows for this window yet: only gap and technical findings are possible. That is "no data yet", not a failed call.' : null,
  }
}

export function markdown(run) {
  const pct = (v) => `${(v * 100).toFixed(1)} %`
  const n = (v) => (v == null ? '-' : String(v))
  const out = [
    `# SEO run ${run.generatedAt.slice(0, 10)}`, '',
    `Window ${run.window.current.start} to ${run.window.current.end}, against ${run.window.previous.start} to ${run.window.previous.end}. ${run.pagesCrawled} pages crawled, ${run.suggestionsRead} autocomplete phrases read.`, '',
    `| Product | Clicks | Impressions | CTR | Position | Before (clicks) | Sessions | Key events | Findings |`, `|---|---|---|---|---|---|---|---|---|`,
    ...Object.entries(run.products).map(([id, p]) => `| ${id} | ${p.search.clicks} | ${p.search.impressions} | ${pct(p.search.ctr)} | ${n(p.search.position)} | ${p.previous.clicks} | ${p.sessions} | ${p.keyEvents} | ${p.findings} |`),
    '',
  ]
  if (run.note) out.push(`> ${run.note}`, '')
  if (run.judgements.length) {
    out.push('## Changes judged this run', '', '| Change | Page | Clicks before / after | Position before / after | Verdict |', '|---|---|---|---|---|')
    for (const j of run.judgements) out.push(`| ${j.summary ?? j.id} | ${j.url} | ${n(j.before?.clicks)} / ${j.after.clicks} | ${n(j.before?.position)} / ${n(j.after.position)} | ${j.verdict} |`)
    out.push('')
  }
  const kinds = [['striking', 'Close to page one'], ['ctr', 'Seen but not clicked'], ['cannibal', 'Split between pages'], ['wording', 'Answered in the text, not in the title'], ['gap', 'Searches no page answers'], ['technical', 'Technical']]
  for (const [k, title] of kinds) {
    const list = run.findings.filter((f) => f.kind === k)
    if (!list.length) continue
    out.push(`## ${title} (${list.length})`, '')
    for (const f of list.slice(0, k === 'gap' ? 40 : 25)) out.push(`- **${f.product}**${f.score != null ? ` · +${f.score} clicks` : ''}: ${f.action}`)
    if (list.length > (k === 'gap' ? 40 : 25)) out.push(`- and ${list.length - (k === 'gap' ? 40 : 25)} more in the JSON`)
    out.push('')
  }
  return out.join('\n')
}

// ---------------------------------------------------------------- CLI

function parseArgs(argv) {
  const o = { days: 28, json: false, write: false, selftest: false, record: false, crawl: true, autocomplete: true, queries: [] }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--json') o.json = true
    else if (a === '--write') o.write = true
    else if (a === '--selftest') o.selftest = true
    else if (a === '--record') o.record = true
    else if (a === '--no-crawl') o.crawl = false
    else if (a === '--no-autocomplete') o.autocomplete = false
    else if (a === '--query') o.queries.push(argv[++i])
    else if (['--end', '--url', '--kind', '--summary', '--pr', '--shipped'].includes(a)) o[a.slice(2)] = argv[++i]
    else if (a === '--days') { o.days = Number(argv[++i]); if (!Number.isInteger(o.days) || o.days < 7 || o.days > 480) throw new RangeError('--days needs 7 to 480') }
    else throw new RangeError(`unknown argument: ${a}`)
  }
  for (const k of ['end', 'shipped']) if (o[k] !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(o[k])) throw new RangeError(`--${k} needs YYYY-MM-DD`)
  if (o.record && (!o.url || !o.kind || !o.summary)) throw new RangeError('--record needs --url, --kind and --summary')
  return o
}

const readJson = (p, fallback) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : fallback)

async function main() {
  let o
  try { o = parseArgs(process.argv.slice(2)) } catch (e) { console.error(`seo-engine: ${e.message}`); return 2 }
  if (o.selftest) return selftest()
  const cfg = readJson(join(ROOT, 'seo/config.json'))
  const ledgerPath = join(ROOT, 'seo/ledger.json')
  const ledger = readJson(ledgerPath, { schema: 'portlink.seo-ledger/1', changes: [] })
  let key
  try { key = loadKey() } catch (e) { console.error(`seo-engine: the service account key could not be read (${e.name})`); return 2 }
  if (!key) { console.error('seo-engine: no credential. Run it as `op run --env-file=.env.op -- node scripts/seo-engine.mjs`. Nothing was measured.'); return 2 }
  try {
    if (o.record) {
      const shippedAt = o.shipped ?? iso(new Date())
      const id = `${shippedAt}-${basePath(o.url).replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home'}-${o.kind}`
      if (ledger.changes.some((c) => c.id === id)) { console.error(`seo-engine: ${id} is already recorded`); return 2 }
      const base = await baseline(key, cfg, { url: o.url, shippedAt })
      ledger.changes.push({ id, url: o.url, kind: o.kind, summary: o.summary, queries: o.queries, pr: o.pr ?? null, shippedAt, baseline: base, result: null })
      writeFileSync(ledgerPath, `${JSON.stringify(ledger, null, 2)}\n`)
      console.log(`recorded ${id}, baseline ${base.start} to ${base.end}: ${base.clicks} clicks, ${base.impressions} impressions`)
      return 0
    }
    const data = await gather(key, cfg, { days: o.days, end: o.end, crawlSite: o.crawl, autocomplete: o.autocomplete, ledger })
    const run = buildRun(data, cfg, ledger)
    if (o.write) {
      const dir = join(ROOT, 'seo/runs')
      mkdirSync(dir, { recursive: true })
      const stamp = run.generatedAt.slice(0, 10)
      writeFileSync(join(dir, `${stamp}.json`), `${JSON.stringify(run, null, 2)}\n`)
      writeFileSync(join(dir, `${stamp}.md`), `${markdown(run)}\n`)
      for (const j of run.judgements) {
        const c = ledger.changes.find((x) => x.id === j.id)
        if (c) c.result = { after: j.after, verdict: j.verdict, judgedAt: stamp }
      }
      if (run.judgements.length) writeFileSync(ledgerPath, `${JSON.stringify(ledger, null, 2)}\n`)
    }
    console.log(o.json ? JSON.stringify(run, null, 2) : markdown(run))
    return 0
  } catch (e) {
    if (e instanceof RangeError) { console.error(`seo-engine: ${e.message}`); return 2 }
    console.error(`seo-engine: ${e instanceof Refused ? e.message : `the call failed before an answer (${e.cause?.code ?? e.message})`}`)
    return 1
  }
}

// ---------------------------------------------------------------- selftest

async function selftest() {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const key = { client_email: 'seo-agent@selftest.invalid', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) }
  const cfg = JSON.parse(readFileSync(join(ROOT, 'seo/config.json'), 'utf8'))
  cfg.products.embark.seeds = ['tour operator booking system']
  cfg.products.wheelhouse.seeds = ['maritime crm']
  cfg.products.platform.seeds = []
  const SITE = cfg.gscSite
  const seen = []
  let mode = 'data'
  const page = (title, desc, h1s, extra = '', body = '<p>words here</p>') => `<html><head><title>${title}</title>${desc ? `<meta name="description" content="${desc}">` : ''}${extra}</head><body><header><nav>Platform Wheelhouse CRM pipeline Embark</nav></header><main>${h1s.map((h) => `<h1>${h}</h1>`).join('')}${body}</main><footer>CRM pipeline sales deals</footer></body></html>`
  const server = createServer(async (req, res) => {
    let raw = ''
    for await (const c of req) raw += c
    const u = new URL(req.url, 'http://x')
    const path = decodeURIComponent(u.pathname)
    seen.push(`${req.method} ${path}`)
    const send = (s, b, type = 'application/json') => { res.writeHead(s, { 'content-type': type }); res.end(typeof b === 'string' ? b : JSON.stringify(b)) }
    if (path === '/token') {
      const [h, c, s] = new URLSearchParams(raw).get('assertion').split('.')
      const claims = JSON.parse(Buffer.from(c, 'base64url'))
      const ok = createVerify('RSA-SHA256').update(`${h}.${c}`).verify(publicKey, Buffer.from(s, 'base64url'))
      if (!ok || claims.scope !== SCOPES) return send(400, { error: 'invalid_grant' })
      return send(200, { access_token: 'tok' })
    }
    if (path === '/suggest') { const q = u.searchParams.get('q'); return send(200, JSON.stringify([q, [`${q} norway`, ...(q.includes('crm') ? ['maritime crm software', 'maritime crm salary', 'crm maritime ventures ltd', 'maritime task management', 'maritime sales pipeline software'] : ['bookingsystem for turoperatører', 'company travel booking system', 'is tour operator a travel agent', 'overbooking tours', 'tour operator reservation systems', 'tour company booking software'])]])) }
    if (path === '/site/sitemap.xml') return send(200, `<urlset>${['/', '/embark/', '/zh-Hans/embark/', '/embark/guides/avoid-overbooking-boat-tours/', '/wheelhouse/', '/gone/'].map((p) => `<url><loc>https://portlink.app${p}</loc></url>`).join('')}</urlset>`, 'application/xml')
    if (path === '/site/') return send(200, page('Portlink', 'Portlink connects port calls, excursion operations and the work around them for cruise lines.', ['Maritime work, connected.']), 'text/html')
    if (path === '/site/embark/') return send(200, page('Embark · Tour operator booking system with quay check-in for small boat operators', null, ['Bookings meet the quay', 'Second']), 'text/html')
    if (path === '/site/embark/guides/avoid-overbooking-boat-tours/') return send(200, page('How to stop overbooking your boat trips', 'A guide for small boat operators on capacity, holds and waitlists so a sailing never sells more seats than it has.', ['Stop overbooking']), 'text/html')
    if (path === '/site/zh-Hans/embark/') return send(200, page('Embark', null, []), 'text/html')
    if (path === '/site/wheelhouse/') return send(200, page('Portlink', 'Manage maritime tasks, timelines and commercial deals in one workspace, inside Portlink Platform.', ['Boards tied to the call'], '', '<h2>Follow commercial work</h2><p>Keep every maritime sales pipeline and deal next to the port call.</p>'), 'text/html')
    if (path === '/site/gone/') return send(404, 'no', 'text/html')
    if (req.headers.authorization !== 'Bearer tok') return send(401, { error: { message: 'no bearer' } })
    if (path === '/gsc/sites') return send(200, { siteEntry: mode === 'hidden' ? [] : [{ siteUrl: SITE, permissionLevel: 'siteOwner' }] })
    if (path === `/gsc/sites/${SITE}/sitemaps`) return send(200, { sitemap: [{ path: 'https://portlink.app/sitemap.xml', errors: '0', warnings: '0', contents: [{ submitted: '5', indexed: '3' }] }] })
    if (path === `/gsc/sites/${SITE}/searchAnalytics/query` && req.method === 'POST') {
      const b = JSON.parse(raw)
      if (mode === 'empty') return send(200, {})
      if (b.dimensionFilterGroups) return send(200, { rows: [{ clicks: 30, impressions: 600, ctr: 0.05, position: 4.2 }] })
      if (b.startDate === '2026-11-07') return send(200, { rows: [
        { keys: ['port call software', 'https://portlink.app/platform/'], clicks: 1, impressions: 400, ctr: 0.0025, position: 11.4 },
        { keys: ['portlink', 'https://portlink.app/'], clicks: 2, impressions: 200, ctr: 0.01, position: 1.3 },
        { keys: ['shorex software', 'https://portlink.app/platform/'], clicks: 3, impressions: 60, ctr: 0.05, position: 6 },
        { keys: ['shorex software', 'https://portlink.app/zh-Hans/embark/'], clicks: 0, impressions: 40, ctr: 0, position: 9 },
        { keys: ['rare', 'https://portlink.app/embark/'], clicks: 0, impressions: 5, ctr: 0, position: 12 },
      ] })
      return send(200, { rows: [{ keys: ['portlink', 'https://portlink.app/'], clicks: 1, impressions: 50, ctr: 0.02, position: 2 }] })
    }
    if (path === '/ga4/properties/556318334:runReport') return send(200, { rows: [{ dimensionValues: [{ value: '/embark/?utm=x' }], metricValues: [{ value: '12' }, { value: '8' }, { value: '2' }] }] })
    return send(404, { error: { message: `selftest: unexpected ${req.method} ${path}` } })
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const base = `http://127.0.0.1:${server.address().port}`
  const endpoints = { tokenUrl: `${base}/token`, gscBase: `${base}/gsc`, ga4Base: `${base}/ga4`, suggestUrl: `${base}/suggest`, siteBase: `${base}/site`, suggestDelayMs: 0 }
  const ledger = { changes: [
    { id: 'due', url: '/embark/', summary: 'due change', shippedAt: '2026-10-20', baseline: { clicks: 10, impressions: 500, ctr: 0.02, position: 9 }, result: null },
    { id: 'young', url: '/wheelhouse/', summary: 'young change', shippedAt: '2026-12-01', baseline: { clicks: 1, impressions: 10, ctr: 0.1, position: 20 }, result: null },
  ] }
  const run = (m) => { mode = m; return gather(key, cfg, { end: '2026-12-04', now: new Date('2026-12-07T12:00:00Z'), endpoints, ledger }) }

  const checks = []
  const check = (name, ok, got = '') => checks.push({ name, ok, got })
  try {
    const w = windows({ now: new Date('2026-12-07T12:00:00Z') })
    check('default window is 28 days ending three days ago, previous abuts it', w.current.start === '2026-11-07' && w.current.end === '2026-12-04' && w.previous.end === '2026-11-06', JSON.stringify(w))
    check('locale prefixes are stripped and products mapped', basePath('https://portlink.app/zh-Hans/embark/for/x/') === '/embark/for/x/' && productOf('https://portlink.app/zh-Hant/wheelhouse/', cfg.products) === 'wheelhouse' && productOf('https://portlink.app/', cfg.products) === 'platform' && productOf('https://portlink.app/team/', cfg.products) === 'other')
    check('expected CTR falls with position', expectedCtr(1) > expectedCtr(3) && expectedCtr(3) > expectedCtr(10) && expectedCtr(15) < expectedCtr(10) && expectedCtr(15) > 0)

    const data = await run('data')
    const r = buildRun(data, cfg, ledger, new Date('2026-12-07T12:00:00Z'))
    const kind = (k) => r.findings.filter((f) => f.kind === k)
    check('striking: position 11 with 400 impressions is found and scored', kind('striking').some((f) => f.query === 'port call software' && f.score > 30 && f.product === 'platform'), JSON.stringify(kind('striking')))
    check('striking: under the impression floor is ignored', !r.findings.some((f) => f.query === 'rare'))
    check('ctr: position 1.3 at 1 % click rate is a rewrite', kind('ctr').some((f) => f.query === 'portlink' && f.url === 'https://portlink.app/'), JSON.stringify(kind('ctr')))
    check('cannibal: one query on two different pages is flagged', kind('cannibal').some((f) => f.query === 'shorex software' && f.pages.length === 2), JSON.stringify(kind('cannibal')))
    check('gap: "maritime crm software" has no page and is an article candidate', kind('gap').some((f) => f.query === 'maritime crm software' && f.product === 'wheelhouse'), JSON.stringify(kind('gap')))
    const wording = kind('wording')
    check('wording: a phrase only the page body answers names that page, not a new article', wording.some((f) => f.query === 'maritime sales pipeline software' && f.url === 'https://portlink.app/wheelhouse/' && f.language === 'English' && /title, H1 or meta description of \/wheelhouse\//.test(f.action)) && !kind('gap').some((f) => f.query === 'maritime sales pipeline software'), JSON.stringify(wording))
    check('gap: CRM appears only in the shared header and footer, so it stays a gap (chrome is not page text)', kind('gap').some((f) => f.query === 'maritime crm software') && !wording.some((f) => f.query === 'maritime crm software'))
    check('language: a Norwegian phrase is labelled Norwegian in the finding and in the digest', kind('gap').some((f) => f.query === 'bookingsystem for turoperatører' && f.language === 'Norwegian' && f.action.includes('(Norwegian)')) && markdown(r).includes('(Norwegian)') && kind('gap').filter((f) => f.query === 'maritime crm software').every((f) => f.language === 'English'), JSON.stringify(kind('gap')))
    check('mainText drops header, nav, footer, aside, scripts; falls back to body without <main>', mainText('<body><nav>menu</nav><main><p>alpha</p><aside>side</aside><script>x()</script></main><footer>foot</footer></body>') === 'alpha' && mainText('<body><header>h</header><p>beta</p><footer>f</footer></body>') === 'beta')
    check('stem: shipping meets ship, booking meets book', stem('shipping') === 'ship' && stem('booking') === 'book' && stem('ships') === 'ship')
    check('gap: a phrase the embark title covers is not a gap', !kind('gap').some((f) => f.query === 'tour operator booking system'), JSON.stringify(kind('gap')))
    const gaps = kind('gap').map((f) => f.query)
    check('gap relevance: off-target phrases (no anchor, consumer questions, jobs) never become article work', !['company travel booking system', 'is tour operator a travel agent', 'maritime crm salary', 'crm maritime ventures ltd'].some((q) => gaps.includes(q)) && relevant('online reservation software for tour operators', 'x', 'embark', cfg) && relevant('booking system båtturer', 'x', 'embark', cfg) && !relevant('support crm', 'x', 'platform', cfg), JSON.stringify(gaps))
    const rel = (q, prod) => relevant(q, 'x', prod, cfg)
    check('anchors match whole words, not inside other words', !rel('portal software for shipping', 'platform') && !rel('ribbon booking app', 'embark') && !rel('tourism management system', 'embark') && !rel('what is marine management', 'wheelhouse') && rel('maritime project management', 'wheelhouse') && rel('tours booking software', 'embark'))
    check('on-target questions and wider phrasings survive the filter', rel('what is the best booking system for tour operators', 'embark') && rel('how does a rib safari booking system work', 'embark') && rel('cruise excursion software', 'platform') && rel('how much does tour booking software cost', 'embark'))
    check('a page that answers a phrase in its URL, headings or a synonym is not a gap', !gaps.includes('overbooking tours') && !gaps.includes('tour operator reservation systems') && !gaps.includes('tour company booking software') && !gaps.includes('maritime task management'), JSON.stringify(gaps))
    check('verdict: one click on a zero baseline is flat, not a win', verdict({ clicks: 0, position: 30, impressions: 20 }, { clicks: 1, position: 29.5, impressions: 22 }) === 'flat')
    const tech = kind('technical').map((f) => f.issue).join(' | ')
    check('technical: overlong title, missing description and two H1s on /embark/', /title \d+ characters/.test(tech) && tech.includes('no meta description') && tech.includes('2 H1s'), tech)
    check('technical: shared title and a 404 in the sitemap', tech.includes('title shared by 2 pages') && tech.includes('answers 404'), tech)
    check('technical: locale copies are not double-reported', !kind('technical').some((f) => f.url.includes('/zh-Hans/') && f.issue !== 'answers 404'))
    check('scored findings come first, highest score first', r.findings[0].score >= (r.findings[1].score ?? -1) && r.findings[0].score != null)
    check('per-product totals and GA4 sessions land on the right product', r.products.platform.search.impressions === 660 && r.products.embark.sessions === 12 && r.products.embark.keyEvents === 2 && r.products.platform.previous.clicks === 1, JSON.stringify(r.products))
    check('ledger: only the change old enough is judged, and it gained', r.judgements.length === 1 && r.judgements[0].id === 'due' && r.judgements[0].verdict === 'keep', JSON.stringify(r.judgements))
    check('verdict: loss and flat are told apart', verdict({ clicks: 10, position: 5, impressions: 100 }, { clicks: 6, position: 8, impressions: 100 }) === 'worse' && verdict({ clicks: 10, position: 5, impressions: 100 }, { clicks: 11, position: 5.5, impressions: 100 }) === 'flat')
    check('markdown digest renders every section that has findings', ['Close to page one', 'Seen but not clicked', 'Split between pages', 'Searches no page answers', 'Technical', 'Changes judged'].every((s) => markdown(r).includes(s)))

    const e = buildRun(await run('empty'), cfg, ledger)
    check('no Search Console rows is an empty run with a note, gaps still found', e.empty && typeof e.note === 'string' && e.findings.some((f) => f.kind === 'gap'), JSON.stringify(e).slice(0, 200))
    let hidden = 'returned'
    try { await run('hidden') } catch (x) { hidden = x instanceof Refused ? x.message : String(x) }
    check('a property the account cannot see is refused, never an empty run', hidden.includes('cannot read'), hidden)

    const allowed = new Set(['POST /token', 'GET /gsc/sites', `GET /gsc/sites/${SITE}/sitemaps`, `POST /gsc/sites/${SITE}/searchAnalytics/query`, 'POST /ga4/properties/556318334:runReport', 'GET /suggest'])
    const strays = [...new Set(seen)].filter((s) => !allowed.has(s) && !s.startsWith('GET /site/'))
    check(`read-only: ${seen.length} requests, only token, Search Console reads, GA4 runReport, autocomplete and page GETs`, strays.length === 0, strays.join(', '))
    check('read-only scopes only', SCOPES.split(' ').every((s) => s.endsWith('.readonly')))
  } finally {
    server.close()
  }
  for (const c of checks) console.log(`${c.ok ? 'ok  ' : 'FAIL'}  ${c.name}${c.ok ? '' : `\n      got: ${c.got}`}`)
  const failed = checks.filter((c) => !c.ok).length
  console.log(`seo-engine selftest: ${checks.length - failed} of ${checks.length} passed (local stand-in, nothing from Google)`)
  return failed ? 1 : 0
}

if (import.meta.url === new URL(process.argv[1], 'file:').href) process.exitCode = await main()
