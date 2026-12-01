import Link from 'next/link'
import EditorialImage from '@/components/unified/EditorialImage'
import UnifiedShell from '@/components/unified/UnifiedShell'
import {
  getGuideMedia,
  getHelpCategoryMedia,
  resolveEditorialPhoto,
} from '@/lib/editorial-media'
import {
  extractHeadings,
  findDoc,
  firstShotSrc,
  formatDate,
  guideDocs,
  HELP_CATEGORIES,
  helpDocs,
  readingMinutes,
  type Doc,
} from '@/lib/embark-docs'
import { ogImage } from '@/lib/metadata'
import { siteUrl } from '@/lib/site'
import DocBody from './DocBody'
import DocToc from './DocToc'
import './docs.css'

type Crumb = { label: string; href?: string }

function SidebarNav({ doc }: { doc: Doc }) {
  const help = helpDocs()
  const guides = guideDocs()

  if (doc.kind === 'help') {
    return (
      <div className="doc-nav-groups">
        {HELP_CATEGORIES.map((c) => {
          const items = help.filter((d) => d.category === c.id)
          return (
            <div key={c.id}>
              <Link href={`/embark/help/#${c.id}`} className="doc-nav-group-title">
                {c.label}
              </Link>
              <ul className="doc-nav-list">
                {items.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} aria-current={item.href === doc.href ? 'page' : undefined}>
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
        <div className="doc-nav-switch">
          <Link href="/embark/guides/" className="interactive-link">Operator guides</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="doc-nav-groups">
      <div>
        <Link href="/embark/guides/" className="doc-nav-group-title">Operator guides</Link>
        <ul className="doc-nav-list">
          {guides.map((item) => (
            <li key={item.href}>
              <Link href={item.href} aria-current={item.href === doc.href ? 'page' : undefined}>
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="doc-nav-switch">
        <Link href="/embark/help/" className="interactive-link">Embark help center</Link>
      </div>
    </div>
  )
}

/** One help page or guide inside the unified shell: 12-col editorial layout, sidebar, TOC, and JSON-LD. */
export default function DocArticle({ doc }: { doc: Doc }) {
  const category = HELP_CATEGORIES.find((c) => c.id === doc.category)
  const crumbs: Crumb[] =
    doc.kind === 'help'
      ? [
          { label: 'Embark', href: '/embark/' },
          { label: 'Help', href: '/embark/help/' },
          { label: category?.label ?? '', href: `/embark/help/#${doc.category}` },
          { label: doc.title },
        ]
      : [
          { label: 'Embark', href: '/embark/' },
          { label: 'Guides', href: '/embark/guides/' },
          { label: doc.title },
        ]
  const related = doc.related.map((r) => findDoc(r)).filter((d): d is Doc => Boolean(d))
  const headings = extractHeadings(doc.body)
  const minutes = readingMinutes(doc.body)
  const guideHeroPhoto = doc.kind === 'guides' ? resolveEditorialPhoto(getGuideMedia(doc.slug).photo) : null
  const helpCategoryPhoto =
    doc.kind === 'help' && doc.category
      ? resolveEditorialPhoto(getHelpCategoryMedia(doc.category).photo)
      : null
  const articleImage = `${siteUrl}${firstShotSrc(doc.body) ?? guideHeroPhoto?.src ?? ogImage}`

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': doc.kind === 'help' ? 'TechArticle' : 'Article',
      headline: doc.title,
      description: doc.description,
      image: articleImage,
      dateModified: doc.updated,
      inLanguage: 'en',
      mainEntityOfPage: `${siteUrl}${doc.href}`,
      author: { '@type': 'Organization', name: 'Portlink AS', url: siteUrl },
      publisher: { '@type': 'Organization', name: 'Portlink AS', url: siteUrl },
      about: { '@type': 'SoftwareApplication', name: 'Embark by Portlink', applicationCategory: 'BusinessApplication' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.label,
        item: `${siteUrl}${c.href ?? doc.href}`,
      })),
    },
  ]

  return (
    <UnifiedShell motion={false} access="/contact/?product=embark">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="u-chapter u-chapter--first" aria-labelledby="doc-title">
        <div className="unified-wrap doc-layout">
          <aside className="doc-sidebar" aria-label={doc.kind === 'help' ? 'Help topics' : 'Operator guides'}>
            <details className="doc-sidebar-mobile">
              <summary>{doc.kind === 'help' ? 'Browse help topics' : 'Browse operator guides'}</summary>
              <SidebarNav doc={doc} />
            </details>
            <nav className="doc-sidebar-desktop" aria-label={doc.kind === 'help' ? 'Help directory' : 'Guides directory'}>
              <SidebarNav doc={doc} />
            </nav>
          </aside>

          <article className="doc-main">
            <nav className="doc-crumbs" aria-label="Breadcrumb">
              <ol>
                {crumbs.map((c, i) => (
                  <li key={`${c.label}-${i}`} aria-current={c.href ? undefined : 'page'}>
                    {c.href ? <Link href={c.href}>{c.label}</Link> : <span>{c.label}</span>}
                  </li>
                ))}
              </ol>
            </nav>

            {doc.status === 'draft' ? (
              <p className="doc-draft">Draft page: hidden from search engines until approved.</p>
            ) : null}

            <header className="doc-article-head">
              <h1 id="doc-title">{doc.title}</h1>
              <p className="lead">{doc.description}</p>
              <p className="doc-meta">
                <span>{minutes} min read</span>
                <span aria-hidden="true">·</span>
                <span>
                  Updated <time dateTime={doc.updated}>{formatDate(doc.updated)}</time>
                </span>
              </p>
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
              <aside className="doc-help-context" aria-label="At a glance">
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
                    {category.label} · {headings.length} {headings.length === 1 ? 'section' : 'sections'}
                  </p>
                  <p className="doc-help-context-blurb">{category.blurb}</p>
                </div>
              </aside>
            ) : null}

            <DocToc headings={headings} variant="mobile" />

            <DocBody source={doc.body} />

            {related.length > 0 ? (
              <section className="doc-related" aria-labelledby="related-heading">
                <h2 id="related-heading">Related</h2>
                <ul className="doc-related-list">
                  {related.map((r) => (
                    <li key={r.href}>
                      <Link href={r.href}>
                        <span className="doc-related-title">{r.title}</span>
                        <span className="doc-related-desc">{r.description}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </article>

          <DocToc headings={headings} variant="desktop" />
        </div>
      </section>

      <section className="u-chapter" data-tone="surface" aria-labelledby="doc-article-cta">
        <div className="unified-wrap doc-layout">
          <div className="doc-cta-inner">
            <h2 id="doc-article-cta">See Embark on your own departures.</h2>
            <p>Walk through your tours, booking widget and payout setup with Portlink&apos;s team.</p>
            <div className="doc-cta-actions">
              <Link href="/contact/?product=embark" className="commit-action">Book a walkthrough</Link>
              <Link href="/embark/" className="interactive-link">Explore Embark</Link>
            </div>
          </div>
        </div>
      </section>
    </UnifiedShell>
  )
}
