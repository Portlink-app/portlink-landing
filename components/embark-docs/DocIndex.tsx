import Link from 'next/link'
import ProductSurface from '@/components/product/ProductSurface'
import EditorialImage from '@/components/unified/EditorialImage'
import UnifiedShell from '@/components/unified/UnifiedShell'
import {
  DOC_INDEX_HERO,
  getGuideMedia,
  getHelpCategoryMedia,
  PRODUCT_GUIDE_HERO,
  resolveEditorialPhoto,
} from '@/lib/editorial-media'
import {
  docForLocale,
  EDITORIAL_AUTHORS,
  resolvedFeedPathForLocale,
  formatDate,
  HELP_CATEGORIES,
  helpDocs,
  loadAll,
  PRODUCT_GUIDE_META,
  productGuideDocs,
  readingMinutes,
  RESOURCE_TOPICS,
  type Doc,
  type DocKind,
  type GuideProduct,
} from '@/lib/guides'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'
import { siteUrl } from '@/lib/site'
import { categoryText } from './DocArticle'
import DocSearch, { type DocSearchItem } from './DocSearch'
import './docs.css'

type T = ReturnType<typeof getServerTranslator>

export function GuideCards({
  guides,
  showKind = false,
  showTaxonomy = false,
  t,
  locale,
}: {
  guides: Doc[]
  showKind?: boolean
  showTaxonomy?: boolean
  t: T
  locale: string
}) {
  return (
    <ul className="doc-guide-grid">
      {guides.map((g) => {
        const photo = resolveEditorialPhoto(getGuideMedia(g.slug, g.product).photo)
        const minutes = readingMinutes(g.body)
        const productMeta = PRODUCT_GUIDE_META[g.product]
        const topic = RESOURCE_TOPICS[g.topic]
        const author = EDITORIAL_AUTHORS[g.author]
        return (
          <li key={g.href}>
            <Link href={localizeHref(g.href, locale as Parameters<typeof localizeHref>[1])} className="doc-guide-card" lang={g.lang !== locale ? g.lang : undefined}>
              <EditorialImage
                photo={photo}
                aspect={3 / 2}
                sizes="(min-width: 1024px) 46vw, 95vw"
                decorative
                className="doc-card-photo"
              />
              <div className="doc-guide-card-body">
                {showTaxonomy ? (
                  <span className="doc-guide-meta">
                    {productMeta.label} · {topic.label}
                  </span>
                ) : null}
                <h3>{g.title}</h3>
                <p>{g.description}</p>
                <span className="doc-guide-meta">
                  {g.status === 'draft' ? `${t('docsDraft')} · ` : ''}
                  {showKind ? `${t('docsGuideKind')} · ` : ''}
                  {author.name} · {t('docsMinRead', { minutes })} · {formatDate(g.published, locale)}
                </span>
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export default function DocIndex({ kind, product = 'embark' }: { kind: DocKind; product?: GuideProduct }) {
  const locale = getActiveLocale()
  const t = getServerTranslator('embark', locale)
  const L = (href: string) => localizeHref(href, locale)
  const productMeta = PRODUCT_GUIDE_META[product]
  const isEmbark = product === 'embark'
  /* Platform and Wheelhouse hub copy and the shared nav labels exist in English only; inside a
     translated page they are marked as English (WCAG 3.1.2) rather than read in the page language. */
  const en = locale === 'en' ? undefined : 'en'
  const productEn = isEmbark ? undefined : en
  const isHelp = kind === 'help' && isEmbark

  const help = isEmbark ? helpDocs().map((d) => docForLocale(d, locale)) : []
  const guides = productGuideDocs(product).map((d) => docForLocale(d, locale))
  const categories = HELP_CATEGORIES.map((c) => ({ ...c, ...categoryText(t, c.id) }))
  const categoryLabels = new Map(categories.map((c) => [c.id, c.label]))

  const searchItems: DocSearchItem[] = isEmbark
    ? loadAll()
        .filter((d) => d.product === 'embark')
        .map((raw) => {
          const d = docForLocale(raw, locale)
          return {
            href: L(d.href),
            title: d.title,
            description: d.description,
            kind: d.kind,
            categoryLabel: d.kind === 'help' ? categoryLabels.get(d.category ?? '') ?? t('docsHelp') : t('docsGuideKind'),
            keyword: d.keyword,
          }
        })
    : guides.map((d) => ({
        href: L(d.href),
        title: d.title,
        description: d.description,
        kind: d.kind,
        categoryLabel: RESOURCE_TOPICS[d.topic].label,
        keyword: d.keyword,
      }))

  const heroSpec = isHelp ? DOC_INDEX_HERO.help : PRODUCT_GUIDE_HERO[product]
  const heroPhoto = resolveEditorialPhoto(heroSpec.photo)
  const indexTitle = isHelp
    ? t('docsIndexHelpTitle')
    : isEmbark
      ? t('docsIndexGuidesTitle')
      : productMeta.indexTitle
  const indexLead = isHelp
    ? t('docsIndexHelpLead')
    : isEmbark
      ? t('docsIndexGuidesLead')
      : productMeta.indexLead
  const ctaTitle = isEmbark ? t('docsCtaTitle') : productMeta.ctaTitle
  const ctaBody = isEmbark ? t('docsCtaBody') : productMeta.ctaBody
  const ctaBook = isEmbark ? t('docsCtaBook') : productMeta.ctaBookLabel
  const ctaExplore = isEmbark ? t('docsCtaExplore') : productMeta.ctaExploreLabel
  const pageHref = L(isHelp ? '/embark/help/' : productMeta.guidesHref)
  const feedHref = resolvedFeedPathForLocale(locale)

  const breadcrumbJsonLd = {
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
        name: productMeta.shortName,
        item: `${siteUrl}${L(productMeta.productHref)}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: isHelp ? t('docsHelp') : t('docsGuides'),
        item: `${siteUrl}${pageHref}`,
      },
    ],
  }

  return (
    <UnifiedShell motion={false} access={productMeta.contactHref}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <section className="u-chapter u-chapter--first" aria-labelledby="doc-index-title">
        <div className="unified-wrap u-grid doc-index-hero">
          <div className="doc-index-head">
            <nav className="doc-crumbs" aria-label={t('docsBreadcrumb')}>
              <ol>
                <li><Link href={L('/')}>Portlink</Link></li>
                <li><Link href={L(productMeta.productHref)}>{productMeta.shortName}</Link></li>
                <li aria-current="page">{isHelp ? t('docsHelp') : t('docsGuides')}</li>
              </ol>
            </nav>
            <h1 id="doc-index-title" lang={productEn}>{indexTitle}</h1>
            <p className="lead" lang={productEn}>{indexLead}</p>
            <nav className="doc-switcher" aria-label={isEmbark ? t('docsDocumentation') : `${productMeta.label} resources`}>
              {isEmbark ? (
                <>
                  <Link href={L('/embark/help/')} aria-current={isHelp ? 'page' : undefined}>{t('docsHelpCenter')}</Link>
                  <Link href={L('/embark/guides/')} aria-current={!isHelp ? 'page' : undefined}>{t('docsOperatorGuides')}</Link>
                </>
              ) : (
                <Link href={L(productMeta.guidesHref)} aria-current="page" lang={en}>{productMeta.shortName} guides</Link>
              )}
              <Link href={L('/resources/')} lang={en}>All resources</Link>
              <a href={feedHref} lang={en}>RSS feed</a>
            </nav>
            {searchItems.length > 0 ? <DocSearch items={searchItems} /> : null}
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

      {isHelp ? (
        <>
          <section className="u-chapter" aria-labelledby="doc-dir-title">
            <div className="unified-wrap">
              <h2 id="doc-dir-title">{t('docsBrowseByTopic')}</h2>
              <nav className="doc-jump" aria-label={t('docsHelpCategories')}>
                {categories.map((c) => (
                  <a key={c.id} href={`#${c.id}`}>{c.label}</a>
                ))}
              </nav>
              <div className="doc-cat-grid">
                {categories.map((c) => {
                  const items = help.filter((d) => d.category === c.id)
                  const catPhoto = resolveEditorialPhoto(getHelpCategoryMedia(c.id).photo)
                  return (
                    <section key={c.id} id={c.id} className="doc-cat-card" aria-labelledby={`${c.id}-heading`}>
                      <EditorialImage
                        photo={catPhoto}
                        aspect={16 / 9}
                        sizes="(min-width: 1024px) 46vw, 95vw"
                        decorative
                        className="doc-cat-photo"
                      />
                      <div className="doc-cat-card-body">
                        <div className="doc-cat-head">
                          <h3 id={`${c.id}-heading`}>{c.label}</h3>
                          <span className="doc-cat-count">
                            {t('docsArticles', { count: items.length })}
                          </span>
                        </div>
                        <p className="doc-cat-blurb">{c.blurb}</p>
                        <ul className="doc-card-links">
                          {items.map((d) => (
                            <li key={d.href}>
                              <Link href={L(d.href)} lang={d.lang !== locale ? d.lang : undefined}>
                                <span>{d.title}</span>
                                {d.status === 'draft' ? <span className="doc-tag">{t('docsDraft')}</span> : null}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </section>
                  )
                })}
              </div>
            </div>
          </section>

          <section className="u-chapter" data-tone="surface" aria-labelledby="guides-heading">
            <div className="unified-wrap">
              <div className="doc-band-head">
                <h2 id="guides-heading">{t('docsGuidesForOperators')}</h2>
                <Link href={L('/embark/guides/')} className="interactive-link">{t('docsAllOperatorGuides')}</Link>
              </div>
              <GuideCards guides={guides} showKind t={t} locale={locale} />
            </div>
          </section>
        </>
      ) : (
        <section className="u-chapter" aria-labelledby="all-guides-title">
          <div className="unified-wrap">
            <h2 id="all-guides-title" lang={productEn}>{isEmbark ? t('docsOperatorGuides') : `${productMeta.label} guides`}</h2>
            {guides.length > 0 ? (
              <GuideCards guides={guides} t={t} locale={locale} />
            ) : (
              <div className="doc-empty-state" lang={en}>
                <h3>{productMeta.emptyStateTitle}</h3>
                <p>{productMeta.emptyStateBody}</p>
                <div className="doc-cta-actions">
                  <Link href={L('/resources/')} className="commit-action">Browse published resources</Link>
                  <Link href={L(productMeta.productHref)} className="interactive-link">{ctaExplore}</Link>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="u-chapter" data-tone={isHelp ? undefined : 'surface'} aria-labelledby="doc-index-cta">
        <div className="unified-wrap u-grid">
          <div className="doc-cta-inner u-span-8" lang={productEn}>
            <h2 id="doc-index-cta">{ctaTitle}</h2>
            <p>{ctaBody}</p>
            <div className="doc-cta-actions">
              <Link href={L(productMeta.contactHref)} className="commit-action">{ctaBook}</Link>
              <Link href={L(productMeta.productHref)} className="interactive-link">{ctaExplore}</Link>
            </div>
          </div>
        </div>
      </section>
    </UnifiedShell>
  )
}
