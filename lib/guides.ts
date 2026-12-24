/**
 * Shared multi-product MDX guide and help registry for portlink.app.
 *
 * One engine serves all three products and the shared discovery surfaces:
 *   content/platform/guides/<slug>.mdx          -> /platform/guides/<slug>/
 *   content/wheelhouse/guides/<slug>.mdx        -> /wheelhouse/guides/<slug>/
 *   content/embark/guides/<slug>.mdx            -> /embark/guides/<slug>/
 *   content/embark/help/<category>/<slug>.mdx   -> /embark/help/<category>/<slug>/
 *   /resources/                                 -> cross-product index (approved guides)
 *   /resources/topics/<topic>/                  -> topic hubs (port-operations, maritime-sales, tour-operations)
 *   /resources/authors/portlink-editorial-team/ -> editorial author profile
 *   /resources/feed.xml                         -> English RSS 2.0 feed
 *   /<locale>/resources/feed.xml                -> per-locale RSS 2.0 feed (Hub-verified copies only)
 *
 * Contract: docs/SEO-CONTENT-PLAN.md ("Publishing and distribution standard (decided 09.12.2026)").
 *
 * Approval gates indexing: every page carries `status: draft` until approved. A draft renders with
 * `noindex, nofollow`, shows a draft banner and stays out of sitemap.xml and RSS feeds.
 * Empty product and topic indexes stay `noindex` and out of sitemap.xml.
 *
 * Broken internal links fail the build: `related` entries and every markdown link into
 * /<product>/guides/ or /embark/help/ must resolve to a page that exists.
 */
import fs from 'node:fs'
import { WALKTHROUGH_CTA } from '@/lib/cta'
import path from 'node:path'
import { articleLocaleStatus, indexableArticleLocales, translatedArticleSource } from '@/lib/i18n/content-locales'
import { DEFAULT_LOCALE, getLocaleMeta, isCanonicalLocale, type AppLocale } from '@/lib/i18n/locales'
import { ogDefaults } from '@/lib/metadata'
import { siteUrl } from '@/lib/site'

export type GuideProduct = 'platform' | 'wheelhouse' | 'embark'
export const GUIDE_PRODUCTS: readonly GuideProduct[] = ['platform', 'wheelhouse', 'embark'] as const

export type TopicId = 'port-operations' | 'maritime-sales' | 'tour-operations'
export const RESOURCE_TOPIC_IDS: readonly TopicId[] = ['port-operations', 'maritime-sales', 'tour-operations'] as const

export type AuthorSlug = 'portlink-editorial-team'
export type DocKind = 'help' | 'guides'
export type DocStatus = 'draft' | 'approved'

export interface ProductGuideMeta {
  id: GuideProduct
  label: string
  shortName: string
  softwareName: string
  productHref: string
  guidesHref: string
  contactHref: string
  defaultTopic: TopicId
  indexTitle: string
  indexMetaTitle: string
  indexDescription: string
  indexLead: string
  emptyStateTitle: string
  emptyStateBody: string
  ctaTitle: string
  ctaBody: string
  ctaBookLabel: string
  ctaExploreLabel: string
}

