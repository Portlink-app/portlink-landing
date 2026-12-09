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
 *   node scripts/seo-engine.mjs --snapshot seo/fixtures/live-pages-<date>.json --page / --page /wheelhouse/ ...
 *                                                                        saves those live pages as parsed (the regression fixture the self-test judges)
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
 *   wording    an on-target phrase that one page's main text answers (all its words together in one passage) but its
 *              title, headings and description do not: put the phrase in that page's title, H1 or description
 *   gap        an autocomplete phrase buyers type that no page of its language answers and we do not rank for: an
 *              article (only on-target phrases: a product anchor plus an intent word and no noise word, see relevant());
 *              it names the closest page when one answers at least half of the words (head fields first, then own product, rare words, text)
 *              wording and gap findings carry the phrase's language and the digest prints it; phrases with the
 *              same needs on the same page are one finding listing all of them
 *   technical  missing, duplicate or overlong titles and descriptions, missing or repeated H1, noindex, non-200
 *   locale     a translated copy of a doc the site will not serve or index (hub state, stale English hash, missing
 *              file), one finding per doc listing its locales; read from the vendored Language Hub manifest, no network
 * Autocomplete is read per market (seo/config.json `markets`: locale, hl, gl): each locale's seeds are expanded with that
 * market's autocomplete, judged by that locale's anchors and answered only by pages under /<locale>/ (Norwegian with its
 * stemmer, the other locales without one, so their coverage is read conservatively).
 * score = extra clicks over the period if the finding is fixed (striking: reaching position 3; ctr: reaching
 * the usual rate). Gaps have no volume source yet, so their score is null and they rank after scored items.
 *
 * JUDGING. The loop runs every 3 to 4 days, but a change is judged only on a 28-day window after it shipped,
 * against the 28 days before (Search Console trails real time by about 3 days; rankings move over weeks).
 */
import { generateKeyPairSync, createVerify, createHash } from 'node:crypto'
import { readFileSync, writeFileSync, mkdirSync, existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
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

const LOCALE = /^\/[a-z]{2,3}(?:-[A-Z][A-Za-z]{1,3})?(?=\/)/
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

const STOP = new Set('a an and the for of to in on with by at from is are how what best app apps software system systems tool tools platform platforms online free solution solutions i my your our vs or og for til med en et å'.split(' '))
export const terms = (s) => (s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9æøå]+/g) ?? []).filter((t) => !STOP.has(t))

const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// Whole-word match with English plural and -ing endings ("tour" hits "tours", never "tourism"; "port" never
// "portal"); a trailing * matches any ending, for Norwegian compounds ("båt*" hits "båtturer").
// `uni` (non-English markets) treats every Unicode letter and digit as a word character, so "bokning" is not
// found inside "överbokning".
const has = (phrase, term, uni = false) => {
  const t = term.toLowerCase()
  if (uni) {
    const body = t.endsWith('*') ? esc(t.slice(0, -1)) : `${esc(t)}(?:s|es|ing)?(?![\\p{L}\\p{N}])`
    return new RegExp(`(?:^|[^\\p{L}\\p{N}])${body}`, 'u').test(phrase)
  }
  const body = t.endsWith('*') ? esc(t.slice(0, -1)) : `${esc(t)}(?:s|es|ing)?(?![a-z0-9æøå])`
  return new RegExp(`(?:^|[^a-z0-9æøå])${body}`).test(phrase)
}

/**
 * Strips -ing and plural endings so a word and its plural or -ing form meet on one stem: "systems", "tours",
 * "passengers", "services", "companies", "booking" and "bookings" all match their singular. The rule is the same
 * for every word, so two forms of one word always meet; unrelated words ("operator", "operate") never do.
 */
export const stem = (t) => {
  for (const suf of ['ings', 'ing']) {
    if (t.endsWith(suf) && t.length - suf.length >= 4) {
      const r = t.slice(0, -suf.length)
      return /([a-z])\1$/.test(r) && !/(ll|ss)$/.test(r) ? r.slice(0, -1) : r // shipping -> ship
    }
  }
  if (t.length < 4) return t
  if (t.endsWith('ies')) return `${t.slice(0, -3)}y`
  if (/(?:ss|x|ch|sh|zz)es$/.test(t)) return t.slice(0, -2)
  if (t.endsWith('s') && !/(?:ss|us)$/.test(t)) return t.slice(0, -1)
  return t
}
/**
 * Canonical English term for matching. relevance.variants holds only true equivalents (one lemma, an
 * abbreviation: "managing" and "management" are "manage", "shorex" is "excursion") and applies everywhere;
 * relevance.productSynonyms holds concept-level equivalences, each scoped to one product and justified in
 * the config, and applies only to that product's phrases. Nothing else is merged: "ship" is never "maritime".
 */
const canon = (cfg, product) => {
  const syn = { ...(cfg.relevance?.variants ?? {}), ...(cfg.relevance?.productSynonyms?.[product] ?? {}) }
  return (t) => { const s = stem(t); return syn[t] ?? syn[s] ?? s }
}

const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
const NB_STOP = new Set('og eller av pa som er de det du din ditt dine vi var har fra om ved'.split(' '))
/** Light Norwegian stemmer: -ene, -ane, -er, -en, -et, -a, -e ("operatørene", "bookinger", "turen" -> "operatør", "booking", "tur"). */
export const stemNb = (t) => {
  for (const suf of ['ene', 'ane', 'er', 'en', 'et', 'a', 'e']) if (t.endsWith(suf) && t.length - suf.length >= 3) return t.slice(0, -suf.length)
  return t
}
/**
 * Norwegian tokens, one per content word: {s: stem, join: stem + next stem (two words that form one compound),
 * elide: the prefix of a hyphen-elided compound ("tur- og aktivitetsoperatører" gives "aktivitetsoperatør"
 * elide "tur", so it also reads "turoperatør")}. "-system" is dropped like the English stop word, so
 * "bookingsystem" is "booking".
 */
export function tokensNb(text) {
  const t = norm(text)
  const raw = [...t.matchAll(/([a-z0-9æøå]+)(-(?=\s))?/g)].map((m) => ({ w: m[1], hy: Boolean(m[2]), at: m.index, end: m.index + m[0].length }))
  const out = []
  let elide = null, end = 0
  raw.forEach(({ w, at, end: to }, i) => {
    if (LETTER.test(w)) return
    if (NB_STOP.has(w) || STOP.has(w)) { if ((w === 'og' || w === 'eller') && raw[i - 1]?.hy) elide = stemNb(raw[i - 1].w); return }
    out.push({ s: stemNb(w.length > 6 ? w.replace(/system(?:er|et)?$/, '') : w), elide, brk: breaks(t.slice(end, at)) })
    elide = null
    end = to
  })
  out.forEach((k, i) => { if (out[i + 1]) k.join = k.s + out[i + 1].s })
  return out
}
/** English tokens {s: canonical stem, brk: punctuation or a word other than a preposition or article sits between this word and the previous content word}. */
// Prepositions, articles and the generic intent words (TRANSPARENT) join two words into one phrase ("excursions to cruise passengers", "booking software for tours"); anything else between them (and, or, punctuation, any other stop word) breaks it.
// Generic intent words (software, system, app, tool, platform, solution) say what the thing is, not what it is about: on a page they are transparent, so "Booking software for snowmobile tours" holds the words booking, snowmobile, tour touching, exactly as "snowmobile tour booking" does. Same rule in English and Norwegian.
const TRANSPARENT = 'software system systems app apps tool tools platform platforms solution solutions'.split(' ')
// Possessives (your, our, my) join like articles: "the booking widget to your website" holds booking, widget and website touching.
const LINK = new Set('of to for in on with by at from the a an your our my av pa til med i fra om ved en et'.split(' ').concat(TRANSPARENT))
// A lone letter is a modifier, not a word of its own ("e-bike", "b2b" stays): transparent like the intent words.
const LETTER = /^[a-zæøå]$/
const breaks = (between) => /[^\s-]/.test(between.replace(/[a-zæøå]+/g, (w) => (LINK.has(w) || w.length === 1 ? ' ' : w)))
// A list of single-word names ("FareHarbor, Bokun, Rezdy and Checkfront", "Boards, Timeline and Calendar") is one run in any order: a comma, "and", "or", "vs" or "&" between two items that are each ONE word (no neighbour word touching them) does not break. Items of two or more words never join ("the port agent and ship master" still never answers "ship agent").
const LIST_SEP = /^[\s,&]*(?:(?:and|or|vs)[\s,&]*)?$/
export const tokensEn = (text, cn) => {
  const t = norm(text), out = []
  let end = 0
  for (const m of t.matchAll(/[a-z0-9æøå]+/g)) {
    if (STOP.has(m[0]) || LETTER.test(m[0])) continue
    const between = t.slice(end, m.index)
    out.push({ s: cn(m[0]), brk: breaks(between), list: out.length > 0 && LIST_SEP.test(between) && /[,&]|\b(?:and|or|vs)\b/.test(between) })
    end = m.index + m[0].length
  }
  const solo = (i) => (i === 0 || out[i].brk) && (i === out.length - 1 || out[i + 1].brk)
  const joins = out.map((k, i) => k.brk && k.list && solo(i - 1) && solo(i))
  out.forEach((k, i) => { if (joins[i]) k.brk = false; delete k.list })
  return out
}
/** Does phrase term T (already stemmed) match page token k? English: the same stem. Norwegian: also as the start or end of a longer compound (4+ letters), as two adjacent words, as an elided compound. */
const matchEn = (T, k) => k.s === T
const matchNb = (T, k) => k.s === T || k.join === T
  || (T.length >= 4 && k.s.length > T.length && (k.s.startsWith(T) || k.s.endsWith(T)))
  || Boolean(k.elide && T.startsWith(k.elide) && T.length - k.elide.length >= 4 && k.s.endsWith(T.slice(k.elide.length)))

