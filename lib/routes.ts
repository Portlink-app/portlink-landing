/**
 * Every public route of the site, in one list (fix plan step 8, finding E3).
 *
 * Three readers, one answer:
 *   - app/sitemap.ts lists exactly the entries with `index: true`;
 *   - every page's `robots` metadata comes from `robotsFor(path)` or `robotsForLocalized(locale, basePath)`;
 *   - scripts/check-route-coverage.mjs crawls these paths and expects `status`.
 */
import type { MetadataRoute } from 'next'
import { topics } from '@/components/acquisition/journey-content'
import {
  approvedGuideDocs,
  EDITORIAL_AUTHORS,
  GUIDE_PRODUCTS,
  loadAll,
  PRODUCT_GUIDE_META,
  RESOURCE_TOPIC_IDS,
  RESOURCE_TOPICS,
  topicGuideDocs,
} from '@/lib/guides'
import { PUBLISHED_VERTICALS, verticalHref } from '@/lib/embark-verticals/registry'
import { SIGN_IN_DOORS } from '@/lib/sign-in-doors'
import { isProduction } from '@/lib/site'
import {
  DEFAULT_LOCALE,
  isCanonicalLocale,
  isPseudoLocale,
  NON_DEFAULT_LOCALES,
} from '@/lib/i18n/locales'
import { articleLocaleStatus, indexableArticleLocales } from '@/lib/i18n/content-locales'
import { ensureTrailingSlash, isCoreLocalizedRoute } from '@/lib/i18n/routing'

type Frequency = NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>

export interface SiteRoute {
  path: string
  /** Indexable on production. */
  index: boolean
  /** Links on the page may be followed (production only; previews never follow). */
  follow: boolean
  /** The HTTP status the route answers with on a running build. */
  status: 200 | 404
  changeFrequency?: Frequency
  priority?: number
  lastModified?: string
}

const page = (path: string, changeFrequency: Frequency, priority: number, lastModified?: string): SiteRoute =>
  ({ path, index: true, follow: true, status: 200, changeFrequency, priority, ...(lastModified ? { lastModified } : {}) })
const hidden = (path: string, follow: boolean, status: 200 | 404 = 200): SiteRoute =>
  ({ path, index: false, follow, status })

const docs = loadAll()
const approvedHelp = docs.some((d) => d.kind === 'help' && d.status === 'approved')
const anyApprovedGuides = approvedGuideDocs().length > 0

const PRODUCT_GUIDE_INDEX_ROUTES: readonly SiteRoute[] = GUIDE_PRODUCTS.map((product) => {
  const hasApproved = approvedGuideDocs(product).length > 0
  return {
    path: PRODUCT_GUIDE_META[product].guidesHref,
    index: hasApproved,
    follow: true,
    status: 200 as const,
    changeFrequency: 'weekly' as Frequency,
    priority: 0.7,
  }
})

const TOPIC_INDEX_ROUTES: readonly SiteRoute[] = RESOURCE_TOPIC_IDS.map((topicId) => {
  const hasApproved = topicGuideDocs(topicId, true).length > 0
  return {
    path: RESOURCE_TOPICS[topicId].href,
    index: hasApproved,
    follow: true,
    status: 200 as const,
    changeFrequency: 'weekly' as Frequency,
    priority: 0.7,
  }
})

const AUTHOR_ROUTES: readonly SiteRoute[] = Object.values(EDITORIAL_AUTHORS).map((author) => ({
  path: author.href,
  index: anyApprovedGuides,
  follow: true,
  status: 200 as const,
  changeFrequency: 'monthly' as Frequency,
  priority: 0.6,
}))

/** Translated articles the Language Hub has verified (lib/i18n/content-locales.ts); approved English pages only. */
const LOCALIZED_ARTICLE_ROUTES: readonly SiteRoute[] = docs
  .filter((d) => d.status === 'approved')
  .flatMap((d) =>
    indexableArticleLocales(d.href).map((locale) => ({
      path: `/${locale}${d.href}`,
      index: true,
      follow: true,
      status: 200 as const,
      changeFrequency: 'monthly' as Frequency,
      priority: 0.5,
      lastModified: d.updated,
    })),
  )

const CORE_ROUTES_META: readonly { basePath: string; changeFrequency: Frequency; priority: number }[] = [
  { basePath: '/', changeFrequency: 'weekly', priority: 1 },
  { basePath: '/platform/', changeFrequency: 'weekly', priority: 0.9 },
  { basePath: '/embark/', changeFrequency: 'weekly', priority: 0.9 },
  { basePath: '/wheelhouse/', changeFrequency: 'weekly', priority: 0.9 },
  { basePath: '/contact/', changeFrequency: 'monthly', priority: 0.8 },
  { basePath: '/help/', changeFrequency: 'weekly', priority: 0.8 },
  { basePath: '/team/', changeFrequency: 'monthly', priority: 0.7 },
  { basePath: '/privacy/', changeFrequency: 'yearly', priority: 0.3 },
]

