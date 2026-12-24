import Link from 'next/link'
import EditorialImage from '@/components/unified/EditorialImage'
import UnifiedShell from '@/components/unified/UnifiedShell'
import {
  getGuideMedia,
  getHelpCategoryMedia,
  resolveEditorialPhoto,
} from '@/lib/editorial-media'
import {
  articleImage,
  docForLocale,
  EDITORIAL_AUTHORS,
  extractHeadings,
  findDoc,
  formatDate,
  HELP_CATEGORIES,
  helpDocs,
  PRODUCT_GUIDE_META,
  productGuideDocs,
  readingMinutes,
  RESOURCE_TOPICS,
  type Doc,
} from '@/lib/guides'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'
import { siteUrl } from '@/lib/site'
import DocBody from './DocBody'
import DocToc from './DocToc'
import './docs.css'

type Crumb = { label: string; href?: string }
type T = ReturnType<typeof getServerTranslator>

/** Help category label and blurb in the reader's language (messages: embark.docsCat*). */
export function categoryText(t: T, id: string): { label: string; blurb: string } {
  const key = id.replace(/(^|-)([a-z])/g, (_, __, c: string) => c.toUpperCase())
  return { label: t(`docsCat${key}Label`), blurb: t(`docsCat${key}Blurb`) }
}

