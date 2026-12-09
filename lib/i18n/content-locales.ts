/**
 * Which translated copy of an Embark article may be served and indexed, per doc and per locale.
 *
 * The Language Hub (Portlink-app/portlink-l10n, docs/QUALITY.md) decides: every locale copy passes
 * deterministic checks and an independent Pass 2 judge, tier B locales also a native reviewer. The
 * synced bundle carries the answer in vendor/portlink-l10n/content/manifest.json and the translated
 * MDX only for copies that passed (vendor/portlink-l10n/content/<locale>/<doc>.mdx).
 *
 * A copy is served only when the English it was translated from is the English in content/ today
 * (SHA-256 of the file equals the manifest's enSourceHash). An English edit therefore drops every
 * locale back to English with noindex until the hub re-translates and re-verifies the changed
 * segments. Server-only (reads files); never import from a client component.
 *
 * Chose: the hub's verdict, read per doc and locale. Over: one site-wide set of indexed locales
 * (INDEXED_CONTENT_LOCALES, retired 09.12.2026). Because: quality is per copy; a locale with one
 * good guide and one failed guide must index the first and not the second.
 * Revisit-if: articles move to a CMS that carries its own per-locale review state.
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { CANONICAL_LOCALES, DEFAULT_LOCALE } from './locales'

export type ArticleLocaleEntry = {
  state: string
  indexable: boolean
  reason: string
  keyword: string | null
  judgeScore: number | null
}

type Manifest = {
  schemaVersion: number
  product: string
  docs: Record<string, { enSourceHash: string; locales: Record<string, ArticleLocaleEntry> }>
}

const VENDOR_CONTENT = path.join(process.cwd(), 'vendor', 'portlink-l10n', 'content')
const SOURCE_CONTENT = path.join(process.cwd(), 'content')

let manifestCache: Manifest | null | undefined
const hashCache = new Map<string, string | null>()

function manifest(): Manifest | null {
  if (manifestCache !== undefined) return manifestCache
  const file = path.join(VENDOR_CONTENT, 'manifest.json')
  manifestCache = fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, 'utf8')) as Manifest) : null
  return manifestCache
}

/** `/embark/guides/x/` -> `embark/guides/x` (the doc key in the hub and the file under content/). */
export function docKeyFromHref(href: string): string {
  return href.split('#')[0].replace(/^\/+|\/+$/g, '')
}

function englishHash(key: string): string | null {
  if (hashCache.has(key)) return hashCache.get(key) ?? null
  const file = path.join(SOURCE_CONTENT, `${key}.mdx`)
  const hash = fs.existsSync(file) ? crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex') : null
  hashCache.set(key, hash)
  return hash
}

export type ArticleLocaleStatus = { indexable: boolean; state: string; reason: string; keyword: string | null }

/** The hub's verdict for one article copy, checked against today's English source. */
export function articleLocaleStatus(href: string, locale: string): ArticleLocaleStatus {
  if (locale === DEFAULT_LOCALE) return { indexable: true, state: 'source', reason: 'English source', keyword: null }
  const key = docKeyFromHref(href)
  const doc = manifest()?.docs[key]
  const entry = doc?.locales[locale]
  if (!doc || !entry) return { indexable: false, state: 'missing', reason: 'not translated yet', keyword: null }
  if (doc.enSourceHash !== englishHash(key)) {
    return { indexable: false, state: 'stale', reason: 'English changed after translation; re-sync the hub', keyword: entry.keyword }
  }
  if (!entry.indexable) return { indexable: false, state: entry.state, reason: entry.reason, keyword: entry.keyword }
  if (!fs.existsSync(path.join(VENDOR_CONTENT, locale, `${key}.mdx`))) {
    return { indexable: false, state: entry.state, reason: 'translated file missing from the bundle', keyword: entry.keyword }
  }
  return { indexable: true, state: entry.state, reason: entry.reason, keyword: entry.keyword }
}

/** Non-English locales with an indexable copy of this article, in canonical locale order. */
export function indexableArticleLocales(href: string): string[] {
  return CANONICAL_LOCALES.filter((l) => l !== DEFAULT_LOCALE && articleLocaleStatus(href, l).indexable)
}

/** The translated MDX source for an indexable copy, else null (the page then renders English, noindex). */
export function translatedArticleSource(href: string, locale: string): string | null {
  if (locale === DEFAULT_LOCALE || !articleLocaleStatus(href, locale).indexable) return null
  return fs.readFileSync(path.join(VENDOR_CONTENT, locale, `${docKeyFromHref(href)}.mdx`), 'utf8')
}
