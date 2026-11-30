import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/site'
import { guideDocs, helpDocs } from '@/lib/embark-docs'

/**
 * The sitemap, listing only pages that are public, indexable and real.
 *
 * ⛔ IT MUST NOT CONTRADICT robots.ts. A sitemap that advertises a path robots.txt forbids is a
 * self-contradiction crawlers report as an error, so the two disallowed Seatrade routes and every
 * `/api/` path are absent here by the same reasoning that disallows them there. `/seatrade/report`
 * is a live benchmark rendered on demand and is deliberately left out: it has no stable content to
 * rank and changes as people answer.
 *
 * `lastModified` is omitted rather than stamped with the build time. A build is not a content
 * change, and a sitemap that claims every page changed on every deploy teaches a crawler to stop
 * believing the field. Embark help pages and guides are the exception: their `lastModified` is the
 * `updated` date written in each page's frontmatter, a real content date.
 *
 * Embark help and guides appear only once approved (`status: approved`, lib/embark-docs.ts): a
 * draft is served noindex, and a sitemap must not advertise a page that refuses indexing. Each
 * index page appears once at least one of its pages is approved.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const approvedHelp = helpDocs().filter((d) => d.status === 'approved')
  const approvedGuides = guideDocs().filter((d) => d.status === 'approved')
  const docs: MetadataRoute.Sitemap = [
    ...(approvedHelp.length ? [{ url: `${siteUrl}/embark/help/`, changeFrequency: 'weekly' as const, priority: 0.7 }] : []),
    ...(approvedGuides.length ? [{ url: `${siteUrl}/embark/guides/`, changeFrequency: 'weekly' as const, priority: 0.7 }] : []),
    ...[...approvedHelp, ...approvedGuides].map((d) => ({
      url: `${siteUrl}${d.href}`,
      lastModified: d.updated,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ]
  return [
    { url: `${siteUrl}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/portlink/`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${siteUrl}/embark/`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${siteUrl}/contact/`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/team/`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/innovasjon-norge/`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/seatrade/`, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${siteUrl}/seatrade/terms/`, changeFrequency: 'yearly', priority: 0.2 },
    ...docs,
  ]
}