export const PRODUCT_GUIDE_META: Record<GuideProduct, ProductGuideMeta> = {
  platform: {
    id: 'platform',
    label: 'Portlink Platform',
    shortName: 'Portlink Platform',
    softwareName: 'Portlink Platform',
    productHref: '/platform/',
    guidesHref: '/platform/guides/',
    contactHref: '/contact/?product=platform',
    defaultTopic: 'port-operations',
    indexTitle: 'Port call coordination guides',
    indexMetaTitle: 'Port call coordination guides · Portlink Platform',
    indexDescription:
      'Practical guides on cruise port call coordination, ship agency workflows, berth readiness and shore excursion operations.',
    indexLead:
      'Practical guides for cruise lines, port agents, terminal teams and DMCs coordinating port calls from one shared record.',
    emptyStateTitle: 'Portlink Platform guides are in preparation',
    emptyStateBody:
      'Our editorial team is drafting practical guides on port call coordination, ship agency workflows and cruise shore excursion management. Explore Portlink Platform or browse published guides in Resources.',
    ctaTitle: 'See Portlink Platform on your next port call.',
    ctaBody:
      'Walk through shared port-call records, role-based access and readiness checklists with the Portlink team.',
    ctaBookLabel: WALKTHROUGH_CTA,
    ctaExploreLabel: 'Explore Portlink Platform',
  },
  wheelhouse: {
    id: 'wheelhouse',
    label: 'Wheelhouse',
    shortName: 'Wheelhouse',
    softwareName: 'Wheelhouse by Portlink',
    productHref: '/wheelhouse/',
    guidesHref: '/wheelhouse/guides/',
    contactHref: '/contact/?product=wheelhouse',
    defaultTopic: 'maritime-sales',
    indexTitle: 'Maritime CRM and operations guides',
    indexMetaTitle: 'Maritime CRM and operations guides · Wheelhouse',
    indexDescription:
      'Practical guides on maritime CRM, ship agency commercial pipelines, operational boards and project timelines.',
    indexLead:
      'Practical guides for maritime agencies, commercial teams and port service operators managing pipelines, tasks and timelines.',
    emptyStateTitle: 'Wheelhouse guides are in preparation',
    emptyStateBody:
      'Our editorial team is drafting practical guides on maritime CRM, ship agency pipelines and operational project workflows. Explore Wheelhouse or browse published guides in Resources.',
    ctaTitle: 'See Wheelhouse on your agency workflow.',
    ctaBody:
      'Walk through maritime deal pipelines, linked port calls and operational boards with the Portlink team.',
    ctaBookLabel: WALKTHROUGH_CTA,
    ctaExploreLabel: 'Explore Wheelhouse',
  },
  embark: {
    id: 'embark',
    label: 'Embark',
    shortName: 'Embark',
    softwareName: 'Embark by Portlink',
    productHref: '/embark/',
    guidesHref: '/embark/guides/',
    contactHref: '/contact/?product=embark',
    defaultTopic: 'tour-operations',
    indexTitle: 'Running a small tour or boat business',
    indexMetaTitle: 'Guides for tour and boat operators · Embark',
    indexDescription:
      'Practical guides for small tour and boat operators: cruise passengers, no-shows, overbooking, gift cards and direct bookings.',
    indexLead:
      'Practical guides on selling to cruise passengers, cutting no-shows, keeping boats within seat limits and taking direct bookings.',
    emptyStateTitle: 'Embark guides are in preparation',
    emptyStateBody:
      'Explore Embark or visit the Embark help center for step-by-step product documentation.',
    ctaTitle: 'See Embark on your own departures.',
    ctaBody:
      'Walk through your tours, booking widget and payout setup with Portlink\'s team.',
    ctaBookLabel: WALKTHROUGH_CTA,
    ctaExploreLabel: 'Explore Embark',
  },
}

export interface ResourceTopic {
  id: TopicId
  label: string
  href: string
  metaTitle: string
  description: string
  intro: string
  product: GuideProduct
}

export const RESOURCE_TOPICS: Record<TopicId, ResourceTopic> = {
  'port-operations': {
    id: 'port-operations',
    label: 'Port operations',
    href: '/resources/topics/port-operations/',
    metaTitle: 'Port operations guides · Portlink Resources',
    description:
      'Guides on cruise port call coordination, ship agency workflows, berth readiness and shore excursion planning across the port ecosystem.',
    intro:
      'Port calls depend on timely handoffs between cruise lines, port agents, terminals, pilots and shore excursion operators. These guides document how port teams coordinate arrivals, readiness checks and departure sign-offs without scattered spreadsheets.',
    product: 'platform',
  },
  'maritime-sales': {
    id: 'maritime-sales',
    label: 'Maritime sales',
    href: '/resources/topics/maritime-sales/',
    metaTitle: 'Maritime sales guides · Portlink Resources',
    description:
      'Guides on maritime CRM, ship agency sales pipelines, account management and commercial follow-up tied to port calls.',
    intro:
      'Commercial teams in ship agencies and port services manage long-cycle accounts alongside daily vessel calls. These guides cover how maritime organizations structure pipelines, account records and operational handovers.',
    product: 'wheelhouse',
  },
  'tour-operations': {
    id: 'tour-operations',
    label: 'Tour operations',
    href: '/resources/topics/tour-operations/',
    metaTitle: 'Tour operations guides · Portlink Resources',
    description:
      'Practical guides for tour, RIB and boat operators on direct bookings, hull seat limits, weather policies, no-shows and cruise shore excursions.',
    intro:
      'Running daily departures on the water requires fixed seat capacity per vessel, certified crew rosters, clear weather call-off policies and reliable check-in on the quay. These guides are written from operational reality for tour and boat operators.',
    product: 'embark',
  },
}