const LOCALIZED_CORE_ROUTES: readonly SiteRoute[] = NON_DEFAULT_LOCALES.flatMap((locale) =>
  CORE_ROUTES_META.map(({ basePath, changeFrequency, priority }) => {
    const localizedPath = basePath === '/' ? `/${locale}/` : `/${locale}${basePath}`
    return page(localizedPath, changeFrequency, priority)
  }),
)

export const SITE_ROUTES: readonly SiteRoute[] = [
  page('/', 'weekly', 1),
  page('/platform/', 'weekly', 0.9),
  page('/embark/', 'weekly', 0.9),
  page('/wheelhouse/', 'weekly', 0.9),
  page('/customers/vela-nordic/', 'monthly', 0.85),
  ...topics.platform.map((t) => page(`/portlink/${t.id}/`, 'monthly', 0.7)),
  ...topics.embark.map((t) => page(`/embark/${t.id}/`, 'monthly', 0.7)),
  page('/embark/for/', 'weekly', 0.8),
  ...PUBLISHED_VERTICALS.map((v) => page(verticalHref(v.slug), 'monthly', 0.8)),
  { path: '/embark/help/', index: approvedHelp, follow: approvedHelp, status: 200, changeFrequency: 'weekly', priority: 0.7 },
  ...PRODUCT_GUIDE_INDEX_ROUTES,
  { path: '/resources/', index: anyApprovedGuides, follow: true, status: 200, changeFrequency: 'weekly', priority: 0.8 },
  ...TOPIC_INDEX_ROUTES,
  ...AUTHOR_ROUTES,
  ...LOCALIZED_ARTICLE_ROUTES,
  ...docs.map((d) => ({
    path: d.href,
    index: d.status === 'approved',
    follow: d.status === 'approved',
    status: 200 as const,
    changeFrequency: 'monthly' as Frequency,
    priority: 0.6,
    lastModified: d.updated,
  })),
  page('/contact/', 'monthly', 0.8),
  page('/help/', 'weekly', 0.8),
  page('/team/', 'monthly', 0.7),
  page('/privacy/', 'yearly', 0.3),
  ...LOCALIZED_CORE_ROUTES,
  page('/innovasjon-norge/', 'monthly', 0.6),
  page('/seatrade/', 'weekly', 0.6),
  page('/seatrade/terms/', 'yearly', 0.2),
  hidden('/portlink/', true),
  hidden('/seatrade/report/', true),
  hidden('/seatrade/me/', false),
  hidden('/seatrade/unsubscribed/', true),
  hidden('/portlink+griegconnect/', false),
  hidden('/harbour/', false),
  hidden('/leads/', false, 404),
  hidden('/this-page-does-not-exist/', true, 404),
]

/**
 * Not pages: answered with a redirect. `/start/` is checked by check:acquisition:http, the sign-in
 * front doors by check:sign-in-doors.
 */
export const REDIRECT_ROUTES: readonly string[] = ['/start/', ...SIGN_IN_DOORS.map((door) => door.path)]

/** Where unknown URLs land (app/not-found.tsx). */
export const NOT_FOUND_PATH = '/this-page-does-not-exist/'

export function siteRoute(path: string): SiteRoute {
  const route = SITE_ROUTES.find((r) => r.path === path)
  if (!route) throw new Error(`lib/routes.ts has no entry for ${path}; add it before shipping the page`)
  return route
}

/** The `robots` metadata for a page. Read at build time, like `isProduction` in lib/site.ts. */
export function robotsFor(path: string): { index: boolean; follow: boolean } {
  const route = siteRoute(path)
  if (!isProduction) return { index: false, follow: false }
  return { index: route.index, follow: route.follow }
}

/**
 * Robots policy for localized routes (`app/[locale]/...`).
 * - Previews and pseudo-locales (`en-XA`, `ar-XB`) are always `noindex, nofollow`.
 * - Core localized routes (`CORE_LOCALIZED_ROUTES`) are `index, follow` on production.
 * - On-demand ISR localized content routes (`/embark/for`, `/embark/help`, `/embark/guides`)
 *   stay `noindex, follow` on non-English, except an article copy the Language Hub has verified
 *   for that locale (`articleLocaleStatus`), which follows its registry entry.
 */
export function robotsForLocalized(locale: string, basePath: string): { index: boolean; follow: boolean } {
  if (!isProduction) return { index: false, follow: false }
  if (isPseudoLocale(locale) || !isCanonicalLocale(locale)) return { index: false, follow: false }
  const cleanBase = ensureTrailingSlash(basePath)
  if (locale === DEFAULT_LOCALE) return robotsFor(cleanBase)
  if (isCoreLocalizedRoute(cleanBase)) {
    const localizedPath = cleanBase === '/' ? `/${locale}/` : `/${locale}${cleanBase}`
    return robotsFor(localizedPath)
  }
  if (articleLocaleStatus(cleanBase, locale).indexable) {
    const localizedPath = `/${locale}${cleanBase}`
    if (SITE_ROUTES.some((r) => r.path === localizedPath)) return robotsFor(localizedPath)
  }
  return { index: false, follow: true }
}
