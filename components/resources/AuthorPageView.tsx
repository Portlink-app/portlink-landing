import Link from 'next/link'
import UnifiedShell from '@/components/unified/UnifiedShell'
import { GuideCards } from '@/components/embark-docs/DocIndex'
import {
  authorGuideDocs,
  DEFAULT_AUTHOR,
  docForLocale,
  EDITORIAL_AUTHORS,
  resolvedFeedPathForLocale,
} from '@/lib/guides'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'
import { CONTACT_EMAIL, siteUrl } from '@/lib/site'
import '@/components/embark-docs/docs.css'
import './resources.css'

export default function AuthorPageView() {
  const locale = getActiveLocale()
  const t = getServerTranslator('embark', locale)
  const L = (href: string) => localizeHref(href, locale)
  const author = EDITORIAL_AUTHORS[DEFAULT_AUTHOR]
  const guides = authorGuideDocs(DEFAULT_AUTHOR, true).map((d) => docForLocale(d, locale))
  const pageHref = L(author.href)
  const feedHref = resolvedFeedPathForLocale(locale)
  /* Author copy exists in English only; inside a translated page it is marked as English (WCAG 3.1.2). */
  const en = locale === 'en' ? undefined : 'en'

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: author.name,
      url: `${siteUrl}${author.href}`,
      description: author.description,
      email: CONTACT_EMAIL,
      parentOrganization: {
        '@type': 'Organization',
        name: 'Portlink AS',
        url: siteUrl,
      },
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/icon-512.png`,
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Oslo',
        addressCountry: 'NO',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      /* Same root as /resources/: every Resources trail starts at the home page. */
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Portlink',
          item: `${siteUrl}${L('/')}`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Resources',
          item: `${siteUrl}${L('/resources/')}`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: author.name,
          item: `${siteUrl}${pageHref}`,
        },
      ],
    },
  ]

  return (
    <UnifiedShell motion={false} access="/contact/">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="u-chapter u-chapter--first" aria-labelledby="author-title" lang={en}>
        <div className="unified-wrap">
          <nav className="doc-crumbs" aria-label={t('docsBreadcrumb')} lang={en ? locale : undefined}>
            <ol lang={en}>
              <li><Link href={L('/')}>Portlink</Link></li>
              <li><Link href={L('/resources/')}>Resources</Link></li>
              <li aria-current="page">{author.name}</li>
            </ol>
          </nav>
          <div className="u-intro">
            <h1 id="author-title">{author.name}</h1>
            <p className="lead">{author.intro}</p>
          </div>
          <nav className="doc-switcher" aria-label="Editorial links">
            <Link href={L('/resources/')}>All resources</Link>
            <Link href={L('/team/')}>About Portlink</Link>
            <a href={feedHref}>RSS feed</a>
          </nav>
        </div>
      </section>

      <section className="u-chapter" data-tone="surface" aria-labelledby="editorial-standards-title" lang={en}>
        <div className="unified-wrap">
          <h2 id="editorial-standards-title">Editorial standards</h2>
          <div className="res-editorial-grid">
            <div className="res-editorial-block">
              <h3>Editorial responsibility</h3>
              <p>{author.editorialResponsibility}</p>
            </div>
            <div className="res-editorial-block">
              <h3>Product fact checking</h3>
              <p>{author.factChecking}</p>
            </div>
            <div className="res-editorial-block">
              <h3>Translation review</h3>
              <p>{author.translationReview}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="u-chapter" aria-labelledby="author-guides-title">
        <div className="unified-wrap">
          <h2 id="author-guides-title" lang={en}>Published guides ({guides.length})</h2>
          {guides.length > 0 ? (
            <GuideCards guides={guides} showTaxonomy t={t} locale={locale} />
          ) : (
            <div className="res-empty-state" lang={en}>
              <h3>No published guides yet</h3>
              <p>Published guides authored by the Portlink editorial team appear here.</p>
            </div>
          )}
        </div>
      </section>
    </UnifiedShell>
  )
}