export interface EditorialAuthor {
  slug: AuthorSlug
  name: string
  href: string
  role: string
  description: string
  intro: string
  editorialResponsibility: string
  factChecking: string
  translationReview: string
}

export const EDITORIAL_AUTHORS: Record<AuthorSlug, EditorialAuthor> = {
  'portlink-editorial-team': {
    slug: 'portlink-editorial-team',
    name: 'Portlink editorial team',
    href: '/resources/authors/portlink-editorial-team/',
    role: 'Product and operational publishing team at Portlink AS',
    description:
      'How the Portlink editorial team writes, fact-checks and reviews operational guides across Portlink Platform, Wheelhouse and Embark.',
    intro:
      'The Portlink editorial team publishes practical guides and product documentation for cruise lines, port agents, maritime agencies and tour operators.',
    editorialResponsibility:
      'Every guide is authored and maintained by Portlink AS in Oslo, Norway. Articles focus on real maritime and tour workflows rather than generic industry summaries, and each page carries an explicit publication date and update date when material changes are made.',
    factChecking:
      'Product claims, menu labels and operational steps are verified directly against live Portlink Platform, Wheelhouse and Embark capabilities before approval. Draft guides remain hidden from search engines until reviewed and approved for publication.',
    translationReview:
      'Localized guides are produced through the Portlink Language Hub pipeline with automated checks and independent quality review. A translated copy is indexed and linked via hreflang only after it passes the Hub gate for the current English source revision.',
  },
}

export const DEFAULT_AUTHOR: AuthorSlug = 'portlink-editorial-team'

export type DocMeta = {
  kind: DocKind
  product: GuideProduct
  topic: TopicId
  author: AuthorSlug
  /** Help pages only: the folder under content/embark/help/. */
  category?: string
  slug: string
  /** Site path with trailing slash, e.g. /embark/guides/rib-and-boat-tour-booking-system/ */
  href: string
  title: string
  description: string
  /** The search query this page is written to answer. Not rendered; kept for planning. */
  keyword: string
  status: DocStatus
  /** ISO date, YYYY-MM-DD: initial publication date (defaults to updated when omitted). */
  published: string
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

const CONTENT_ROOT = path.join(process.cwd(), 'content')
const INTERNAL_DOC_LINK_RE = /\]\((\/(?:platform|wheelhouse|embark)\/(?:help|guides)\/[^)\s]+)\)/g
const LOCALIZE_DOC_LINK_RE = /\]\((\/(?:platform|wheelhouse|embark)\/(?:help|guides)\/[^)\s]*)\)/g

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

function isTopicId(value: string): value is TopicId {
  return (RESOURCE_TOPIC_IDS as readonly string[]).includes(value)
}

function isAuthorSlug(value: string): value is AuthorSlug {
  return value in EDITORIAL_AUTHORS
}