/**
 * Share of the phrase's terms found together in ONE passage, within a window holding at most `gap` other content
 * words (never spread over a long passage or over several passages). Unordered: the terms must touch, in any
 * order, with only a space, a hyphen or a preposition between them ("manage maritime tasks" answers "maritime task management";
 * "the port agent and ship master" never answers "ship agent"). `ordered`: the terms must come in the
 * phrase's own order, with up to `gap` other words between them ("booking for our tour operators" answers
 * "booking tour operators"); "the agent, the DMC and the ship" never answers "ship agent".
 */
export function phraseShare(need, passages, match, gap = 2, ordered = false) {
  const n = need.length
  const bits = (m) => { const out = []; for (let j = 0; m; j++, m >>= 1) if (m & 1) out.push(j); return out }
  let best = 0
  for (const toks of passages) {
    const hits = toks.map((k) => need.reduce((m, T, j) => (match(T, k) ? m | (1 << j) : m), 0))
    for (let l = 0; l < toks.length; l++) {
      if (!hits[l]) continue
      if (ordered) {
        for (const j0 of bits(hits[l])) {
          let last = j0, c = 1
          if (c > best) best = c
          for (let r = l + 1; r < toks.length && r - l < n + gap; r++) {
            const next = bits(hits[r]).find((j) => j > last)
            if (next === undefined) continue
            last = next; c++
            if (r - l + 1 - c <= gap && c > best) best = c
          }
        }
      } else {
        let seen = 0
        for (let r = l; r < toks.length && r - l < n + gap; r++) {
          if (r > l && toks[r].brk) break // unordered words must touch: no punctuation or stop word between them
          seen |= hits[r]
          const c = bits(seen).length
          if (hits[r] && r - l + 1 - c <= gap && c > best) best = c
        }
      }
      if (best === n) return 1
    }
  }
  return best / n
}

/** The everyday test: terms adjacent in any order, or in the phrase's own order with at most `gap` words between them. */
export const tightShare = (need, passages, match, gap = 2) => Math.max(phraseShare(need, passages, match, 0), phraseShare(need, passages, match, gap, true))

/**
 * Tokens of a locale without a stemmer (every site locale except en and nb): diacritic-folded Unicode words, the
 * locale's filler words (relevance.stopByLocale) dropped and transparent between two words, each word cut to six
 * letters so plain inflections ("buchung", "buchungen") meet. Matching is the exact cut word (matchEn), with no
 * compound splitting, so it can only under-match: an unknown language yields more gaps, never a false cover.
 */
export function tokensLoc(text, locale, cfg) {
  const stop = new Set((cfg.relevance?.stopByLocale?.[locale] ?? []).map(norm))
  const t = norm(text), out = []
  let end = 0
  for (const m of t.matchAll(/[\p{L}\p{N}]+/gu)) {
    if (m[0].length < 2 || stop.has(m[0])) continue
    const between = t.slice(end, m.index).replace(/[\p{L}\p{N}]+/gu, (w) => (stop.has(w) ? ' ' : w))
    out.push({ s: m[0].slice(0, 6), brk: /[^\s-]/.test(between) })
    end = m.index + m[0].length
  }
  return out
}

/** The markets to read autocomplete for: config `markets`, else the one English market from `autocomplete`. */
export function marketsOf(cfg) {
  return cfg.markets?.length ? cfg.markets : [{ locale: 'en', hl: cfg.autocomplete?.hl ?? 'en', gl: cfg.autocomplete?.gl ?? '' }]
}

/** Seeds for one product in one market: English = the product's seeds; others = seedsByLocale plus the hub's chosen keywords, minus any seed the English market already asks. */
export function seedsFor(cfg, product, locale, hubKeywords = {}) {
  const p = cfg.products[product]
  if (locale === 'en') return p.seeds
  const had = new Set(p.seeds.map((x) => x.toLowerCase()))
  return [...new Set([...(p.seedsByLocale?.[locale] ?? []), ...(hubKeywords[locale]?.[product] ?? [])].map((x) => x.toLowerCase()))].filter((x) => !had.has(x))
}

