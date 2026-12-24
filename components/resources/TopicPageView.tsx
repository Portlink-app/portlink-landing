import Link from 'next/link'
import ProductSurface from '@/components/product/ProductSurface'
import EditorialImage from '@/components/unified/EditorialImage'
import UnifiedShell from '@/components/unified/UnifiedShell'
import { GuideCards } from '@/components/embark-docs/DocIndex'
import { PRODUCT_GUIDE_HERO, resolveEditorialPhoto } from '@/lib/editorial-media'
import {
  docForLocale,
  resolvedFeedPathForLocale,
  PRODUCT_GUIDE_META,
  RESOURCE_TOPIC_IDS,
  RESOURCE_TOPICS,
  topicGuideDocs,
  type TopicId,
} from '@/lib/guides'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'
import { siteUrl } from '@/lib/site'
import '@/components/embark-docs/docs.css'
import './resources.css'

export default function TopicPageView({ topicId }: { topicId: TopicId }) {
  const locale = getActiveLocale()
  const t = getServerTranslator('embark', locale)
  const L = (href: string) => localizeHref(href, locale)
  const topic = RESOURCE_TOPICS[topicId]
  const productMeta = PRODUCT_GUIDE_META[topic.product]
  const heroSpec = PRODUCT_GUIDE_HERO[topic.product]
  const heroPhoto = resolveEditorialPhoto(heroSpec.photo)
  const guides = topicGuideDocs(topicId, true).map((d) => docForLocale(d, locale))
  const otherTopics = RESOURCE_TOPIC_IDS.filter((id) => id !== topicId).map((id) => RESOURCE_TOPICS[id])
  const pageHref = L(topic.href)
  const feedHref = resolvedFeedPathForLocale(locale)
  /* Topic copy exists in English only; inside a translated page it is marked as English (WCAG 3.1.2). */
  const en = locale === 'en' ? undefined : 'en'

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: topic.label,
      description: topic.description,
      url: `${siteUrl}${pageHref}`,
      inLanguage: 'en',
      publisher: {
        '@type': 'Organization',
        name: 'Portlink AS',
        url: siteUrl,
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
          name: topic.label,
          item: `${siteUrl}${pageHref}`,
        },
      ],
    },
  ]

  return (
    <UnifiedShell motion={false} access={productMeta.contactHref}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="u-chapter u-chapter--first" aria-labelledby="topic-title">
        <div className="unified-wrap u-grid doc-index-hero">
          <div className="doc-index-head" lang={en}>
            <nav className="doc-crumbs" aria-label={t('docsBreadcrumb')} lang={en ? locale : undefined}>
              <ol lang={en}>
                <li><Link href={L('/')}>Portlink</Link></li>
                <li><Link href={L('/resources/')}>Resources</Link></li>
                <li aria-current="page">{topic.label}</li>
              </ol>
            </nav>
            <h1 id="topic-title">{topic.label}</h1>
            <p className="lead">{topic.intro}</p>
            <nav className="doc-switcher" aria-label="Topic navigation">
              <Link href={L('/resources/')}>All resources</Link>
              <Link href={L(productMeta.guidesHref)}>{productMeta.shortName} guides</Link>
              <Link href={L(productMeta.productHref)}>{productMeta.label}</Link>
              <a href={feedHref}>RSS feed</a>
            </nav>
          </div>

          <div className="doc-index-visual">
            <figure className="doc-index-figure">
              <EditorialImage
                photo={heroPhoto}
                aspect={3 / 2}
                sizes="(min-width: 1024px) 42vw, 95vw"
                eager
                className="doc-index-photo"
              />
              <figcaption>{heroPhoto.caption}</figcaption>
            </figure>
          </div>
          <div className="doc-index-surface">
            <ProductSurface surface={heroSpec.surface} compact decorative={false} />
          </div>
        </div>
      </section>

      <section className="u-chapter" aria-labelledby="topic-guides-title">
        <div className="unified-wrap">
          <h2 id="topic-guides-title" lang={en}>{topic.label} guides</h2>
          {guides.length > 0 ? (
            <GuideCards guides={guides} showTaxonomy t={t} locale={locale} />
          ) : (
            <div className="res-empty-state" lang={en}>
              <h3>{topic.label} guides are in preparation</h3>
              <p>
                Our editorial team is preparing guides for {topic.label.toLowerCase()}. Explore{' '}
                {productMeta.label} or browse all published guides in Resources.
              </p>
              <div className="doc-cta-actions">
                <Link href={L('/resources/')} className="commit-action">Browse all resources</Link>
                <Link href={L(productMeta.productHref)} className="interactive-link">{productMeta.ctaExploreLabel}</Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="u-chapter" data-tone="surface" aria-labelledby="other-topics-title">
        <div className="unified-wrap">
          <h2 id="other-topics-title" lang={en}>Other topics</h2>
          <ul className="res-topic-grid">
            {otherTopics.map((other) => {
              const count = topicGuideDocs(other.id, true).length
              return (
                <li key={other.id}>
                  <Link href={L(other.href)} className="res-topic-card" lang={en}>
                    <h3>{other.label}</h3>
                    <p>{other.description}</p>
                    <span className="res-topic-meta">
                      {count > 0 ? `${count} published ${count === 1 ? 'guide' : 'guides'}` : 'In preparation'}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>
    </UnifiedShell>
  )
}