function docFromSource(
  source: string,
  rel: string,
  product: GuideProduct,
  kind: DocKind,
  slug: string,
  category?: string,
  lang = 'en',
): Doc {
  const { data, body } = parseFrontmatter(source, rel)
  const status = str(data, 'status', rel)
  if (status !== 'draft' && status !== 'approved') throw new Error(`${rel}: status must be draft or approved`)
  const updated = str(data, 'updated', rel)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(updated)) throw new Error(`${rel}: updated must be YYYY-MM-DD`)
  const rawPublished = typeof data.published === 'string' && data.published ? data.published : updated
  if (!/^\d{4}-\d{2}-\d{2}$/.test(rawPublished)) throw new Error(`${rel}: published must be YYYY-MM-DD`)

  const rawTopic = typeof data.topic === 'string' && data.topic ? data.topic : PRODUCT_GUIDE_META[product].defaultTopic
  if (!isTopicId(rawTopic)) throw new Error(`${rel}: unknown topic "${rawTopic}"`)

  const rawAuthor = typeof data.author === 'string' && data.author ? data.author : DEFAULT_AUTHOR
  if (!isAuthorSlug(rawAuthor)) throw new Error(`${rel}: unknown author "${rawAuthor}"`)

  const related = data.related ?? []
  const href =
    kind === 'help'
      ? `/${product}/help/${category}/${slug}/`
      : `/${product}/guides/${slug}/`

  return {
    kind,
    product,
    topic: rawTopic,
    author: rawAuthor,
    category,
    slug,
    href,
    title: str(data, 'title', rel),
    description: str(data, 'description', rel),
    keyword: typeof data.localKeyword === 'string' && data.localKeyword ? data.localKeyword : str(data, 'keyword', rel),
    status,
    published: rawPublished,
    updated,
    related: Array.isArray(related) ? related : [related],
    body,
    lang,
  }
}

function readDoc(file: string, product: GuideProduct, kind: DocKind, category?: string): Doc {
  const rel = path.relative(process.cwd(), file)
  return docFromSource(fs.readFileSync(file, 'utf8'), rel, product, kind, path.basename(file, '.mdx'), category)
}

const normalise = (href: string) => (href.split('#')[0].endsWith('/') ? href.split('#')[0] : `${href.split('#')[0]}/`)

let cache: Doc[] | null = null

/** Every help page and product guide, validated. Throws on a broken internal link or unknown category/topic/author. */
export function loadAll(): Doc[] {
  if (cache) return cache
  const docs: Doc[] = []

  // Embark help center
  const helpDir = path.join(CONTENT_ROOT, 'embark', 'help')
  if (fs.existsSync(helpDir)) {
    for (const category of fs.readdirSync(helpDir)) {
      const dir = path.join(helpDir, category)
      if (!fs.statSync(dir).isDirectory()) continue
      if (!HELP_CATEGORIES.some((c) => c.id === category)) throw new Error(`content/embark/help/${category}: unknown category`)
      for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.mdx'))) {
        docs.push(readDoc(path.join(dir, f), 'embark', 'help', category))
      }
    }
  }

  // Guides across all products: content/<product>/guides/<slug>.mdx
  for (const product of GUIDE_PRODUCTS) {
    const guidesDir = path.join(CONTENT_ROOT, product, 'guides')
    if (!fs.existsSync(guidesDir)) continue
    for (const f of fs.readdirSync(guidesDir).filter((f) => f.endsWith('.mdx'))) {
      docs.push(readDoc(path.join(guidesDir, f), product, 'guides'))
    }
  }

  const known = new Set(docs.map((d) => d.href))
  for (const d of docs) {
    for (const r of d.related) {
      if (!known.has(normalise(r))) throw new Error(`${d.href}: related page ${r} does not exist`)
    }
    for (const m of d.body.matchAll(INTERNAL_DOC_LINK_RE)) {
      if (!known.has(normalise(m[1]))) throw new Error(`${d.href}: link ${m[1]} does not exist`)
    }
  }

  cache = docs.sort((a, b) => a.title.localeCompare(b.title))
  return cache
}

export const helpDocs = () => loadAll().filter((d) => d.kind === 'help')
export const allGuideDocs = () => loadAll().filter((d) => d.kind === 'guides')
export const productGuideDocs = (product: GuideProduct) => allGuideDocs().filter((d) => d.product === product)
/** Backward-compatible default: returns Embark guides unless a product is specified. */
export const guideDocs = (product: GuideProduct = 'embark') => productGuideDocs(product)

export const approvedGuideDocs = (product?: GuideProduct) =>
  (product ? productGuideDocs(product) : allGuideDocs()).filter((d) => d.status === 'approved')