/** Is an autocomplete phrase on target for this product? Seeds always are; others need an anchor, an intent word and no noise. */
export function relevant(phrase, seed, product, cfg, locale = 'en') {
  const p = phrase.toLowerCase()
  if (p === seed.toLowerCase()) return true
  const rel = cfg.relevance ?? {}
  if (locale !== 'en') {
    // Another market: its own anchors only; the English intent and noise words (loan words such as "software", "app")
    // plus the locale's own.
    const noise = [...(rel.noise ?? []), ...(rel.noiseByLocale?.[locale] ?? [])]
    if (noise.some((t) => has(p, t, true))) return false
    const anchors = cfg.products[product]?.anchorsByLocale?.[locale] ?? []
    const intent = [...(rel.intent ?? []), ...(rel.intentByLocale?.[locale] ?? [])]
    return anchors.some((t) => has(p, t, true)) && intent.some((t) => has(p, t, true))
  }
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
    // Block-level tags end a passage (a newline); inline tags (span, strong, em) do not. Phrase matching works inside one passage.
    .replace(/<\/?(?:h[1-6]|p|li|ul|ol|div|section|article|tr|td|th|br|button|a|figure|figcaption|blockquote|dt|dd|dl|label|details|summary|table|form|select|option)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
  return decodeEntities(stripped).replace(/[ \t\f\r]+/g, ' ').replace(/ ?\n[ \n]*/g, '\n').trim()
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

// Calls = sum over markets and products of that market's seeds (one request each, 250 ms apart).
async function suggest(cfg, ep, fetchImpl, delayMs = 250, hubKeywords = {}) {
  const out = []
  for (const market of marketsOf(cfg)) {
    const hl = market.hl ?? 'en'
    for (const product of Object.keys(cfg.products)) {
      for (const seed of seedsFor(cfg, product, market.locale, hubKeywords)) {
        const u = new URL(ep.suggestUrl)
        u.search = new URLSearchParams({ client: 'firefox', q: seed, hl, gl: market.gl ?? '' })
        let list = []
        try {
          const res = await fetchImpl(u, { headers: { 'user-agent': UA } })
          if (res.ok) {
            // client=firefox answers in the charset its header names (ISO-8859-1 for some locales), not always UTF-8.
            const charset = (res.headers.get('content-type') ?? '').match(/charset=([^;]+)/i)?.[1] ?? 'utf-8'
            list = JSON.parse(new TextDecoder(charset.trim()).decode(await res.arrayBuffer()))[1] ?? []
          }
        } catch { /* autocomplete is a hint, never a reason to fail the run */ }
        for (const phrase of new Set([seed, ...list])) out.push({ product, seed, phrase: phrase.toLowerCase(), hl, locale: market.locale })
        if (delayMs) await sleep(delayMs)
      }
    }
  }
  return out
}

// ---------------------------------------------------------------- Language Hub bundle (files only, no network)

const sha256 = (file) => createHash('sha256').update(readFileSync(file)).digest('hex')

/**
 * Reads vendor/portlink-l10n/content/manifest.json and checks each doc the way lib/i18n/content-locales.ts does:
 * English hash against content/<doc>.mdx, translated file present. Returns null when there is no manifest.
 * Shape: { docs: [{ doc, stale, locales: [{ locale, state, indexable, reason, keyword, fileExists }] }] }
 */
export function readTranslations(root = ROOT) {
  const vendor = join(root, 'vendor', 'portlink-l10n', 'content')
  const file = join(vendor, 'manifest.json')
  if (!existsSync(file)) return null
  const m = JSON.parse(readFileSync(file, 'utf8'))
  const docs = Object.entries(m.docs ?? {}).map(([doc, d]) => {
    const en = join(root, 'content', `${doc}.mdx`)
    return {
      doc,
      stale: !existsSync(en) || sha256(en) !== d.enSourceHash,
      locales: Object.entries(d.locales ?? {}).map(([locale, e]) => ({
        locale, state: e.state, indexable: !!e.indexable, reason: e.reason ?? '', keyword: e.keyword ?? null,
        fileExists: existsSync(join(vendor, locale, `${doc}.mdx`)),
      })),
    }
  })
  return { docs }
}

/** The hub-chosen keyword of each doc copy, as extra seeds: { locale: { product: [keyword] } }. */
export function hubKeywordsOf(translations, cfg) {
  const out = {}
  for (const d of translations?.docs ?? []) {
    const product = productOf(`/${d.doc}/`, cfg.products)
    if (!cfg.products[product]) continue
    for (const l of d.locales) {
      if (!l.keyword) continue
      ;((out[l.locale] ??= {})[product] ??= []).push(l.keyword)
    }
  }
  return out
}

export async function gather(key, cfg, { days = 28, end, now, endpoints = GOOGLE, fetchImpl = fetch, crawlSite = true, autocomplete = true, ledger = null, root = ROOT } = {}) {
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
  const translations = readTranslations(root)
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
    suggestions: autocomplete ? await suggest(cfg, ep, fetchImpl, ep.suggestDelayMs ?? 250, hubKeywordsOf(translations, cfg)) : [],
    translations,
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

const LANGUAGE_NAMES = { en: 'English', nb: 'Norwegian', no: 'Norwegian', nn: 'Norwegian', sv: 'Swedish', da: 'Danish', fi: 'Finnish', de: 'German', fr: 'French', es: 'Spanish', it: 'Italian', pt: 'Portuguese', nl: 'Dutch', pl: 'Polish' }
/** Language of a phrase: the autocomplete language when it is not English, else Norwegian when it holds a marker word or letter. */
export function languageOf(phrase, hl, cfg) {
  const code = (hl ?? 'en').toLowerCase().split('-')[0]
  if (code !== 'en') return LANGUAGE_NAMES[code] ?? code
  const p = phrase.toLowerCase()
  if (/[æøå]/.test(p) || (cfg.relevance?.norwegian ?? []).some((t) => has(p, t))) return 'Norwegian'
  return 'English'
}
/** Locale folder of a language: Norwegian pages live under /nb/, English ones are unprefixed. A phrase is judged only against pages in its own language. */
const LANGUAGE_CODE = { English: 'en', Norwegian: 'nb', Swedish: 'sv', Danish: 'da', Finnish: 'fi', German: 'de', French: 'fr', Spanish: 'es', Italian: 'it', Portuguese: 'pt', Dutch: 'nl', Polish: 'pl' }
const pathOf = (url) => new URL(url).pathname
const localeOf = (url) => { const m = new URL(url).pathname.match(LOCALE); return m ? m[0].slice(1) : 'en' }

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

  // Phrases buyers type, judged in three steps, each against the pages of the phrase's OWN language only (English =
  // unprefixed, Norwegian = /nb/) and only pages that may carry the answer (status 200, indexable, not a case study or
  // legal page: relevance.skipPaths). Best page wins, never the sum of pages; the terms must sit together in one passage:
  //  1. one head field (title, one heading, description or URL slug) holds at least gapCoverage of the phrase's terms
  //     TOUCHING (any order) or in the phrase's order with at most phraseGap words between them: answered, nothing to do;
  //  2. else one passage of one page's MAIN text (inside <main>, never header, nav or footer) holds ALL its terms
  //     (bodyCoverage 1) the same way, or, on the phrase's own product pages only, in the phrase's order within one
  //     sentence up to ownPageGap words apart: the page answers it but not where Google weighs most, so a `wording`
  //     finding says to move the phrase into that page's title, H1 or description (own product pages first);
  //  3. else no page answers it: a `gap`, a new page or guide, naming the closest page when it answers most words.
  // Findings with the same target page and the same set of needs are one finding listing all their phrases.
  // A phrase we already rank for on page two or better is skipped.
  const skip = cfg.relevance?.skipPaths ?? []
  const split = (text) => text.split(/[\n.!?;:·|•→]+/).map((x) => x.trim()).filter(Boolean)
  const corpus = data.pages
    .filter((p) => p.status === 200 && !p.noindex && !skip.some((x) => basePath(p.url).includes(x)))
    .map((p) => ({
      url: p.url, locale: localeOf(p.url), product: productOf(p.url, cfg.products), cache: new Map(),
      head: [p.title, ...(p.h1 ?? []), ...(p.h2 ?? []), p.description, basePath(p.url).replace(/[/-]+/g, ' ')].filter(Boolean),
      raw: p.main ?? '', body: [],
      identity: [p.title, ...(p.h1 ?? []), basePath(p.url).replace(/[/-]+/g, ' ')].filter(Boolean), // what a page says it is: title, H1, slug
    }))
  // Teasers and tickers are not evidence for wording. A passage of the main text is dropped when it is (a) a link or related-article card for ANOTHER page: it equals part of that page's title, heading or description, starts with that page's title or H1 (a card prints title then description), or contains that page's meta description (cut from the text before it is split into passages, so a description with its own full stops goes whole); or (b) a ticker or marquee: 5 or more words of which more than half start with a capital letter ("Port calls Voyage planning PDA to FDA Departures Quay check-in Direct bookings Boards Pipeline" on /), a run of labels with no sentence. A page's own title, headings and description are never cut from its own text. (c) On the home page, the hub that summarises every product in lists ("Shared port-call records, voyage planning, PDA to FDA review"), a comma ends a passage, so list items never combine into one phrase.
  const squash = (x) => x.toLowerCase().replace(/\s+/g, ' ').trim()
  const ticker = (x) => { const w = x.split(/\s+/).filter(Boolean); return w.length >= 5 && w.filter((y) => /^\p{Lu}/u.test(y)).length * 2 > w.length }
  const heads = corpus.flatMap((p) => p.head.map((h) => ({ owner: p.url, h })))
  const headText = heads.map((o) => o.h).join('\n')
  const cards = corpus.map((p) => ({ owner: p.url, // what a card for this page prints first: its title (whole, and before " · " or " | ") and H1s
    starts: [...new Set([p.identity[0], p.identity[0]?.split(/\s[·|]\s/)[0], ...(p.identity.slice(1).filter((x) => x !== basePath(p.url).replace(/[/-]+/g, ' ')))].filter(Boolean).map(squash).filter((x) => x.length >= 12))],
    description: (data.pages.find((x) => x.url === p.url)?.description ?? '').trim() }))
  for (const p of corpus) {
    let text = p.raw
    for (const c of cards) {
      if (c.owner === p.url || c.description.length < 25) continue
      text = text.replace(new RegExp(c.description.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'), 'gi'), '\n')
    }
    p.body = (basePath(p.url) === '/' ? split(text).flatMap((x) => x.split(/\s*,\s*/)) : split(text)).filter((x) => !(x.length >= 25 && headText.includes(x) && heads.some((o) => o.owner !== p.url && o.h.includes(x))))
      .filter((x) => { const n = squash(x); return !cards.some((c) => c.owner !== p.url && c.starts.some((st) => n.startsWith(st))) && !ticker(x) })
  }
  const tokenised = (page, part, lang, product, cn) => {
    const key = `${part}|${lang}|${product}`
    if (!page.cache.has(key)) page.cache.set(key, page[part].map((x) => (lang === 'nb' ? tokensNb(x) : lang === 'en' ? tokensEn(x, cn) : tokensLoc(x, lang, cfg))))
    return page.cache.get(key)
  }
  const bodyNeed = t.bodyCoverage ?? t.gapCoverage
  const gapWords = t.phraseGap ?? 2
  const ownGap = t.ownPageGap ?? 8
  const ranked = new Set(data.rows.filter((r) => r.position != null && r.position <= 20).map((r) => r.query.toLowerCase()))
  const seen = new Set()
  const wordings = new Map(), gaps = new Map()
  for (const s of data.suggestions) {
    if (ranked.has(s.phrase)) continue
    // A market's phrase is judged by that market's anchors (relevant); its language then picks the pages and the tokeniser.
    if (!relevant(s.phrase, s.seed, s.product, cfg, s.locale ?? 'en')) continue
    const language = languageOf(s.phrase, s.hl, cfg)
    const code = LANGUAGE_CODE[language] ?? language.toLowerCase()
    if (seen.has(`${code}\t${s.phrase}`)) continue
    seen.add(`${code}\t${s.phrase}`)
    const nb = code === 'nb'
    const cn = canon(cfg, s.product)
    const need = [...new Set((nb ? tokensNb(s.phrase) : code === 'en' ? tokensEn(s.phrase, cn) : tokensLoc(s.phrase, code, cfg)).map((k) => k.s))]
    if (!need.length) continue
    const match = nb ? matchNb : matchEn
    const pages = corpus.filter((p) => p.locale === code)
    // Head fields and every page's text: the words are adjacent in any order, or in the phrase's order with at most `phraseGap` others between them. In the main text of the phrase's own product pages they may also come in the phrase's order within one sentence, up to `ownPageGap` apart (wording only, never "answered").
    const share = (p, part) => tightShare(need, tokenised(p, part, code, s.product, cn), match, gapWords)
    // Main text of another product's page: the phrase's own order only ("Manage vessel capacity" on an Embark page never answers Wheelhouse's "vessel management system"); reversed order counts only on the phrase's own product pages.
    const shareOwn = (p, part) => (p.product === s.product
      ? Math.max(share(p, part), phraseShare(need, tokenised(p, part, code, s.product, cn), match, ownGap, true))
      : phraseShare(need, tokenised(p, part, code, s.product, cn), match, gapWords, true))
    // A vertical landing page (config relevance.verticals, e.g. /embark/for/<vertical>/) answers every phrase of its product whose distinctive words are all in its URL slug, title or H1 (together, touching): the generic words (tour, booking, operator) are the product's own category, not the vertical, so "zipline tour booking" is answered by /embark/for/zipline-adventure-parks/ and "tour guide" (distinctive: guide) never is.
    const vertical = code === 'en' ? cfg.relevance?.verticals?.[s.product] : null
    const distinct = vertical ? need.filter((T) => !vertical.generic.some((g) => cn(g) === T)) : []
    const verticalAnswers = (p) => distinct.length > 0 && basePath(p.url).startsWith(vertical.pathPrefix)
      && p.identity.some((x) => tightShare(distinct, [tokensEn(x, cn)], match, gapWords) === 1)
    const scored = pages.map((p) => ({ p, head: vertical && verticalAnswers(p) ? 1 : share(p, 'head'), body: shareOwn(p, 'body') }))
    const best = scored.reduce((a, x) => Math.max(a, x.head), 0)
    if (best >= t.gapCoverage) continue
    let answering = scored
      .map((x) => ({ url: x.p.url, share: x.body, head: x.head, own: x.p.product === s.product, home: basePath(x.p.url) === '/' }))
      .filter((p) => p.share >= bodyNeed)
      .sort((a, b) => b.head - a.head || Number(b.own) - Number(a.own) || b.share - a.share || Number(a.home) - Number(b.home) || b.url.length - a.url.length)[0] // headline fit first: the page whose title, headings, description or slug already hold most of the phrase; on a full tie the deeper, more specific page beats its hub
    // Closest page: among pages answering at least half the words (and two of them) anywhere and at least one word found on fewer than 60 % of the pages, the one whose HEAD fields (title, headings, description, slug) hold most; on a tie a page of the phrase's own product, not the home page, then the one whose headline fields hold the phrase's RARE words (a word on few pages, "cruise", outweighs one on every page, "tour"; words only in the text count half), then the one whose main text holds most, then the deeper page over its hub.
    const has1 = (p, T, part) => phraseShare([T], tokenised(p, part, code, s.product, cn), match, 0) === 1
    // The dedicated page: when one head field of a page (its title, a heading or its description) holds EVERY word of the phrase, even apart ("Create your first tour and its prices" for "prices tour"), that page is what the wording belongs on, and it takes the finding over from a page that only has a passage with the words (own product pages first, the home page last, then the deeper page). Never turns a gap into a wording finding: a page must first answer in its text somewhere.
    if (answering) {
      const ded = scored.filter((x) => x.p.url !== answering.url && tokenised(x.p, 'head', code, s.product, cn).some((toks) => need.every((T) => toks.some((k) => match(T, k)))))
        .sort((a, b) => Number(b.p.product === s.product) - Number(a.p.product === s.product) || Number(basePath(a.p.url) === '/') - Number(basePath(b.p.url) === '/') || b.body - a.body || b.p.url.length - a.p.url.length)[0]
      if (ded) answering = { url: ded.p.url, share: ded.body, head: ded.head, own: ded.p.product === s.product, home: basePath(ded.p.url) === '/' }
    }
    const df = new Map(need.map((T) => [T, pages.filter((p) => has1(p, T, 'head') || has1(p, T, 'body')).length]))
    const rare = (p) => need.reduce((sum, T) => sum + Math.log((pages.length + 1) / (df.get(T) + 1)) * (has1(p, T, 'head') ? 1 : has1(p, T, 'body') ? 0.5 : 0), 0)
    const near = scored
      .map((x) => ({ url: x.p.url, share: Math.max(x.head, x.body), head: x.head, body: x.body, own: x.p.product === s.product, home: basePath(x.p.url) === '/', page: x.p }))
      .filter((x) => x.share >= 0.5 && x.share * need.length >= 1.999)
      .filter((x) => need.some((T) => df.get(T) / pages.length < 0.6 && (has1(x.page, T, 'head') || has1(x.page, T, 'body')))) // a page that shares only words found on most pages (tour, booking) is no pointer
      .map((x) => ({ ...x, rare: rare(x.page) }))
      .sort((a, b) => b.head - a.head || Number(b.own) - Number(a.own) || Number(a.home) - Number(b.home) || b.rare - a.rare || b.body - a.body || b.url.length - a.url.length)[0]
    const needKey = [...need].sort().join(' ')
    const bucket = answering ? wordings : gaps
    const key = answering ? `${answering.url}|${needKey}` : `${s.product}|${code}|${needKey}`
    const f = bucket.get(key) ?? { product: s.product, seed: s.seed, language, needs: need, queries: [], coverage: r1(best), url: answering?.url ?? null, bodyCoverage: answering ? r1(answering.share) : undefined, nearest: !answering && near ? { url: near.url, share: r1(near.share) } : null }
    f.queries.push(s.phrase)
    bucket.set(key, f)
  }
  const quoted = (f) => f.queries.map((q) => `"${q}"`).join(' and ')
  for (const f of wordings.values()) {
    const query = f.queries.reduce((a, b) => (b.length > a.length ? b : a))
    add({ kind: 'wording', url: f.url, product: f.product, query, queries: f.queries, needs: f.needs, seed: f.seed, language: f.language, coverage: f.coverage, bodyCoverage: f.bodyCoverage, score: null,
      action: `Put ${quoted(f)} (${f.language}) in the title, H1 or meta description of ${pathOf(f.url)}: its text already answers ${f.queries.length > 1 ? 'them' : 'it'}, its headline fields do not.` })
  }
  for (const f of gaps.values()) {
    const query = f.queries.reduce((a, b) => (b.length > a.length ? b : a))
    add({ kind: 'gap', url: null, product: f.product, query, queries: f.queries, needs: f.needs, seed: f.seed, language: f.language, coverage: f.coverage, nearest: f.nearest, score: null,
      action: `Write a page or guide in ${f.language} that answers ${quoted(f)} (${f.language}) for ${cfg.products[f.product]?.name ?? f.product} buyers, linked from the product page.${f.nearest ? ` Closest page today: ${pathOf(f.nearest.url)}, which answers only ${Math.round(f.nearest.share * f.needs.length)} of its ${f.needs.length} words.` : ''}` })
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

  // Translated copies the site will not serve or index, one finding per doc (mirrors lib/i18n/content-locales.ts).
  const order0 = marketsOf(cfg).map((m) => m.locale)
  const rank = (l) => (order0.includes(l) ? order0.indexOf(l) : 99)
  for (const d of data.translations?.docs ?? []) {
    const have = new Set(d.locales.map((l) => l.locale))
    const rows = [...d.locales, ...order0.filter((l) => l !== 'en' && !have.has(l)).map((locale) => ({ locale, missing: true }))]
    const bad = []
    for (const l of rows) {
      let cause, reason
      if (l.missing) { cause = 'missing'; reason = 'not translated yet' }
      else if (d.stale) { cause = 'stale'; reason = 'English changed after translation' }
      else if (!l.indexable) { cause = /tier B|native|human/i.test(l.reason) ? 'review' : 'draft'; reason = l.reason }
      else if (!l.fileExists) { cause = 'missing'; reason = 'translated file missing from the bundle' }
      else continue
      bad.push({ locale: l.locale, state: l.missing ? 'missing' : cause === 'stale' ? 'stale' : l.state, reason, cause })
    }
    if (!bad.length) continue
    bad.sort((a, b) => rank(a.locale) - rank(b.locale) || a.locale.localeCompare(b.locale))
    const fix = []
    if (bad.some((b) => b.cause === 'stale')) fix.push('re-sync the hub so the changed English is retranslated and re-verified')
    if (bad.some((b) => b.cause === 'draft')) fix.push('retranslate and pass the hub judge')
    if (bad.some((b) => b.cause === 'review')) fix.push('get the native review the hub asks for (tier B)')
    if (bad.some((b) => b.cause === 'missing')) fix.push('translate the missing copy in the hub, then re-sync')
    const path = `/${d.doc}/`
    add({ kind: 'locale', url: path, doc: d.doc, locales: bad.map(({ locale, state, reason }) => ({ locale, state, reason })), score: null,
      action: `${path}: ${bad.length} of ${rows.length} translated copies not indexable (${bad.map((b) => `${b.locale} ${b.state}: ${b.reason}`).join('; ')}). To unblock: ${fix.join('; ')}.` })
  }

  const order = { striking: 0, ctr: 1, cannibal: 2, wording: 3, gap: 4, technical: 5, locale: 6 }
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
  const kinds = [['striking', 'Close to page one'], ['ctr', 'Seen but not clicked'], ['cannibal', 'Split between pages'], ['wording', 'Answered in the text, not in the title'], ['gap', 'Searches no page answers'], ['technical', 'Technical'], ['locale', 'Translations not indexable']]
  for (const [k, title] of kinds) {
    const list = run.findings.filter((f) => f.kind === k)
    if (!list.length) continue
    out.push(`## ${title} (${list.length})`, '')
    const cap = k === 'gap' ? 40 : k === 'locale' ? 60 : 25
    for (const f of list.slice(0, cap)) out.push(`- **${f.product}**${f.score != null ? ` · +${f.score} clicks` : ''}: ${f.action}`)
    if (list.length > cap) out.push(`- and ${list.length - cap} more in the JSON`)
    out.push('')
  }
  return out.join('\n')
}

// ---------------------------------------------------------------- CLI

function parseArgs(argv) {
  const o = { days: 28, json: false, write: false, selftest: false, record: false, crawl: true, autocomplete: true, queries: [], pages: [] }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--json') o.json = true
    else if (a === '--write') o.write = true
    else if (a === '--selftest') o.selftest = true
    else if (a === '--record') o.record = true
    else if (a === '--no-crawl') o.crawl = false
    else if (a === '--no-autocomplete') o.autocomplete = false
    else if (a === '--query') o.queries.push(argv[++i])
    else if (a === '--page') o.pages.push(argv[++i])
    else if (['--end', '--url', '--kind', '--summary', '--pr', '--shipped', '--snapshot'].includes(a)) o[a.slice(2)] = argv[++i]
    else if (a === '--days') { o.days = Number(argv[++i]); if (!Number.isInteger(o.days) || o.days < 7 || o.days > 480) throw new RangeError('--days needs 7 to 480') }
    else throw new RangeError(`unknown argument: ${a}`)
  }
  for (const k of ['end', 'shipped']) if (o[k] !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(o[k])) throw new RangeError(`--${k} needs YYYY-MM-DD`)
  if (o.record && (!o.url || !o.kind || !o.summary)) throw new RangeError('--record needs --url, --kind and --summary')
  return o
}

const readJson = (p, fallback) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : fallback)

/** Saves live pages exactly as the engine reads them (plain GET, parsePage), for the regression fixture in selftest. */
async function snapshot(file, paths) {
  if (!paths.length) { console.error('seo-engine: --snapshot needs at least one --page /path/'); return 2 }
  const site = readJson(join(ROOT, 'seo/config.json')).site
  const pages = []
  for (const path of paths) {
    const url = `${site}${path}`
    const res = await fetch(url, { headers: { 'user-agent': UA } })
    if (res.status !== 200) { console.error(`seo-engine: ${url} answered ${res.status}`); return 1 }
    const { title, description, noindex, h1, h2, main } = parsePage(await res.text())
    pages.push({ url, status: 200, title, description, noindex, h1, h2, main })
  }
  mkdirSync(dirname(join(ROOT, file)), { recursive: true })
  writeFileSync(join(ROOT, file), `${JSON.stringify({ schema: 'portlink.seo-pages/1', capturedAt: new Date().toISOString(), site, pages }, null, 1)}\n`)
  console.log(`saved ${pages.length} pages to ${file}`)
  return 0
}

async function main() {
  let o
  try { o = parseArgs(process.argv.slice(2)) } catch (e) { console.error(`seo-engine: ${e.message}`); return 2 }
  if (o.selftest) return selftest()
  if (o.snapshot) return snapshot(o.snapshot, o.pages)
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
  // Two markets keep the call count small: English as before, plus German with one seed of its own.
  cfg.markets = cfg.markets.filter((m) => ['en', 'de'].includes(m.locale))
  cfg.products.embark.seedsByLocale = { de: ['buchungssystem für touranbieter'] }
  // A stand-in Language Hub bundle on disk (never the real vendor/ folder), read the way the site reads it.
  const root = mkdtempSync(join(tmpdir(), 'seo-engine-selftest-'))
  const write = (rel, text) => { const f = join(root, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, text) }
  const enHash = (text) => createHash('sha256').update(text).digest('hex')
  const docs = {}
  const addDoc = (name, hash, locales) => { docs[`embark/${name}`] = { enSourceHash: hash, locales } }
  const entry = (state, indexable, reason, keyword = null) => ({ state, indexable, reason, keyword, judgeScore: null })
  for (const n of ['guides/a', 'guides/b', 'guides/c', 'guides/d', 'help/e', 'help/f']) write(`content/embark/${n}.mdx`, `English ${n}`)
  addDoc('guides/a', enHash('English guides/a'), { de: entry('ai-verified', true, 'ok', 'überbuchung vermeiden'), nb: entry('ai-draft', false, 'state ai-draft, tier A indexes at ai-verified', 'unngå overbooking') })
  addDoc('guides/b', enHash('English guides/b changed later'), { de: entry('ai-verified', true, 'ok') })
  addDoc('guides/c', enHash('English guides/c'), { de: entry('ai-verified', true, 'ok') })
  addDoc('guides/d', enHash('English guides/d'), { de: entry('ai-verified', true, 'ok') })
  addDoc('help/e', enHash('English help/e'), { de: entry('ai-verified', false, 'tier B needs a native review') })
  addDoc('help/f', enHash('English help/f'), { nb: entry('ai-verified', true, 'ok') })
  write('vendor/portlink-l10n/content/manifest.json', JSON.stringify({ schemaVersion: 1, product: 'portlink-landing', docs }))
  for (const [loc, n] of [['de', 'guides/a'], ['de', 'guides/b'], ['de', 'guides/c'], ['de', 'help/e'], ['nb', 'help/f']]) write(`vendor/portlink-l10n/content/${loc}/embark/${n}.mdx`, 'translated')
  const SITE = cfg.gscSite
  const seen = []
  const suggestCalls = []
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
    if (path === '/suggest') {
      const q = u.searchParams.get('q')
      suggestCalls.push({ q, hl: u.searchParams.get('hl'), gl: u.searchParams.get('gl') })
      if (u.searchParams.get('hl') === 'de') return send(200, JSON.stringify([q, ['buchungssystem touranbieter', 'überbuchung vermeiden touren app', 'touranbieter jobs']]))
    }
    if (path === '/suggest') { const q = u.searchParams.get('q'); return send(200, JSON.stringify([q, [`${q} norway`, ...(q.includes('crm') ? ['maritime crm software', 'maritime crm salary', 'crm maritime ventures ltd', 'maritime task management', 'maritime sales pipeline software'] : ['bookingsystem for turoperatører', 'company travel booking system', 'is tour operator a travel agent', 'overbooking tours', 'tour operator reservation systems', 'tour company booking software'])]])) }
    if (path === '/site/sitemap.xml') return send(200, `<urlset>${['/', '/embark/', '/zh-Hans/embark/', '/de/embark/', '/embark/guides/avoid-overbooking-boat-tours/', '/wheelhouse/', '/gone/'].map((p) => `<url><loc>https://portlink.app${p}</loc></url>`).join('')}</urlset>`, 'application/xml')
    if (path === '/site/') return send(200, page('Portlink', 'Portlink connects port calls, excursion operations and the work around them for cruise lines.', ['Maritime work, connected.']), 'text/html')
    if (path === '/site/embark/') return send(200, page('Embark · Tour operator booking system with quay check-in for small boat operators', null, ['Bookings meet the quay', 'Second']), 'text/html')
    if (path === '/site/embark/guides/avoid-overbooking-boat-tours/') return send(200, page('How to stop overbooking your boat trips', 'A guide for small boat operators on capacity, holds and waitlists so a sailing never sells more seats than it has.', ['Stop overbooking']), 'text/html')
    if (path === '/site/de/embark/') return send(200, page('Embark: Buchungssystem für Touranbieter', 'Buchungen am Anleger prüfen.', ['Buchungen am Anleger']), 'text/html')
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
  const run = (m) => { mode = m; return gather(key, cfg, { end: '2026-12-04', now: new Date('2026-12-07T12:00:00Z'), endpoints, ledger, root }) }

  const checks = []
  const check = (name, ok, got = '') => checks.push({ name, ok, got })
  try {
    const w = windows({ now: new Date('2026-12-07T12:00:00Z') })
    check('default window is 28 days ending three days ago, previous abuts it', w.current.start === '2026-11-07' && w.current.end === '2026-12-04' && w.previous.end === '2026-11-06', JSON.stringify(w))
    check('locale prefixes are stripped and products mapped', basePath('https://portlink.app/zh-Hans/embark/for/x/') === '/embark/for/x/' && productOf('https://portlink.app/zh-Hant/wheelhouse/', cfg.products) === 'wheelhouse' && productOf('https://portlink.app/', cfg.products) === 'platform' && productOf('https://portlink.app/team/', cfg.products) === 'other')
    check('expected CTR falls with position', expectedCtr(1) > expectedCtr(3) && expectedCtr(3) > expectedCtr(10) && expectedCtr(15) < expectedCtr(10) && expectedCtr(15) > 0)

    const data = await run('data')
    const ownCalls = suggestCalls.splice(0)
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

    // Per-market autocomplete: one request per seed per market, each with that market's hl and gl.
    const enCalls = ownCalls.filter((c) => c.hl === 'en')
    const deCalls = ownCalls.filter((c) => c.hl === 'de')
    check('markets: English seeds go out with hl=en gl=no, German ones with hl=de gl=de, nothing else', ownCalls.length === 4 && enCalls.length === 2 && enCalls.every((c) => c.gl === 'no') && deCalls.length === 2 && deCalls.every((c) => c.gl === 'de'), JSON.stringify(ownCalls))
    check('markets: the hub keyword of a doc is a seed for its locale only (nb keyword is not requested, de keyword is)', deCalls.some((c) => c.q === 'überbuchung vermeiden') && deCalls.some((c) => c.q === 'buchungssystem für touranbieter') && !ownCalls.some((c) => c.q === 'unngå overbooking'), JSON.stringify(ownCalls))
    check('markets: a non-English seed the English market already asks is not asked twice', JSON.stringify(seedsFor({ products: { embark: { seeds: ['bookingsystem for turoperatører'], seedsByLocale: { nb: ['Bookingsystem for turoperatører', 'unngå overbooking'] } } } }, 'embark', 'nb')) === '["unngå overbooking"]')
    const deGaps = kind('gap').filter((f) => f.language === 'German').flatMap((f) => f.queries)
    check('markets: a localized phrase no /de/ page answers is a gap labelled German, with an action naming German', deGaps.includes('überbuchung vermeiden touren app') && deGaps.includes('überbuchung vermeiden') && kind('gap').find((f) => f.queries.includes('überbuchung vermeiden touren app')).action.includes('in German'), JSON.stringify(deGaps))
    check('markets: a localized phrase a /de/ page covers is not a gap (the English pages alone would not cover it)', !deGaps.includes('buchungssystem touranbieter') && !deGaps.includes('buchungssystem für touranbieter'), JSON.stringify(deGaps))
    check('markets: a localized noise word drops the phrase, English findings keep their language', !deGaps.includes('touranbieter jobs') && kind('gap').some((f) => f.language === 'English') && kind('gap').every((f) => f.language))
    const onlyEnPages = { ...data, pages: data.pages.filter((p) => !p.url.includes('/de/')) }
    check('markets: without the /de/ page the same phrase is a gap, so coverage really reads /de/', analyse(onlyEnPages, cfg).some((f) => f.kind === 'gap' && f.language === 'German' && f.queries.includes('buchungssystem touranbieter')))
    check('markets: German whole-word anchors do not fire inside longer words', !relevant('hochzeitstouren app', 'x', 'embark', cfg, 'de') && relevant('touren app', 'x', 'embark', cfg, 'de') && !relevant('touren app', 'x', 'embark', cfg, 'sv'))
    // A language with no stemmer is read conservatively: an English page never covers it, and nothing is stemmed beyond the six-letter cut.
    const enPage = { url: 'https://portlink.app/embark/', status: 200, title: 'Embark: booking system for tour operators', h1: ['Booking system'], h2: [], description: 'Booking system for tour operators', main: 'Booking system for tour operators on the quay.' }
    const svSuggest = (phrase) => ({ product: 'embark', seed: 'x', phrase, hl: 'sv', locale: 'sv' })
    check('markets: no stemmer for Swedish: an English page never covers a Swedish phrase, and the 6-letter cut treats "bokningar" like "bokning"', analyse({ rows: [], previousRows: [], pages: [enPage], suggestions: [svSuggest('bokningssystem turer')] }, cfg).some((f) => f.kind === 'gap' && f.language === 'Swedish')
      && !analyse({ rows: [], previousRows: [], pages: [{ ...enPage, url: 'https://portlink.app/sv/embark/', title: 'Embark: bokningar för turer', description: 'Bokningar för turer' }], suggestions: [svSuggest('bokningssystem turer')] }, cfg).some((f) => f.kind === 'gap'))
    check('markets: tokensLoc folds diacritics, drops locale filler words and cuts words to six letters', JSON.stringify(tokensLoc('Überbuchung für Touranbieter', 'de', cfg).map((k) => k.s)) === '["uberbu","touran"]')

    // Translations not indexable: one finding per doc, from the manifest only.
    const loc = Object.fromEntries(kind('locale').map((f) => [f.doc, f]))
    check('locale: a not-indexable copy is reported with its state and reason, the indexable one beside it is not', loc['embark/guides/a']?.locales.length === 1 && loc['embark/guides/a'].locales[0].locale === 'nb' && loc['embark/guides/a'].locales[0].state === 'ai-draft' && loc['embark/guides/a'].action.includes('retranslate'), JSON.stringify(loc['embark/guides/a']))
    check('locale: English changed after translation is reported as stale even for an indexable copy', loc['embark/guides/b']?.locales.some((l) => l.locale === 'de' && l.state === 'stale') && loc['embark/guides/b'].action.includes('re-sync the hub'), JSON.stringify(loc['embark/guides/b']))
    check('locale: a fully indexable doc is not reported', !loc['embark/guides/c'], Object.keys(loc).join(', '))
    check('locale: indexable but the translated file is missing, and tier B waiting for review, are both reported', loc['embark/guides/d']?.locales[0].reason.includes('missing from the bundle') && loc['embark/help/e']?.action.includes('native review'), JSON.stringify([loc['embark/guides/d'], loc['embark/help/e']]))
    check('locale: a market locale absent from a doc is reported as not translated yet', loc['embark/help/f']?.locales.some((l) => l.locale === 'de' && l.state === 'missing'), JSON.stringify(loc['embark/help/f']))
    check('locale: findings carry no score and come after technical; digest and JSON include them', kind('locale').every((f) => f.score === null) && r.findings.findIndex((f) => f.kind === 'locale') > r.findings.map((f) => f.kind).lastIndexOf('technical') && markdown(r).includes('Translations not indexable (5)') && JSON.parse(JSON.stringify(r)).findings.some((f) => f.kind === 'locale'))
    check('locale: no manifest means no locale findings and no failure', !analyse({ ...data, translations: readTranslations(join(root, 'nowhere')) }, cfg).some((f) => f.kind === 'locale'))
    check('mainText drops header, nav, footer, aside, scripts; falls back to body without <main>', mainText('<body><nav>menu</nav><main><p>alpha</p><aside>side</aside><script>x()</script></main><footer>foot</footer></body>') === 'alpha' && mainText('<body><header>h</header><p>beta</p><footer>f</footer></body>') === 'beta')
    check('stem: shipping meets ship, booking meets book, and a word meets its plural (passengers, services, companies)', stem('shipping') === 'ship' && stem('booking') === 'book' && stem('ships') === 'ship' && stem('passengers') === stem('passenger') && stem('services') === stem('service') && stem('companies') === stem('company') && stem('operators') === stem('operator') && stem('operator') !== stem('operate'))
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

    // Network checks first: the fixture checks below hold the event loop for seconds, which would reset idle sockets of the stand-in server.
    const e = buildRun(await run('empty'), cfg, ledger)
    check('no Search Console rows is an empty run with a note, gaps still found', e.empty && typeof e.note === 'string' && e.findings.some((f) => f.kind === 'gap'), JSON.stringify(e).slice(0, 200))
    let hidden = 'returned'
    try { await run('hidden') } catch (x) { hidden = x instanceof Refused ? x.message : String(x) }
    check('a property the account cannot see is refused, never an empty run', hidden.includes('cannot read'), hidden)

    // ---- Regression guard from reality (docs/SEO-ENGINE.md): every unprefixed and /nb/ live page (73) as crawled on 09.12.2026 with --snapshot, real config.
    const fx = JSON.parse(readFileSync(join(ROOT, 'seo/fixtures/live-pages-2026-12-09.json'), 'utf8'))
    const real = JSON.parse(readFileSync(join(ROOT, 'seo/config.json'), 'utf8'))
    const at = (u) => `https://portlink.app${u}`
    const judge = (product, phrases, pages = fx.pages, c = real) => analyse({ rows: [], previousRows: [], pages, suggestions: [].concat(phrases).map((phrase) => ({ product, seed: phrase, phrase, hl: 'en' })) }, c).filter((f) => f.kind === 'gap' || f.kind === 'wording')
    const outcome = (product, phrase, pages, c) => { const f = judge(product, phrase, pages, c)[0]; return f ? (f.kind === 'wording' ? `wording ${pathOf(f.url)}` : 'gap') : 'covered' }
    const without = (...paths) => fx.pages.filter((p) => !paths.includes(pathOf(p.url)))
    const named = ['/', '/wheelhouse/', '/platform/', '/portlink/coordination/', '/customers/vela-nordic/', '/embark/', '/embark/guides/sell-shore-excursions-to-cruise-passengers/', '/nb/', '/nb/embark/', '/nb/platform/']
    const verticals = fx.pages.filter((p) => pathOf(p.url).startsWith('/embark/for/') && pathOf(p.url) !== '/embark/for/')
    check('fixture: every unprefixed and /nb/ page of the live sitemap (73), as crawled, all 200, no other locale', fx.pages.length === 73 && fx.pages.every((p) => p.status === 200 && p.main.length > 100 && [undefined, 'nb'].includes(pathOf(p.url).match(LOCALE)?.[0].slice(1))) && new Set(fx.pages.map((p) => p.url)).size === 73 && named.every((u) => fx.pages.some((p) => p.url === at(u))) && verticals.length === 20, `${fx.pages.length} pages, ${verticals.length} verticals`)
    for (const [product, phrase] of [['wheelhouse', 'ship management software'], ['wheelhouse', 'vessel management system'], ['wheelhouse', 'maritime crm'], ['platform', 'port call process']]) {
      check(`live deny: "${phrase}" is a gap (no page covers that market or word)`, outcome(product, phrase) === 'gap', outcome(product, phrase))
    }
    // "shipping" is the industry word, not "maritime": /wheelhouse/ says maritime and never ship or shipping, so the phrase stays a gap, like "ship management".
    check('live: "shipping sales pipeline" is a gap, because /wheelhouse/ never says ship or shipping', outcome('wheelhouse', 'shipping sales pipeline') === 'gap', outcome('wheelhouse', 'shipping sales pipeline'))
    // /wheelhouse/ says "Manage maritime tasks, timelines and commercial deals" in its description: project means task there (productSynonyms.wheelhouse).
    check('live: "maritime project management software" is covered by the /wheelhouse/ description', outcome('wheelhouse', 'maritime project management software') === 'covered', outcome('wheelhouse', 'maritime project management software'))
    check('live: the same phrase is a gap when "project" is not scoped to Wheelhouse (a global synonym would hide it)', outcome('platform', 'maritime project management software') === 'gap', outcome('platform', 'maritime project management software'))
    check('live: Norwegian "bookingsystem for turoperatører" is a wording finding on /nb/embark/ (hyphen-elided "tur- og aktivitetsoperatører")', outcome('embark', 'bookingsystem for turoperatører') === 'wording /nb/embark/', outcome('embark', 'bookingsystem for turoperatører'))
    check('live: without /nb/embark/ it moves to /nb/ ("Bookinger og avganger for turoperatører"), never to an English page', outcome('embark', 'bookingsystem for turoperatører', without('/nb/embark/')) === 'wording /nb/', outcome('embark', 'bookingsystem for turoperatører', without('/nb/embark/')))
    check('live: an English phrase is never answered by Norwegian pages, a Norwegian one never by English pages', outcome('embark', 'direct bookings for tour operators', fx.pages.filter((p) => pathOf(p.url).startsWith('/nb/'))) === 'gap' && outcome('embark', 'direct bookings for tour operators') === 'covered' && judge('embark', 'booking system båtturer').every((f) => f.kind === 'gap' && (!f.nearest || f.nearest.url.includes('/nb/'))))
    check('live: "quayside coordination" is worded in the /platform/ text, not its headline fields', outcome('platform', 'quayside coordination') === 'wording /platform/', outcome('platform', 'quayside coordination'))
    const scattered = judge('platform', ['port call coordination', 'port call management software', 'cruise port call management', 'shore excursion management software'])
    check('live deny: port, call and coordination scattered over a page never name "/" (or any page) as the answer', scattered.every((f) => f.kind === 'gap'), JSON.stringify(scattered.map((f) => [f.kind, f.url])))
    check('live: a gap names the closest page and how many words it answers', scattered.every((f) => f.nearest && / answers only \d of its \d words\./.test(f.action)))
    const greenland = (c) => outcome('platform', 'greenland shore excursions', fx.pages, c)
    check('live: a case study never answers or receives wording (relevance.skipPaths); without the guard it would', !judge('platform', 'greenland shore excursions').some((f) => f.url?.includes('/customers/')) && greenland({ ...real, relevance: { ...real.relevance, skipPaths: [] } }) === 'wording /customers/vela-nordic/' && greenland(real) !== 'wording /customers/vela-nordic/', greenland(real))
    const batch = ['port call coordination', 'port call management software', 'port call management system', 'quayside coordination', 'quayside coordination software', 'shore excursion management software', 'greenland shore excursions', 'cruise port call management', 'port call process', 'shorex operations software', 'port agent software', 'cruise line port agent communication']
    const all = judge('platform', batch)
    const keys = all.filter((f) => f.url).map((f) => `${f.url}|${[...f.needs].sort()}`)
    check('live: no wording finding targets a case study, and no two findings share a target page and need set', !all.some((f) => f.url?.includes('/customers/')) && new Set(keys).size === keys.length && all.length > 0, JSON.stringify(all.map((f) => [f.kind, f.url, f.queries])))
    check('live: phrases with the same needs on the same page are ONE finding listing all of them', all.filter((f) => f.kind === 'gap' && f.queries.includes('port call management software')).length === 1 && all.find((f) => f.queries.includes('port call management software')).queries.includes('port call management system') && all.find((f) => f.queries.includes('quayside coordination'))?.queries.includes('quayside coordination software'), JSON.stringify(all.map((f) => f.queries)))
    const en = canon(real, 'embark'), wh = canon(real, 'wheelhouse')
    check('synonyms: only true variants are global; concept-level ones are scoped to their product', en('management') === en('managing') && en('management') !== en('coordination') && en('ship') !== en('maritime') && en('vessel') !== en('maritime') && en('ship') !== en('vessel') && en('manage') !== en('coordinate') && en('reservation') === en('booking') && wh('reservation') !== wh('booking') && wh('project') === wh('task') && en('project') !== en('task') && !Object.keys(real.relevance).includes('synonyms'))
    check('stemNb: -ene, -ane, -er, -en, -et, -a, -e; compounds and elision: "tur- og aktivitetsoperatører" reads "turoperatør"', stemNb('operatørene') === 'operatør' && stemNb('bookinger') === 'booking' && stemNb('turen') === 'tur' && stemNb('kaia') === 'kai' && stemNb('tur') === 'tur' && phraseShare(tokensNb('turoperatører').map((k) => k.s), [tokensNb('Direkte bookinger for tur- og aktivitetsoperatører')], matchNb, 2) === 1 && phraseShare(['battur'], [tokensNb('Båt tur')], matchNb, 2) === 1 && phraseShare(['operatør'], [tokensNb('aktivitetsoperatører')], matchNb, 2) === 1 && phraseShare(['turoperatør'], [tokensNb('Guider for operatører')], matchNb, 2) === 0)
    const tok = (n) => Array.from({ length: n }, (_, i) => ({ s: `w${i}` }))
    const W = (...w) => w.map((s) => ({ s }))
    const pcc = ['port', 'call', 'coordinate']
    const cnE = canon(real, 'wheelhouse'), toksE = (x) => [tokensEn(x, cnE)]
    check('tokens: stop words and punctuation break adjacency ("port agent and ship master", "Port Agent (17.28) & Ship"), a plain space or hyphen does not', tightShare(['ship', 'agent'], toksE('The port agent and ship master review it'), matchEn) < 1 && tightShare(['ship', 'agent'], toksE('Signed by Port Agent (17.28) & Ship Master'), matchEn) < 1 && tightShare(['ship', 'agent'], toksE('Appoint a ship agent now'), matchEn) === 1 && tightShare(['maritime', 'task', 'manage'].map((w) => cnE(w)), toksE('Manage maritime tasks, timelines and commercial deals'), matchEn) === 1 && tightShare(['maritime', 'task', 'manage'].map((w) => cnE(w)), toksE('Maritime boards cards lanes tasks Manage'), matchEn) < 1)
    check('phraseShare: adjacent in any order counts, scattered words in one passage do not, order matters once words sit apart', tightShare(pcc, [W('coordinate', 'port', 'call')], matchEn) === 1 && tightShare(pcc, [[...tok(2), ...W('port', 'call'), ...tok(3), ...W('coordinate')]], matchEn) < 1 && tightShare(pcc, [W('port', 'x', 'call', 'y', 'coordinate')], matchEn) === 1 && tightShare(pcc, [W('port', 'x', 'y', 'z', 'call', 'coordinate')], matchEn) < 1 && tightShare(['ship', 'agent'], [W('agent', 'dmc', 'ship')], matchEn) < 1 && tightShare(['ship', 'agent'], [W('ship', 'agent')], matchEn) === 1 && tightShare(['port', 'call'], [W('port'), W('call')], matchEn) === 0.5)
    check('phraseShare: the wide own-page mode needs the phrase order ("port agent ... coordinate ... call" is not "port call coordination")', phraseShare(pcc, [W('port', 'agent', 'and', 'shore', 'coordinate', 'x', 'call')], matchEn, 8, true) < 1 && phraseShare(pcc, [W('port', 'a', 'b', 'c', 'call', 'd', 'e', 'coordinate')], matchEn, 8, true) === 1)

    // ---- Intent words never break a phrase; vertical pages; closest page; adversarial regression set (docs/SEO-ENGINE.md).
    const soloAnswers = (product, phrase) => verticals.filter((p) => judge(product, phrase, [p]).length === 0).map((p) => pathOf(p.url))
    const pg = (path, title, main = 'Hello.') => ({ url: at(path), status: 200, title, description: null, noindex: false, h1: [], h2: [], main })
    const toksIn = (x) => [tokensEn(x, cnE)]
    check('intent words are transparent: "Booking software for snowmobile tours" holds booking, snowmobile, tour touching; "e-bike" is a modifier; "and" and punctuation still break', tightShare(['snowmobile', 'tour', 'book'], toksIn('Booking software for snowmobile tours.'), matchEn) === 1 && tightShare(['bike', 'tour', 'book'], toksIn('Booking software for e-bike tours.'), matchEn) === 1 && tightShare(['tour', 'book'], toksIn('Booking system, tool and app for tours'), matchEn) < 1 && tightShare(['snowmobile', 'book'], toksIn('Booking and snowmobile tours'), matchEn) < 1 && tightShare(['ship', 'agent'], toksIn('Ship software agent'), matchEn) === 1 && tightShare(['ship', 'agent'], toksIn('Agent software and ship'), matchEn) < 1)
    check('intent words are transparent end to end: a title "Booking software for snowmobile tours" on any page (no vertical rule) covers "snowmobile tour booking software", "Booking, software and snowmobile tours" does not', judge('embark', 'snowmobile tour booking software', [pg('/embark/x/', 'Booking software for snowmobile tours.')]).length === 0 && judge('embark', 'snowmobile tour booking software', [pg('/embark/x/', 'Booking and snowmobile tours.')]).length === 1)
    check('intent words are transparent in Norwegian too: "Bookingsystem for turoperatører" and "Booking system for turoperatører" both read booking, turoperatør', phraseShare(['booking', 'turoperatør'], [tokensNb('Bookingsystem for turoperatører')], matchNb, 0) === 1 && phraseShare(['booking', 'turoperatør'], [tokensNb('Booking system for turoperatører')], matchNb, 0) === 1 && phraseShare(['booking', 'turoperatør'], [tokensNb('Booking og turoperatører')], matchNb, 0) < 1)
    for (const [vertical, slug] of [['snowmobile', 'snowmobile-tours'], ['zipline', 'zipline-adventure-parks'], ['ski touring', 'ski-touring'], ['bike', 'bike-tours'], ['rafting', 'rafting-tours'], ['food', 'food-tours'], ['kayak', 'kayak-tours']]) {
      for (const kind of ['software', 'system']) {
        const phrase = `${vertical} tour booking ${kind}`
        const by = soloAnswers('embark', phrase)
        check(`live: "${phrase}" is covered by /embark/for/${slug}/ and by no other vertical`, by.includes(`/embark/for/${slug}/`) && !by.some((u) => u.startsWith('/embark/for/') && u !== `/embark/for/${slug}/`) && outcome('embark', phrase) === 'covered', `${outcome('embark', phrase)} / ${by}`)
      }
    }
    const noKayak = judge('embark', 'kayak tour booking software', without('/embark/for/kayak-tours/'))
    check('live: "kayak tour booking software" never targets fishing-charters (nor any vertical but kayak-tours): without its page it is a gap, not a wording finding elsewhere', noKayak.every((f) => f.kind === 'gap' || !f.url.includes('/embark/for/')) && !judge('embark', 'kayak tour booking software').length, JSON.stringify(noKayak.map((f) => [f.kind, f.url])))
    check('live: a vertical page answers only its own vertical ("rib safari booking system", "tour guide booking system", "ghost tour booking software" stay gaps)', ['rib safari booking system', 'tour guide booking system', 'ghost tour booking software'].every((q) => outcome('embark', q) === 'gap'), ['rib safari booking system', 'tour guide booking system', 'ghost tour booking software'].map((q) => outcome('embark', q)).join(', '))
    check('live deny: "vessel management system" is not answered by "Manage vessel capacity" on an Embark page (other products\' text counts in the phrase\'s own order only)', outcome('wheelhouse', 'vessel management system') === 'gap' && outcome('wheelhouse', 'ship agent crm software') === 'gap' && outcome('platform', 'ship agent software') === 'gap')
    const fill = ['/embark/a/', '/embark/b/', '/embark/c/', '/embark/d/', '/embark/e/'].map((u) => pg(u, 'Welcome'))
    const nearOf = (pages) => judge('embark', 'zebra quartz walrus ferret otter', pages)[0]?.nearest?.url
    check('closest page ranks head fields first, then rare words, then text: a title holding 3 of 5 words beats a page whose text holds 4', nearOf([...fill, pg('/embark/text/', 'Welcome', 'zebra quartz walrus ferret'), pg('/embark/head/', 'Zebra quartz walrus')]) === at('/embark/head/') && nearOf([...fill, pg('/embark/head/', 'Zebra quartz walrus'), pg('/embark/text/', 'Welcome', 'zebra quartz walrus ferret')]) === at('/embark/head/') && nearOf([...fill, pg('/embark/text/', 'Welcome', 'zebra quartz walrus')]) === at('/embark/text/'))
    const cruise = judge('embark', 'cruise ship tour booking')[0]
    check('live: "cruise ship tour booking" points to the cruise excursion guide, not /embark/help/ (an index that repeats the guide\'s headline)', cruise?.kind === 'gap' && cruise.nearest?.url === at('/embark/guides/sell-shore-excursions-to-cruise-passengers/') && judge('embark', 'ghost tour booking software')[0].nearest === null, JSON.stringify(cruise?.nearest))
    // Adversarial set: realistic buyer phrases, each read against the page text (docs/SEO-ENGINE.md, "Adversarial set").
    const adversarial = [
      ['embark', 'fishing charter booking software', 'covered'], ['embark', 'sailing charter booking system', 'covered'], ['embark', 'kayak booking software', 'covered'], ['embark', 'canoe tour booking software', 'covered'], ['embark', 'wine tour booking software', 'covered'],
      ['embark', 'husky safari booking software', 'covered'], ['embark', 'whale watching booking system', 'covered'], ['embark', 'brewery tour booking software', 'covered'], ['embark', 'bus tour booking software', 'covered'],
      ['embark', 'walking tour booking software', 'covered'], ['embark', 'northern lights tour booking software', 'covered'], ['embark', 'dog sledding tour booking system', 'covered'], ['embark', 'rib boat tour booking software', 'covered'],
      ['embark', 'online booking system for tour operators', 'covered'], ['embark', 'reduce tour no shows software', 'covered'], ['embark', 'gift cards for tour operators software', 'covered'],
      ['embark', 'ghost tour booking software', 'gap'], ['embark', 'waitlist booking system for tours', 'gap'], ['embark', 'tour operator crm', 'gap'], ['embark', 'tour booking app for guides', 'gap'], ['embark', 'kayak rental booking system', 'gap'],
      ['embark', 'bookingsystem for turoperatører', 'wording /nb/embark/'], ['embark', 'bookingsystem for båtturer', 'gap'], ['embark', 'bookingsystem for rib safari', 'gap'],
      ['platform', 'port agent software', 'covered'], ['platform', 'port agent system', 'covered'], ['platform', 'ship agent software', 'gap'], ['platform', 'port call management software', 'gap'], ['platform', 'cruise port call management', 'gap'],
      ['platform', 'shore excursion management software', 'gap'], ['platform', 'port call checklist software', 'wording /platform/'], ['platform', 'rfp software for shore excursions', 'gap'], ['platform', 'dmc proposal software for cruise lines', 'gap'],
      ['wheelhouse', 'maritime task management app', 'covered'], ['wheelhouse', 'maritime project management tool', 'covered'], ['wheelhouse', 'maritime pipeline software', 'covered'], ['wheelhouse', 'maritime crm tool', 'gap'],
      ['wheelhouse', 'maritime sales pipeline software', 'gap'], ['wheelhouse', 'ship agent crm software', 'gap'], ['wheelhouse', 'shipping agency crm', 'gap'], ['wheelhouse', 'vessel project management software', 'gap'],
    ]
    const wrong = adversarial.filter(([product, phrase, want]) => outcome(product, phrase) !== want).map(([, phrase, want]) => `${phrase}: want ${want}`)
    check(`adversarial: ${adversarial.length} realistic buyer phrases across Embark, Platform, Wheelhouse and Norwegian, each judged as read against the live text`, wrong.length === 0, wrong.join('; '))

    // Sixth review: wording targets rank by headline fit; cards and tickers are not evidence.
    const dedicated = (product, phrase, path) => { const f = judge(product, phrase)[0]; return !f || (f.kind === 'wording' && f.url === at(path)) }
    check('live: "qr ticket check-in software" targets (or is covered by) the QR check-in guide, never the DMC-requests guide', dedicated('embark', 'qr ticket check-in software', '/embark/help/on-tour/check-in-guests-with-qr-tickets/') && judge('embark', 'qr ticket check-in software')[0]?.url !== at('/embark/help/cruise/answer-dmc-requests-from-portlink/'), outcome('embark', 'qr ticket check-in software'))
    check('live: "discount code booking system" targets (or is covered by) the discount codes help page, never the OTA guide', dedicated('embark', 'discount code booking system', '/embark/help/selling-online/create-discount-codes/') && !judge('embark', 'discount code booking system')[0]?.url?.includes('/guides/'), outcome('embark', 'discount code booking system'))
    check('live: "bokun fareharbor software" is covered by the FareHarbor and Bokun guide (a list of single-word names reads in any order)', outcome('embark', 'bokun fareharbor software') === 'covered' && outcome('embark', 'bokun fareharbor software', without('/embark/guides/fareharbor-and-bokun-alternatives/')) !== 'covered', outcome('embark', 'bokun fareharbor software'))
    check('live: "port call planning software" is never a wording finding on / (the home ticker and its summary list are not evidence)', !judge('platform', 'port call planning software').some((f) => f.kind === 'wording' && pathOf(f.url) === '/') && !judge('embark', 'port call planning software').some((f) => f.kind === 'wording' && pathOf(f.url) === '/'), outcome('platform', 'port call planning software'))
    check('live: "website widget booking system" names the widget guide ("booking widget to your website": possessives join like articles)', dedicated('embark', 'website widget booking system', '/embark/help/selling-online/add-the-booking-widget-to-your-website/'), outcome('embark', 'website widget booking system'))
    // Title-derived sweep: phrases built from the titles of every Embark help, guide, capacity and product page (last three words + "software", last two + "system", last two reversed + "tool"): a wording finding, if any, names a page whose own title or description holds the phrase's words.
    const sweepPages = fx.pages.filter((p) => /^\/(embark\/(help|guides|capacity)|platform|wheelhouse|portlink)\//.test(pathOf(p.url)) && p.title)
    const stopW = new Set('a an the for of to in on with by at from your you and or how what when why is are it its into as'.split(' '))
    const sweep = sweepPages.flatMap((p) => { const w = p.title.split(/\s[·|]\s/)[0].toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((x) => x && !stopW.has(x)); const pr = productOf(p.url, real.products); return w.length < 2 ? [] : [[pr, `${w.slice(-3).join(' ')} software`, p.url], [pr, `${w.slice(-2).join(' ')} system`, p.url], [pr, `${w.slice(-2).reverse().join(' ')} tool`, p.url]] })
    const swept = sweep.map(([pr, ph, from]) => ({ ph, from, f: judge(pr, ph)[0] })).filter((x) => x.f?.kind === 'wording')
    const stray = swept.filter((x) => x.f.url !== x.from && !fx.pages.find((p) => p.url === x.f.url && [p.title, p.description, ...p.h1, ...p.h2].some((h) => x.f.needs.filter((n) => h.toLowerCase().includes(n.slice(0, 4))).length >= 2)))
    check(`title sweep: ${sweep.length} phrases from page titles, every wording finding (${swept.length}) names the page they came from or a page whose headline fields hold two of their words`, sweep.length >= 80 && stray.length === 0, stray.map((x) => `${x.ph} -> ${pathOf(x.f.url)}`).join('; '))
    // Cards and tickers, synthetic: a card for another page (its title then its description) and a marquee line are not text of the page they sit on.
    const card = { ...pg('/embark/guide/', 'Zebra quartz tracking for walrus', 'Zebra quartz tracking.'), description: 'Ferret help and otter patrol on the coast.' }
    const host = (main) => judge('embark', 'walrus ferret', [card, pg('/embark/host/', 'Welcome', main)])[0]
    const isHost = (f) => f?.kind === 'wording' && f.url === at('/embark/host/')
    check('cards: a passage that holds another page\'s title and description, or starts with its title, is not evidence; the same words in the page\'s own sentence are', !isHost(host('Zebra quartz tracking for walrus Ferret help and otter patrol on the coast.')) && !isHost(host('Related: Zebra quartz tracking for walrus ferret rings')) && !isHost(host('Our walrus ferret help and otter patrol on the coast.')) && isHost(host('We study walrus ferret rings.')), JSON.stringify(host('Zebra quartz tracking for walrus Ferret help and otter patrol on the coast.')))
    check('tickers: a run of capitalised labels is not evidence, a sentence with proper nouns is', !isHost(host('Walrus Ferret Otter Coast Patrol Boards Pipeline')) && isHost(host('Embark and Portlink help the walrus ferret otter coast patrol')), JSON.stringify(host('Walrus Ferret Otter Coast Patrol Boards Pipeline')))
    const rank = (pages) => judge('embark', 'zebra quartz walrus', pages)[0]
    check('wording target: headline fit first, before own product, body share and home last', rank([pg('/embark/text/', 'Welcome', 'zebra quartz walrus herds'), pg('/embark/head/', 'Zebra quartz herds', 'Zebra quartz walrus.'), pg('/embark/x/', 'Welcome', 'zebra quartz walrus herds again')])?.url === at('/embark/head/'), JSON.stringify(rank([pg('/embark/text/', 'Welcome', 'zebra quartz walrus herds'), pg('/embark/head/', 'Zebra quartz herds', 'Zebra quartz walrus.')])))
    check('lists: single-word names join in any order ("FareHarbor, Bokun and Rezdy"), multi-word items never ("port agent and ship master")', tightShare(['bokun', 'fareharbor'], toksIn('How FareHarbor, Bokun, Rezdy charge'), matchEn) === 1 && tightShare(['ship', 'agent'], toksIn('the port agent and ship master'), matchEn) < 1 && tightShare(['ship', 'agent'], toksIn('Port agent, ship master'), matchEn) < 1)

    const allowed = new Set(['POST /token', 'GET /gsc/sites', `GET /gsc/sites/${SITE}/sitemaps`, `POST /gsc/sites/${SITE}/searchAnalytics/query`, 'POST /ga4/properties/556318334:runReport', 'GET /suggest'])
    const strays = [...new Set(seen)].filter((s) => !allowed.has(s) && !s.startsWith('GET /site/'))
    check(`read-only: ${seen.length} requests, only token, Search Console reads, GA4 runReport, autocomplete and page GETs`, strays.length === 0, strays.join(', '))
    check('read-only scopes only', SCOPES.split(' ').every((s) => s.endsWith('.readonly')))
  } finally {
    server.close()
    rmSync(root, { recursive: true, force: true })
  }
  for (const c of checks) console.log(`${c.ok ? 'ok  ' : 'FAIL'}  ${c.name}${c.ok ? '' : `\n      got: ${c.got}`}`)
  const failed = checks.filter((c) => !c.ok).length
  console.log(`seo-engine selftest: ${checks.length - failed} of ${checks.length} passed (local stand-in, nothing from Google)`)
  return failed ? 1 : 0
}

if (import.meta.url === new URL(process.argv[1], 'file:').href) process.exitCode = await main()
