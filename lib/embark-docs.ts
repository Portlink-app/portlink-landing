/**
 * Embark's open help center (/embark/help/) and guides (/embark/guides/), read from MDX files.
 *
 * Plan and topic list: docs/EMBARK-HELP-PLAN.md. One MDX file per page:
 *   content/embark/help/<category>/<slug>.mdx   ->  /embark/help/<category>/<slug>/
 *   content/embark/guides/<slug>.mdx            ->  /embark/guides/<slug>/
 *
 * ⛔ APPROVAL GATES INDEXING. Every page carries `status: draft` until Kris has approved it. A draft
 * renders with `noindex, nofollow`, shows a draft banner and is left out of the sitemap; flipping
 * the one line to `status: approved` is the publish. Chose: noindex drafts on the live site. Over:
 * a draft pull request. Because: Kris reviews the rendered page on the real domain, and auto-merge
 * stays on (Kris 30.11.2026). Revisit-if: unreviewed pages start being linked from public pages.
 *
 * ⛔ A BROKEN LINK FAILS THE BUILD. `related` entries and every markdown link into /embark/help/ or
 * /embark/guides/ must resolve to a page that exists, or `loadAll` throws during `next build`.
 * Pages describe what Embark does on its main branch; menu paths and button labels are copied
 * from the app, never paraphrased.
 */
import fs from 'node:fs'
import path from 'node:path'
import { translatedArticleSource } from '@/lib/i18n/content-locales'

export type DocKind = 'help' | 'guides'
export type DocStatus = 'draft' | 'approved'

export type DocMeta = {
  kind: DocKind
  /** Help pages only: the folder under content/embark/help/. */
  category?: string
  slug: string
  /** Site path with trailing slash, e.g. /embark/help/payments/accept-card-payments-with-stripe/ */
  href: string
  title: string
  description: string
  /** The search query this page is written to answer. Not rendered; kept for planning. */
  keyword: string
  status: DocStatus
  /** ISO date, YYYY-MM-DD: the last content change, not the last build. */
  updated: string
  /** Site paths of related pages, as written in the frontmatter. */
  related: string[]
}

export type Doc = DocMeta & {
  body: string
  /** BCP-47 tag of the body: 'en', or the locale of a hub-verified translation. */
  lang: string
}

/** Help categories in the order the help center lists them. */
export const HELP_CATEGORIES: { id: string; label: string; blurb: string }[] = [
  { id: 'getting-started', label: 'Getting started', blurb: 'Your workspace and your first tour.' },
  { id: 'selling-online', label: 'Selling online', blurb: 'Booking widget, gift cards and discount codes.' },
  { id: 'payments', label: 'Payments', blurb: 'Card payments with Stripe, and Vipps MobilePay.' },
  { id: 'bookings', label: 'Bookings', blurb: 'Cancellations, refunds and changes.' },
  { id: 'departures', label: 'Departures', blurb: 'Seasons, schedules, guides and equipment.' },
  { id: 'on-tour', label: 'On tour', blurb: 'Check-in on the day.' },
  { id: 'invoicing', label: 'Invoicing', blurb: 'Group invoices and accounting export.' },
  { id: 'cruise', label: 'Cruise and DMCs', blurb: 'Shore excursion requests from Portlink.' },
]

const ROOT = path.join(process.cwd(), 'content', 'embark')

/** A small frontmatter reader: `key: value` lines and `key: [a, b]` lists. Nothing nested. */
function parseFrontmatter(source: string, file: string): { data: Record<string, string | string[]>; body: string } {
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(source)
  if (!match) throw new Error(`${file}: missing frontmatter`)
  const data: Record<string, string | string[]> = {}
  for (const line of match[1].split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue
    const m = /^([a-zA-Z]+):\s*(.*)$/.exec(line)
    if (!m) throw new Error(`${file}: cannot read frontmatter line "${line}"`)
    const value = m[2].trim()
    data[m[1]] = value.startsWith('[')
      ? value.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean)
      : value.replace(/^["']|["']$/g, '')
  }
  return { data, body: source.slice(match[0].length) }
}

function str(data: Record<string, string | string[]>, key: string, file: string): string {
  const v = data[key]
  if (typeof v !== 'string' || !v) throw new Error(`${file}: frontmatter "${key}" is required`)
  return v
}

function readDoc(file: string, kind: DocKind, category?: string): Doc {
  const rel = path.relative(process.cwd(), file)
  return docFromSource(fs.readFileSync(file, 'utf8'), rel, kind, path.basename(file, '.mdx'), category)
}

function docFromSource(source: string, rel: string, kind: DocKind, slug: string, category?: string, lang = 'en'): Doc {
  const { data, body } = parseFrontmatter(source, rel)
  const status = str(data, 'status', rel)
  if (status !== 'draft' && status !== 'approved') throw new Error(`${rel}: status must be draft or approved`)
  const updated = str(data, 'updated', rel)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(updated)) throw new Error(`${rel}: updated must be YYYY-MM-DD`)
  const related = data.related ?? []
  return {
    kind,
    category,
    slug,
    href: kind === 'help' ? `/embark/help/${category}/${slug}/` : `/embark/guides/${slug}/`,
    title: str(data, 'title', rel),
    description: str(data, 'description', rel),
    keyword: typeof data.localKeyword === 'string' && data.localKeyword ? data.localKeyword : str(data, 'keyword', rel),
    status,
    updated,
    related: Array.isArray(related) ? related : [related],
    body,
    lang,
  }
}