export const topicGuideDocs = (topic: TopicId, onlyApproved = true) =>
  allGuideDocs().filter((d) => d.topic === topic && (!onlyApproved || d.status === 'approved'))

export const authorGuideDocs = (author: AuthorSlug, onlyApproved = true) =>
  allGuideDocs().filter((d) => d.author === author && (!onlyApproved || d.status === 'approved'))

export const findDoc = (href: string) => loadAll().find((d) => d.href === normalise(href))

export function isGuideProduct(value: string): value is GuideProduct {
  return (GUIDE_PRODUCTS as readonly string[]).includes(value)
}

export function isResourceTopic(value: string): value is TopicId {
  return isTopicId(value)
}

export function isEditorialAuthor(value: string): value is AuthorSlug {
  return isAuthorSlug(value)
}

/**
 * The article in `locale`: the hub-verified translation when the Language Hub marks that copy
 * indexable (lib/i18n/content-locales.ts), else null and the caller renders English with noindex.
 * Links into /<product>/help/ and /<product>/guides/ stay in the reader's locale.
 */
export function findLocalizedDoc(href: string, locale: string): Doc | null {
  const english = findDoc(href)
  if (!english) return null
  const source = translatedArticleSource(english.href, locale)
  if (!source) return null
  const rel = `vendor/portlink-l10n/content/${locale}${english.href.replace(/\/$/, '')}.mdx`
  const doc = docFromSource(source, rel, english.product, english.kind, english.slug, english.category, locale)
  return {
    ...doc,
    // Approval, taxonomy, author and dates belong to the English source; a translation never publishes a draft.
    product: english.product,
    topic: english.topic,
    author: english.author,
    status: english.status,
    published: english.published,
    updated: english.updated,
    related: english.related,
    body: doc.body.replace(LOCALIZE_DOC_LINK_RE, `](/${locale}$1)`),
  }
}

/** A doc as shown to a reader in `locale`: the verified translation when there is one, else English. */
export function docForLocale(doc: Doc, locale: string): Doc {
  return locale === 'en' ? doc : findLocalizedDoc(doc.href, locale) ?? doc
}

/** Approved guides that are indexable in `locale` (English: all approved; non-English: Hub-verified approved copies). */
export function indexableGuidesForLocale(locale: string): Doc[] {
  const approved = approvedGuideDocs()
  if (locale === DEFAULT_LOCALE) return approved
  if (!isCanonicalLocale(locale)) return []
  return approved
    .filter((d) => articleLocaleStatus(d.href, locale).indexable)
    .map((d) => findLocalizedDoc(d.href, locale))
    .filter((d): d is Doc => Boolean(d))
}

/** Non-English locales that have at least one approved, Hub-verified guide for RSS feed discovery. */
export function localesWithPublishedGuides(): string[] {
  const set = new Set<string>()
  for (const d of approvedGuideDocs()) {
    for (const locale of indexableArticleLocales(d.href)) set.add(locale)
  }
  return [...set]
}

/** Robots for one page: indexable only once approved. */
export const docRobots = (status: DocStatus) =>
  status === 'approved' ? { index: true, follow: true } : { index: false, follow: false }

/** An index page is indexable once at least one of its pages is approved. */
export const indexRobots = (docs: Doc[]) => docRobots(docs.some((d) => d.status === 'approved') ? 'approved' : 'draft')

