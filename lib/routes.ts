/**
 * Every public route of the site, in one list (fix plan step 8, finding E3).
 *
 * Three readers, one answer:
 *   - app/sitemap.ts lists exactly the entries with `index: true`;
 *   - every page's `robots` metadata comes from `robotsFor(path)`;
 *   - scripts/check-route-coverage.mjs crawls these paths and expects `status`.
 * `scripts/check-sitemap.mjs` (in `npm run verify`) fails when a page file exists without an entry,
 * when a page sets `robots` by hand, or when the sitemap and this list disagree.
 *
 * `index` is the PRODUCTION intent. Every other build (Netlify deploy previews, branch deploys, the
 * private Tailscale preview, local `next start`) answers noindex, nofollow on every page, which is
 * the "preview-only noindex" the proof preview was specified with (docs/UNIFIED-LANDING-STATE.md,
 * private preview service). Until 28.11.2026 the five new routes hard-coded
 * `robots: { index: false }`, so merging this branch would have shipped the new home and product
 * pages to portlink.app unindexable.
 *
 * Chose: `/portlink/` noindex, follow. It is a duplicate whose canonical is `/platform/`; the
 * redirect is decision 3 and not approved, so the page stays and only leaves the sitemap.
 * Chose: `/seatrade/report/` noindex, follow (it had no robots rule and was left out of the sitemap
 * because a live benchmark has no stable content to rank). Over: indexable but unlisted.
 * Because: the sitemap test can then hold "the sitemap is exactly the indexable routes" with no
 * exceptions. Revisit-if: the benchmark becomes a published, stable report.
 * `/innovasjon-norge/` stays indexable: de-indexing it is decision 3 and not approved.
 */
import type { MetadataRoute } from 'next'
import { topics } from '@/components/acquisition/journey-content'
import { loadAll } from '@/lib/embark-docs'
import { PUBLISHED_VERTICALS, verticalHref } from '@/lib/embark-verticals/registry'
import { isProduction } from '@/lib/site'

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
const approvedHelp = docs.some(d => d.kind === 'help' && d.status === 'approved')
const approvedGuides = docs.some(d => d.kind === 'guides' && d.status === 'approved')

export const SITE_ROUTES: readonly SiteRoute[] = [
  page('/', 'weekly', 1),
  page('/platform/', 'weekly', 0.9),
  page('/embark/', 'weekly', 0.9),
  page('/wheelhouse/', 'weekly', 0.9),
  ...topics.platform.map(t => page(`/portlink/${t.id}/`, 'monthly', 0.7)),
  ...topics.embark.map(t => page(`/embark/${t.id}/`, 'monthly', 0.7)),
  page('/embark/for/', 'weekly', 0.8),
  ...PUBLISHED_VERTICALS.map(v => page(verticalHref(v.slug), 'monthly', 0.8)),
  { path: '/embark/help/', index: approvedHelp, follow: approvedHelp, status: 200, changeFrequency: 'weekly', priority: 0.7 },
  { path: '/embark/guides/', index: approvedGuides, follow: approvedGuides, status: 200, changeFrequency: 'weekly', priority: 0.7 },
  ...docs.map(d => ({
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

/** Not pages: answered with a redirect, checked by check:acquisition:http. */
export const REDIRECT_ROUTES: readonly string[] = ['/start/']

/** Where unknown URLs land (app/not-found.tsx). */
export const NOT_FOUND_PATH = '/this-page-does-not-exist/'

export function siteRoute(path: string): SiteRoute {
  const route = SITE_ROUTES.find(r => r.path === path)
  if (!route) throw new Error(`lib/routes.ts has no entry for ${path}; add it before shipping the page`)
  return route
}

/** The `robots` metadata for a page. Read at build time, like `isProduction` in lib/site.ts. */
export function robotsFor(path: string): { index: boolean; follow: boolean } {
  const route = siteRoute(path)
  if (!isProduction) return { index: false, follow: false }
  return { index: route.index, follow: route.follow }
}