const normalise = (href: string) => (href.split('#')[0].endsWith('/') ? href.split('#')[0] : `${href.split('#')[0]}/`)

let cache: Doc[] | null = null

/** Every help page and guide, validated. Throws on a broken internal link or unknown category. */
export function loadAll(): Doc[] {
  if (cache) return cache
  const docs: Doc[] = []
  const helpDir = path.join(ROOT, 'help')
  if (fs.existsSync(helpDir)) {
    for (const category of fs.readdirSync(helpDir)) {
      const dir = path.join(helpDir, category)
      if (!fs.statSync(dir).isDirectory()) continue
      if (!HELP_CATEGORIES.some((c) => c.id === category)) throw new Error(`content/embark/help/${category}: unknown category`)
      for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.mdx'))) docs.push(readDoc(path.join(dir, f), 'help', category))
    }
  }
  const guidesDir = path.join(ROOT, 'guides')
  if (fs.existsSync(guidesDir)) {
    for (const f of fs.readdirSync(guidesDir).filter((f) => f.endsWith('.mdx'))) docs.push(readDoc(path.join(guidesDir, f), 'guides'))
  }

  const known = new Set(docs.map((d) => d.href))
  for (const d of docs) {
    for (const r of d.related) {
      if (!known.has(normalise(r))) throw new Error(`${d.href}: related page ${r} does not exist`)
    }
    for (const m of d.body.matchAll(/\]\((\/embark\/(?:help|guides)\/[^)\s]+)\)/g)) {
      if (!known.has(normalise(m[1]))) throw new Error(`${d.href}: link ${m[1]} does not exist`)
    }
  }
  cache = docs.sort((a, b) => a.title.localeCompare(b.title))
  return cache
}

export const helpDocs = () => loadAll().filter((d) => d.kind === 'help')
export const guideDocs = () => loadAll().filter((d) => d.kind === 'guides')
export const findDoc = (href: string) => loadAll().find((d) => d.href === normalise(href))

/**
 * The article in `locale`: the hub-verified translation when the Language Hub marks that copy
 * indexable (lib/i18n/content-locales.ts), else null and the caller renders English with noindex.
 * Links into /embark/help/ and /embark/guides/ stay in the reader's locale.
 */
export function findLocalizedDoc(href: string, locale: string): Doc | null {
  const english = findDoc(href)
  if (!english) return null
  const source = translatedArticleSource(english.href, locale)
  if (!source) return null
  const rel = `vendor/portlink-l10n/content/${locale}${english.href.replace(/\/$/, '')}.mdx`
  const doc = docFromSource(source, rel, english.kind, english.slug, english.category, locale)
  return {
    ...doc,
    // Approval and dates belong to the English page; a translation never publishes a draft.
    status: english.status,
    updated: english.updated,
    related: english.related,
    body: doc.body.replace(/\]\((\/embark\/(?:help|guides)\/[^)\s]*)\)/g, `](/${locale}$1)`),
  }
}

/** Robots for one page: indexable only once Kris has approved it. */
export const docRobots = (status: DocStatus) =>
  status === 'approved' ? { index: true, follow: true } : { index: false, follow: false }

/** An index page is indexable once at least one of its pages is approved. */
export const indexRobots = (docs: Doc[]) => docRobots(docs.some((d) => d.status === 'approved') ? 'approved' : 'draft')

export function formatDate(iso: string, locale = 'en'): string {
  const tag = locale === 'en' ? 'en-GB' : locale.replace(/-X[AB]$/, '')
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString(tag, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

/** A doc as shown to a reader in `locale`: the verified translation when there is one, else English. */
export function docForLocale(doc: Doc, locale: string): Doc {
  return locale === 'en' ? doc : findLocalizedDoc(doc.href, locale) ?? doc
}

export interface DocHeading {
  id: string
  text: string
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export function createHeadingSlugger(): (text: string) => string {
  const seen = new Map<string, number>()
  return (text: string): string => {
    const base = slugifyHeading(text) || 'section'
    const n = (seen.get(base) ?? 0) + 1
    seen.set(base, n)
    return n === 1 ? base : `${base}-${n}`
  }
}

export function extractHeadings(body: string): DocHeading[] {
  const nextId = createHeadingSlugger()
  const out: DocHeading[] = []
  let inFence = false
  for (const raw of body.split('\n')) {
    const line = raw.trimEnd()
    if (/^```/.test(line.trimStart())) {
      inFence = !inFence
      continue
    }
    if (inFence) continue
    const m = /^##\s+(.+?)\s*#*$/.exec(line)
    if (!m) continue
    const text = m[1].trim()
    out.push({ id: nextId(text), text })
  }
  return out
}

export function firstShotSrc(body: string): string | null {
  const m = /<Shot\b[^>]*\bsrc="([^"]+)"/.exec(body)
  return m?.[1] ?? null
}

/** Estimated reading time in minutes (at 210 words per minute), excluding JSX tags and URLs. */
export function readingMinutes(body: string): number {
  const plain = body
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#*_`>-]/g, ' ')
  const words = plain.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 210))
}