export function formatDate(iso: string, locale = 'en'): string {
  const tag = locale === 'en' ? 'en-GB' : locale.replace(/-X[AB]$/, '')
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString(tag, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

export function feedPathForLocale(locale: AppLocale | string = DEFAULT_LOCALE): string {
  return locale === DEFAULT_LOCALE ? '/resources/feed.xml' : `/${locale}/resources/feed.xml`
}

/** Canonical RSS target locale: falls back to English when a locale has no indexable guides. */
export function resolvedFeedLocale(locale: AppLocale | string = DEFAULT_LOCALE): string {
  return locale !== DEFAULT_LOCALE && indexableGuidesForLocale(locale).length > 0 ? locale : DEFAULT_LOCALE
}

/** Canonical RSS feed path shared by <link rel="alternate"> metadata and visible UI feed links. */
export function resolvedFeedPathForLocale(locale: AppLocale | string = DEFAULT_LOCALE): string {
  return feedPathForLocale(resolvedFeedLocale(locale))
}

/** The feed's language as its readers name it ("Norsk", not "nb"); link title and channel title use the same word. */
const feedLanguageName = (locale: string) => getLocaleMeta(locale).nativeName

export function rssAlternateTypes(locale: AppLocale | string = DEFAULT_LOCALE): Record<string, { url: string; title: string }[]> {
  const targetLocale = resolvedFeedLocale(locale)
  const url = `${siteUrl}${resolvedFeedPathForLocale(locale)}`
  const title = `Portlink Resources RSS feed (${feedLanguageName(targetLocale)})`
  return {
    'application/rss+xml': [{ url, title }],
  }
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function toRfc2822(isoDate: string): string {
  return new Date(`${isoDate}T09:00:00Z`).toUTCString()
}

/**
 * Generates an RSS 2.0 XML document for English (/resources/feed.xml) or a canonical non-English
 * locale (/<locale>/resources/feed.xml). Emits only approved, indexable articles for that locale,
 * with stable canonical-URL GUIDs, short excerpts and actual publication dates.
 */
export function buildRssFeedXml(locale: string = DEFAULT_LOCALE): string {
  const items = indexableGuidesForLocale(locale).sort((a, b) => {
    const byPublished = b.published.localeCompare(a.published)
    if (byPublished !== 0) return byPublished
    const byUpdated = b.updated.localeCompare(a.updated)
    if (byUpdated !== 0) return byUpdated
    return a.title.localeCompare(b.title)
  })

  const selfPath = feedPathForLocale(locale)
  const selfUrl = `${siteUrl}${selfPath}`
  const channelLink = locale === DEFAULT_LOCALE ? `${siteUrl}/resources/` : `${siteUrl}/${locale}/resources/`
  const channelTitle =
    locale === DEFAULT_LOCALE ? 'Portlink Resources' : `Portlink Resources (${feedLanguageName(locale)})`
  const channelDescription =
    'Operational guides for cruise lines, port agents, maritime agencies and tour operators from Portlink AS.'

  const latestDate = items.reduce<string | null>((latest, item) => {
    const candidate = item.updated >= item.published ? item.updated : item.published
    if (!latest || candidate > latest) return candidate
    return latest
  }, null)

  const itemXml = items
    .map((item) => {
      const canonicalUrl =
        locale === DEFAULT_LOCALE ? `${siteUrl}${item.href}` : `${siteUrl}/${locale}${item.href}`
      const productLabel = PRODUCT_GUIDE_META[item.product].label
      const topicLabel = RESOURCE_TOPICS[item.topic].label
      const authorName = EDITORIAL_AUTHORS[item.author].name
      return [
        '    <item>',
        `      <title>${escapeXml(item.title)}</title>`,
        `      <link>${escapeXml(canonicalUrl)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(canonicalUrl)}</guid>`,
        `      <description>${escapeXml(item.description)}</description>`,
        `      <pubDate>${toRfc2822(item.published)}</pubDate>`,
        `      <category>${escapeXml(productLabel)}</category>`,
        `      <category>${escapeXml(topicLabel)}</category>`,
        `      <dc:creator>${escapeXml(authorName)}</dc:creator>`,
        '    </item>',
      ].join('\n')
    })
    .join('\n')

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    '  <channel>',
    `    <title>${escapeXml(channelTitle)}</title>`,
    `    <link>${escapeXml(channelLink)}</link>`,
    `    <description>${escapeXml(channelDescription)}</description>`,
    `    <language>${escapeXml(locale)}</language>`,
    `    <atom:link href="${escapeXml(selfUrl)}" rel="self" type="application/rss+xml" />`,
    ...(latestDate ? [`    <lastBuildDate>${toRfc2822(latestDate)}</lastBuildDate>`] : []),
    ...(itemXml ? [itemXml] : []),
    '  </channel>',
    '</rss>',
    '',
  ].join('\n')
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

export type ArticleImage = { url: string; width?: number; height?: number; alt: string }

/**
 * One image for an article's share card and its JSON-LD alike (they named different files before):
 * the first screenshot in the body, with the size the MDX declares for it, else the site card.
 * The URL is site-relative; JSON-LD prefixes siteUrl.
 */
export function articleImage(doc: Pick<Doc, 'body' | 'title'>): ArticleImage {
  const tag = /<Shot\b[^>]*>/.exec(doc.body)?.[0]
  const attr = (name: string) => (tag ? new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1] : undefined)
  const src = attr('src')
  if (src) {
    const width = Number(attr('width'))
    const height = Number(attr('height'))
    return { url: src, width: width > 0 ? width : undefined, height: height > 0 ? height : undefined, alt: attr('alt') || doc.title }
  }
  const card = ogDefaults.images[0]
  return { url: card.url, width: card.width, height: card.height, alt: card.alt }
}

/** The longest description a result page shows whole, and the shortest whole-sentence cut preferred over a word cut. */
const META_DESCRIPTION_MAX = 160
const META_DESCRIPTION_SENTENCE_FLOOR = 110

/**
 * <title> text for the two articles whose frontmatter title plus " · Embark" passes 60 characters.
 * The MDX stays as authored (an English edit de-indexes every verified translation); H1, JSON-LD
 * and share cards keep doc.title.
 */
const SEO_TITLE_OVERRIDES: Record<string, string> = {
  '/embark/guides/fareharbor-and-bokun-alternatives/': 'FareHarbor and Bokun alternatives',
  '/embark/help/invoicing/invoice-groups-and-export-to-accounting/': 'Invoice groups and accounting export',
}
export function seoTitle(doc: Pick<Doc, 'href' | 'title'>): string {
  return SEO_TITLE_OVERRIDES[doc.href] ?? doc.title
}

/** The first prose paragraph of an MDX body as plain text: no headings, components, lists, code, emphasis or link targets. */
function firstParagraph(body: string): string {
  let inFence = false
  for (const raw of body.split('\n')) {
    const line = raw.trim()
    if (line.startsWith('```')) {
      inFence = !inFence
      continue
    }
    if (inFence || !line) continue
    if (/^(#|<|>|[-*+]\s|\d+\.\s|\||!\[|import\s|export\s)/.test(line)) continue
    return line
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[*_`]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  }
  return ''
}

/** Cut at the last sentence end inside the limit when the whole sentences reach the floor; else at a word, with an ellipsis. */
function trimToMetaLength(text: string): string {
  if (text.length <= META_DESCRIPTION_MAX) return text
  const probe = text.slice(0, META_DESCRIPTION_MAX + 1)
  let sentenceEnd = Math.max(probe.lastIndexOf('. '), probe.lastIndexOf('? '), probe.lastIndexOf('! '))
  if (/[.?!]$/.test(text.slice(0, META_DESCRIPTION_MAX))) sentenceEnd = Math.max(sentenceEnd, META_DESCRIPTION_MAX - 1)
  if (sentenceEnd + 1 >= META_DESCRIPTION_SENTENCE_FLOOR) return probe.slice(0, sentenceEnd + 1)
  const space = probe.slice(0, META_DESCRIPTION_MAX - 1).lastIndexOf(' ')
  const cut = space > 0 ? space : META_DESCRIPTION_MAX - 1
  return `${probe.slice(0, cut).replace(/[,;:]$/, '')}…`
}

/**
 * The meta, og and twitter description of an article: the frontmatter description when a result
 * page shows it whole; else its whole sentences inside 160 characters; else the body's first
 * paragraph cut the same way, at a sentence or, failing that, a word. The frontmatter description
 * stays the lede and the JSON-LD description, and the MDX is never edited for this: an English
 * edit de-indexes every verified translation until the Language Hub re-syncs
 * (lib/i18n/content-locales.ts).
 */
export function metaDescription(doc: Pick<Doc, 'description' | 'body'>): string {
  const own = doc.description.trim()
  if (own.length <= META_DESCRIPTION_MAX) return own
  const ownCut = trimToMetaLength(own)
  if (!ownCut.endsWith('…')) return ownCut
  return trimToMetaLength(firstParagraph(doc.body) || own)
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
