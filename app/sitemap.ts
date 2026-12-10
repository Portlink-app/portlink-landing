import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/site'
import { SITE_ROUTES } from '@/lib/routes'
import { contentLanguages } from '@/lib/i18n/alternates'
import { stripLocalePrefix } from '@/lib/i18n/routing'

const ARTICLE_RE = /^\/(?:platform|wheelhouse|embark)\/(?:help|guides)\/.+\/$/

/**
 * The sitemap: exactly the routes `lib/routes.ts` marks indexable on production, nothing else
 * (fix plan step 8, E3; `scripts/check-sitemap.mjs` holds it). Duplicates such as `/portlink/`
 * (canonical `/platform/`) and every noindex page are absent because they are not indexable there.
 *
 * ⛔ IT MUST NOT CONTRADICT robots.ts. A sitemap that advertises a path robots.txt forbids is a
 * self-contradiction crawlers report as an error; the check asserts no listed path is disallowed.
 *
 * `lastModified` is omitted rather than stamped with the build time. A build is not a content
 * change, and a sitemap that claims every page changed on every deploy teaches a crawler to stop
 * believing the field.
 *
 * Every article with a verified translation lists its hreflang set (English, each indexable
 * locale, x-default), the same set its pages declare in <head>.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return SITE_ROUTES.filter(r => r.index).map(r => {
    const { basePath } = stripLocalePrefix(r.path)
    const languages = ARTICLE_RE.test(basePath) ? contentLanguages(basePath) : null
    return {
      url: `${siteUrl}${r.path}`,
      ...(r.lastModified ? { lastModified: r.lastModified } : {}),
      changeFrequency: r.changeFrequency,
      priority: r.priority,
      ...(languages && Object.keys(languages).length > 2 ? { alternates: { languages } } : {}),
    }
  })
}
