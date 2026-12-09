import Link from 'next/link'
import ProductSurface from '@/components/product/ProductSurface'
import EditorialImage from '@/components/unified/EditorialImage'
import UnifiedShell from '@/components/unified/UnifiedShell'
import {
  DOC_INDEX_HERO,
  getGuideMedia,
  getHelpCategoryMedia,
  resolveEditorialPhoto,
} from '@/lib/editorial-media'
import {
  docForLocale,
  formatDate,
  guideDocs,
  HELP_CATEGORIES,
  helpDocs,
  loadAll,
  readingMinutes,
  type Doc,
  type DocKind,
} from '@/lib/embark-docs'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'
import { categoryText } from './DocArticle'
import DocSearch, { type DocSearchItem } from './DocSearch'
import './docs.css'

type T = ReturnType<typeof getServerTranslator>

function GuideCards({ guides, showKind = false, t, locale }: { guides: Doc[]; showKind?: boolean; t: T; locale: string }) {
  return (
    <ul className="doc-guide-grid">
      {guides.map((g) => {
        const photo = resolveEditorialPhoto(getGuideMedia(g.slug).photo)
        const minutes = readingMinutes(g.body)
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
                <h3>{g.title}</h3>
                <p>{g.description}</p>
                <span className="doc-guide-meta">
                  {g.status === 'draft' ? `${t('docsDraft')} · ` : ''}
                  {showKind ? `${t('docsGuideKind')} · ` : ''}
                  {t('docsMinRead', { minutes })} · {t('docsUpdated')} {formatDate(g.updated, locale)}
                </span>
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export default function DocIndex({ kind }: { kind: DocKind }) {
  const locale = getActiveLocale()
  const t = getServerTranslator('embark', locale)
  const L = (href: string) => localizeHref(href, locale)
  const help = helpDocs().map((d) => docForLocale(d, locale))
  const guides = guideDocs().map((d) => docForLocale(d, locale))
  const categories = HELP_CATEGORIES.map((c) => ({ ...c, ...categoryText(t, c.id) }))
  const categoryLabels = new Map(categories.map((c) => [c.id, c.label]))
  const searchItems: DocSearchItem[] = loadAll().map((raw) => {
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

  const isHelp = kind === 'help'
  const heroSpec = DOC_INDEX_HERO[kind]
  const heroPhoto = resolveEditorialPhoto(heroSpec.photo)

  return (
    <UnifiedShell motion={false} access="/contact/?product=embark">
      <section className="u-chapter u-chapter--first" aria-labelledby="doc-index-title">
        <div className="unified-wrap u-grid doc-index-hero">
          <div className="doc-index-head">
            <nav className="doc-crumbs" aria-label={t('docsBreadcrumb')}>
              <ol>
                <li><Link href={L('/embark/')}>Embark</Link></li>
                <li aria-current="page">{isHelp ? t('docsHelp') : t('docsGuides')}</li>
              </ol>
            </nav>
            <h1 id="doc-index-title">
              {isHelp ? t('docsIndexHelpTitle') : t('docsIndexGuidesTitle')}
            </h1>
            <p className="lead">
              {isHelp ? t('docsIndexHelpLead') : t('docsIndexGuidesLead')}
            </p>
            <nav className="doc-switcher" aria-label={t('docsDocumentation')}>
              <Link href={L('/embark/help/')} aria-current={isHelp ? 'page' : undefined}>{t('docsHelpCenter')}</Link>
              <Link href={L('/embark/guides/')} aria-current={!isHelp ? 'page' : undefined}>{t('docsOperatorGuides')}</Link>
            </nav>
            <DocSearch items={searchItems} />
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
            <div className="doc-index-surface">
              <ProductSurface surface={heroSpec.surface} compact decorative={false} />
            </div>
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
            <h2 id="all-guides-title">{t('docsOperatorGuides')}</h2>
            <GuideCards guides={guides} t={t} locale={locale} />
          </div>
        </section>
      )}

      <section className="u-chapter" data-tone={isHelp ? undefined : 'surface'} aria-labelledby="doc-index-cta">
        <div className="unified-wrap u-grid">
          <div className="doc-cta-inner u-span-8">
            <h2 id="doc-index-cta">{t('docsCtaTitle')}</h2>
            <p>{t('docsCtaBody')}</p>
            <div className="doc-cta-actions">
              <Link href={L('/contact/?product=embark')} className="commit-action">{t('docsCtaBook')}</Link>
              <Link href={L('/embark/')} className="interactive-link">{t('docsCtaExplore')}</Link>
            </div>
          </div>
        </div>
      </section>
    </UnifiedShell>
  )
}