function SidebarNav({ doc, t, locale }: { doc: Doc; t: T; locale: ReturnType<typeof getActiveLocale> }) {
  const help = helpDocs().map((d) => docForLocale(d, locale))
  const guides = productGuideDocs(doc.product).map((d) => docForLocale(d, locale))
  const productMeta = PRODUCT_GUIDE_META[doc.product]
  const L = (href: string) => localizeHref(href, locale)
  /* English-only chrome inside a translated page is marked as English (WCAG 3.1.2). */
  const en = locale === 'en' ? undefined : 'en'

  if (doc.kind === 'help') {
    return (
      <div className="doc-nav-groups">
        {HELP_CATEGORIES.map((c) => {
          const items = help.filter((d) => d.category === c.id)
          return (
            <div key={c.id}>
              <Link href={L(`/embark/help/#${c.id}`)} className="doc-nav-group-title">
                {categoryText(t, c.id).label}
              </Link>
              <ul className="doc-nav-list">
                {items.map((item) => (
                  <li key={item.href}>
                    <Link href={L(item.href)} aria-current={item.href === doc.href ? 'page' : undefined}>
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
        <div className="doc-nav-switch">
          <Link href={L('/embark/guides/')} className="interactive-link">{t('docsOperatorGuides')}</Link>
          <Link href={L('/resources/')} className="interactive-link" lang={en}>All resources</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="doc-nav-groups">
      <div>
        <Link href={L(productMeta.guidesHref)} className="doc-nav-group-title" lang={doc.product === 'embark' ? undefined : en}>
          {doc.product === 'embark' ? t('docsOperatorGuides') : `${productMeta.label} guides`}
        </Link>
        <ul className="doc-nav-list">
          {guides.map((item) => (
            <li key={item.href}>
              <Link href={L(item.href)} aria-current={item.href === doc.href ? 'page' : undefined}>
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="doc-nav-switch">
        <Link href={L('/resources/')} className="interactive-link" lang={en}>All resources</Link>
        {doc.product === 'embark' ? (
          <Link href={L('/embark/help/')} className="interactive-link">{t('docsEmbarkHelpCenter')}</Link>
        ) : (
          <Link href={L(productMeta.productHref)} className="interactive-link" lang={en}>{productMeta.ctaExploreLabel}</Link>
        )}
      </div>
    </div>
  )
}

/** One help page or guide inside the unified shell: 12-col editorial layout, sidebar, TOC, and JSON-LD. */
export default function DocArticle({ doc }: { doc: Doc }) {
  const locale = getActiveLocale()
  const t = getServerTranslator('embark', locale)
  const L = (href: string) => localizeHref(href, locale)
  const productMeta = PRODUCT_GUIDE_META[doc.product]
  const topic = RESOURCE_TOPICS[doc.topic]
  const author = EDITORIAL_AUTHORS[doc.author]
  const found = HELP_CATEGORIES.find((c) => c.id === doc.category)
  const category = found ? { ...found, ...categoryText(t, found.id) } : undefined
  const crumbs: Crumb[] =
    doc.kind === 'help'
      ? [
          { label: 'Portlink', href: L('/') },
          { label: 'Embark', href: L('/embark/') },
          { label: t('docsHelp'), href: L('/embark/help/') },
          { label: category?.label ?? '', href: L(`/embark/help/#${doc.category}`) },
          { label: doc.title },
        ]
      : [
          { label: 'Portlink', href: L('/') },
          { label: productMeta.shortName, href: L(productMeta.productHref) },
          { label: t('docsGuides'), href: L(productMeta.guidesHref) },
          { label: doc.title },
        ]
  const pageHref = L(doc.href)
  /** A /<locale>/ page without a verified translation shows English (and is noindex, follow). */
  const englishFallback = locale !== 'en' && doc.lang === 'en'
  const related = doc.related
    .map((r) => findDoc(r))
    .filter((d): d is Doc => Boolean(d))
    .map((d) => docForLocale(d, locale))
  const headings = extractHeadings(doc.body)
  const tocLabels = {
    label: t('docsOnThisPage'),
    summary: t('docsOnThisPageCount', { count: headings.length }),
    locale,
  }
  const minutes = readingMinutes(doc.body)
  const guideHeroPhoto = doc.kind === 'guides' ? resolveEditorialPhoto(getGuideMedia(doc.slug, doc.product).photo) : null
  const helpCategoryPhoto =
    doc.kind === 'help' && doc.category
      ? resolveEditorialPhoto(getHelpCategoryMedia(doc.category).photo)
      : null
  /* The same file the page's og:image names (lib/guides.ts articleImage), so the card and the JSON-LD agree. */
  const image = `${siteUrl}${articleImage(doc).url}`
  const hasDistinctUpdate = doc.updated !== doc.published

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': doc.kind === 'help' ? 'TechArticle' : 'Article',
      headline: doc.title,
      description: doc.description,
      image,
      datePublished: doc.published,
      dateModified: doc.updated,
      inLanguage: doc.lang,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': `${siteUrl}${pageHref}`,
      },
      author: {
        '@type': 'Organization',
        name: author.name,
        url: `${siteUrl}${author.href}`,
      },
      publisher: {
        '@type': 'Organization',
        name: 'Portlink AS',
        url: siteUrl,
        logo: {
          '@type': 'ImageObject',
          url: `${siteUrl}/icon-512.png`,
        },
      },
      about: {
        '@type': 'SoftwareApplication',
        name: productMeta.softwareName,
        applicationCategory: 'BusinessApplication',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      /* A crumb whose target is a fragment (the help category on /embark/help/#id) is a visible
         shortcut, not a page, so it stays out of the structured trail. */
      itemListElement: crumbs.filter((c) => !c.href?.includes('#')).map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.label,
        item: `${siteUrl}${c.href ?? pageHref}`,
      })),
    },
  ]

  const ctaTitle = doc.product === 'embark' ? t('docsCtaTitle') : productMeta.ctaTitle
  const ctaBody = doc.product === 'embark' ? t('docsCtaBody') : productMeta.ctaBody
  const ctaBook = doc.product === 'embark' ? t('docsCtaBook') : productMeta.ctaBookLabel
  const ctaExplore = doc.product === 'embark' ? t('docsCtaExplore') : productMeta.ctaExploreLabel
  /* Platform and Wheelhouse CTA copy and nav labels exist in English only; mark them inside a translated page. */
  const en = locale === 'en' ? undefined : 'en'

  return (
    <UnifiedShell motion={false} access={productMeta.contactHref}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="u-chapter u-chapter--first" aria-labelledby="doc-title">
        <div className="unified-wrap doc-layout">
          <aside className="doc-sidebar" aria-label={doc.kind === 'help' ? t('docsHelpTopics') : t('docsOperatorGuides')}>
            <nav className="doc-sidebar-mobile-nav" aria-label={doc.kind === 'help' ? t('docsHelpDirectory') : t('docsGuidesDirectory')}>
              <details className="doc-sidebar-mobile">
                <summary>{doc.kind === 'help' ? t('docsBrowseHelpTopics') : t('docsBrowseOperatorGuides')}</summary>
                <SidebarNav doc={doc} t={t} locale={locale} />
              </details>
            </nav>
            <nav className="doc-sidebar-desktop" aria-label={doc.kind === 'help' ? t('docsHelpDirectory') : t('docsGuidesDirectory')}>
              <SidebarNav doc={doc} t={t} locale={locale} />
            </nav>
          </aside>

          <article className="doc-main" lang={doc.lang !== locale ? doc.lang : undefined}>
            <nav className="doc-crumbs" aria-label={t('docsBreadcrumb')} lang={doc.lang !== locale ? locale : undefined}>
              <ol>
                {crumbs.map((c, i) => (
                  <li key={`${c.label}-${i}`} aria-current={c.href ? undefined : 'page'}>
                    {c.href ? <Link href={c.href}>{c.label}</Link> : <span>{c.label}</span>}
                  </li>
                ))}
              </ol>
            </nav>

            {doc.status === 'draft' ? (
              <p className="doc-draft" lang={doc.lang !== locale ? locale : undefined}>{t('docsDraftBanner')}</p>
            ) : null}

            {englishFallback ? (
              <p className="doc-draft" lang={locale}>{t('docsEnglishFallback')}</p>
            ) : null}

            <header className="doc-article-head">
              <h1 id="doc-title">{doc.title}</h1>
              <p className="lead">{doc.description}</p>
              <div className="doc-meta">
                <span lang="en">
                  By <Link href={L(author.href)} className="doc-meta-link">{author.name}</Link>
                </span>
                <span aria-hidden="true">·</span>
                <span lang={locale}>{t('docsMinRead', { minutes })}</span>
                <span aria-hidden="true">·</span>
                <span>
                  <span lang="en">Published</span>{' '}
                  <time dateTime={doc.published} lang={locale}>{formatDate(doc.published, locale)}</time>
                </span>
                {hasDistinctUpdate ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span lang={locale}>
                      {t('docsUpdated')} <time dateTime={doc.updated}>{formatDate(doc.updated, locale)}</time>
                    </span>
                  </>
                ) : null}
                {doc.kind === 'guides' ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <Link href={L(topic.href)} className="doc-meta-link" lang="en">{topic.label}</Link>
                  </>
                ) : null}
              </div>
            </header>

            {guideHeroPhoto ? (
              <figure className="doc-hero-figure">
                <EditorialImage
                  photo={guideHeroPhoto}
                  aspect={3 / 2}
                  sizes="(min-width: 1280px) 680px, (min-width: 1024px) 65vw, 95vw"
                  eager
                  className="doc-hero-photo"
                />
                <figcaption>{guideHeroPhoto.caption}</figcaption>
              </figure>
            ) : null}

            {helpCategoryPhoto && category ? (
              <aside className="doc-help-context" aria-label={t('docsAtAGlance')}>
                <EditorialImage
                  photo={helpCategoryPhoto}
                  aspect={3 / 2}
                  sizes="160px"
                  eager
                  decorative
                  className="doc-help-context-thumb"
                />
                <div className="doc-help-context-body">
                  <p className="doc-help-context-label">
                    {category.label} · {t('docsSections', { count: headings.length })}
                  </p>
                  <p className="doc-help-context-blurb">{category.blurb}</p>
                </div>
              </aside>
            ) : null}

            <DocToc headings={headings} variant="mobile" contentLang={doc.lang} {...tocLabels} />

            <DocBody source={doc.body} />

            {related.length > 0 ? (
              <section className="doc-related" aria-labelledby="related-heading">
                <h2 id="related-heading">{t('docsRelated')}</h2>
                <ul className="doc-related-list">
                  {related.map((r) => (
                    <li key={r.href}>
                      <Link href={L(r.href)}>
                        <span className="doc-related-title">{r.title}</span>
                        <span className="doc-related-desc">{r.description}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </article>

          <DocToc headings={headings} variant="desktop" contentLang={doc.lang} {...tocLabels} />
        </div>
      </section>

      <section className="u-chapter" data-tone="surface" aria-labelledby="doc-article-cta">
        <div className="unified-wrap doc-layout">
          <div className="doc-cta-inner" lang={doc.product === 'embark' ? undefined : en}>
            <h2 id="doc-article-cta">{ctaTitle}</h2>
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
