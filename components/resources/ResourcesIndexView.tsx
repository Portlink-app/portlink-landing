import Link from 'next/link'
import ProductSurface from '@/components/product/ProductSurface'
import EditorialImage from '@/components/unified/EditorialImage'
import UnifiedShell from '@/components/unified/UnifiedShell'
import {
  focusAttribute,
  focusObjectPosition,
  getGuideMedia,
  resolveEditorialPhoto,
  RESOURCES_INDEX_HERO,
} from '@/lib/editorial-media'
import {
  approvedGuideDocs,
  DEFAULT_AUTHOR,
  docForLocale,
  EDITORIAL_AUTHORS,
  resolvedFeedPathForLocale,
  formatDate,
  GUIDE_PRODUCTS,
  PRODUCT_GUIDE_META,
  readingMinutes,
  RESOURCE_TOPIC_IDS,
  RESOURCE_TOPICS,
  topicGuideDocs,
} from '@/lib/guides'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'
import { siteUrl } from '@/lib/site'
import ResourcesDirectory, { type ResourceGuideCardItem } from './ResourcesDirectory'
import '@/components/embark-docs/docs.css'
import './resources.css'

export default function ResourcesIndexView() {
  const locale = getActiveLocale()
  const t = getServerTranslator('embark', locale)
  const L = (href: string) => localizeHref(href, locale)
  const author = EDITORIAL_AUTHORS[DEFAULT_AUTHOR]
  const feedHref = resolvedFeedPathForLocale(locale)
  const heroPhoto = resolveEditorialPhoto(RESOURCES_INDEX_HERO.photo)
  /* The hub copy exists in English only; inside a translated page it is marked as English (WCAG 3.1.2). */
  const en = locale === 'en' ? undefined : 'en'

  const approved = approvedGuideDocs()
    .map((d) => docForLocale(d, locale))
    .sort((a, b) => {
      const byPublished = b.published.localeCompare(a.published)
      if (byPublished !== 0) return byPublished
      return a.title.localeCompare(b.title)
    })

  const items: ResourceGuideCardItem[] = approved.map((doc) => {
    const photo = resolveEditorialPhoto(getGuideMedia(doc.slug, doc.product).photo)
    const minutes = readingMinutes(doc.body)
    return {
      href: L(doc.href),
      title: doc.title,
      description: doc.description,
      product: doc.product,
      productLabel: PRODUCT_GUIDE_META[doc.product].label,
      topic: doc.topic,
      topicLabel: RESOURCE_TOPICS[doc.topic].label,
      authorName: EDITORIAL_AUTHORS[doc.author].name,
      minutesLabel: t('docsMinRead', { minutes }),
      publishedLabel: formatDate(doc.published, locale),
      lang: doc.lang,
      photoSrc: photo.src,
      photoSrcSet: photo.srcSet,
      photoWidth: photo.width,
      photoHeight: photo.height,
      photoObjectPosition: focusObjectPosition(photo),
      photoFocus: focusAttribute(photo.focus),
    }
  })

  const productOptions = GUIDE_PRODUCTS.map((id) => ({
    id,
    label: PRODUCT_GUIDE_META[id].label,
  }))
  const topicOptions = RESOURCE_TOPIC_IDS.map((id) => ({
    id,
    label: RESOURCE_TOPICS[id].label,
  }))

  const pageHref = L('/resources/')
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Portlink Resources',
      description:
        'Operational guides across Portlink Platform, Wheelhouse and Embark for cruise lines, port agents, maritime agencies and tour operators.',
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
          item: `${siteUrl}${pageHref}`,
        },
      ],
    },
  ]

  return (
    <UnifiedShell motion={false} access="/contact/">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="u-chapter u-chapter--first" aria-labelledby="resources-title">
        <div className="unified-wrap u-grid doc-index-hero">
          <div className="doc-index-head" lang={en}>
            <nav className="doc-crumbs" aria-label={t('docsBreadcrumb')} lang={en ? locale : undefined}>
              <ol lang={en}>
                <li><Link href={L('/')}>Portlink</Link></li>
                <li aria-current="page">Resources</li>
              </ol>
            </nav>
            <h1 id="resources-title">Guides for maritime and tour operations</h1>
            <p className="lead">
              Practical operational guides across Portlink Platform, Wheelhouse and Embark, written
              and fact-checked by the Portlink editorial team.
            </p>
            <nav className="doc-switcher" aria-label="Resource destinations">
              <Link href={L('/resources/')} aria-current="page">All resources</Link>
              <Link href={L(author.href)}>{author.name}</Link>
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
            <ProductSurface surface={RESOURCES_INDEX_HERO.surface} compact decorative={false} />
          </div>
        </div>
      </section>

      <section className="u-chapter" aria-labelledby="resources-directory-title">
        <div className="unified-wrap">
          <h2 id="resources-directory-title" lang={en}>Published guides</h2>
          <ResourcesDirectory
            items={items}
            products={productOptions}
            topics={topicOptions}
            activeLocale={locale}
          />
        </div>
      </section>

      <section className="u-chapter" data-tone="surface" aria-labelledby="resources-topics-title">
        <div className="unified-wrap">
          <h2 id="resources-topics-title" lang={en}>Browse by topic</h2>
          <ul className="res-topic-grid">
            {RESOURCE_TOPIC_IDS.map((topicId) => {
              const topic = RESOURCE_TOPICS[topicId]
              const count = topicGuideDocs(topicId, true).length
              return (
                <li key={topicId}>
                  {count > 0 ? (
                    <Link href={L(topic.href)} className="res-topic-card" lang={en}>
                      <h3>{topic.label}</h3>
                      <p>{topic.description}</p>
                      <span className="res-topic-meta">{`${count} published ${count === 1 ? 'guide' : 'guides'}`}</span>
                    </Link>
                  ) : (
                    <div className="res-topic-card" lang={en} aria-disabled="true">
                      <h3>{topic.label}</h3>
                      <p>{topic.description}</p>
                      <span className="res-topic-meta">In preparation</span>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section className="u-chapter" aria-labelledby="resources-products-title">
        <div className="unified-wrap">
          <h2 id="resources-products-title" lang={en}>Product guide hubs</h2>
          <ul className="res-topic-grid">
            {GUIDE_PRODUCTS.map((productId) => {
              const meta = PRODUCT_GUIDE_META[productId]
              const count = approvedGuideDocs(productId).length
              return (
                <li key={productId}>
                  {count > 0 ? (
                    <Link href={L(meta.guidesHref)} className="res-topic-card" lang={en}>
                      <h3>{meta.label}</h3>
                      <p>{meta.indexDescription}</p>
                      <span className="res-topic-meta">{`${count} published ${count === 1 ? 'guide' : 'guides'}`}</span>
                    </Link>
                  ) : (
                    <div className="res-topic-card" lang={en} aria-disabled="true">
                      <h3>{meta.label}</h3>
                      <p>{meta.indexDescription}</p>
                      <span className="res-topic-meta">Guides in preparation</span>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </section>
    </UnifiedShell>
  )
}
