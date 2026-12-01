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
  formatDate,
  guideDocs,
  HELP_CATEGORIES,
  helpDocs,
  loadAll,
  readingMinutes,
  type Doc,
  type DocKind,
} from '@/lib/embark-docs'
import DocSearch, { type DocSearchItem } from './DocSearch'
import './docs.css'

function GuideCards({ guides, showKind = false }: { guides: Doc[]; showKind?: boolean }) {
  return (
    <ul className="doc-guide-grid">
      {guides.map((g) => {
        const photo = resolveEditorialPhoto(getGuideMedia(g.slug).photo)
        const minutes = readingMinutes(g.body)
        return (
          <li key={g.href}>
            <Link href={g.href} className="doc-guide-card">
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
                  {g.status === 'draft' ? 'Draft · ' : ''}
                  {showKind ? 'Guide · ' : ''}
                  {minutes} min read · Updated {formatDate(g.updated)}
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
  const help = helpDocs()
  const guides = guideDocs()
  const categoryLabels = new Map(HELP_CATEGORIES.map((c) => [c.id, c.label]))
  const searchItems: DocSearchItem[] = loadAll().map((d) => ({
    href: d.href,
    title: d.title,
    description: d.description,
    kind: d.kind,
    categoryLabel: d.kind === 'help' ? categoryLabels.get(d.category ?? '') ?? 'Help' : 'Guide',
    keyword: d.keyword,
  }))

  const isHelp = kind === 'help'
  const heroSpec = DOC_INDEX_HERO[kind]
  const heroPhoto = resolveEditorialPhoto(heroSpec.photo)

  return (
    <UnifiedShell motion={false} access="/contact/?product=embark">
      <section className="u-chapter u-chapter--first" aria-labelledby="doc-index-title">
        <div className="unified-wrap u-grid doc-index-hero">
          <div className="doc-index-head">
            <nav className="doc-crumbs" aria-label="Breadcrumb">
              <ol>
                <li><Link href="/embark/">Embark</Link></li>
                <li aria-current="page">{isHelp ? 'Help' : 'Guides'}</li>
              </ol>
            </nav>
            <h1 id="doc-index-title">
              {isHelp ? 'How to run your tours in Embark' : 'Running a small tour or boat business'}
            </h1>
            <p className="lead">
              {isHelp
                ? 'Step-by-step help for setting up tours, selling them on your own website, taking payment and running the day on the quay. Every page follows the menus and buttons as they appear in Embark.'
                : 'Practical guides on selling to cruise passengers, cutting no-shows, keeping boats within seat limits and taking direct bookings.'}
            </p>
            <nav className="doc-switcher" aria-label="Embark documentation">
              <Link href="/embark/help/" aria-current={isHelp ? 'page' : undefined}>Help center</Link>
              <Link href="/embark/guides/" aria-current={!isHelp ? 'page' : undefined}>Operator guides</Link>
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
              <h2 id="doc-dir-title">Browse by topic</h2>
              <nav className="doc-jump" aria-label="Help categories">
                {HELP_CATEGORIES.map((c) => (
                  <a key={c.id} href={`#${c.id}`}>{c.label}</a>
                ))}
              </nav>
              <div className="doc-cat-grid">
                {HELP_CATEGORIES.map((c) => {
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
                            {items.length} {items.length === 1 ? 'article' : 'articles'}
                          </span>
                        </div>
                        <p className="doc-cat-blurb">{c.blurb}</p>
                        <ul className="doc-card-links">
                          {items.map((d) => (
                            <li key={d.href}>
                              <Link href={d.href}>
                                <span>{d.title}</span>
                                {d.status === 'draft' ? <span className="doc-tag">Draft</span> : null}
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
                <h2 id="guides-heading">Guides for tour operators</h2>
                <Link href="/embark/guides/" className="interactive-link">All operator guides</Link>
              </div>
              <GuideCards guides={guides} showKind />
            </div>
          </section>
        </>
      ) : (
        <section className="u-chapter" aria-labelledby="all-guides-title">
          <div className="unified-wrap">
            <h2 id="all-guides-title">Operator guides</h2>
            <GuideCards guides={guides} />
          </div>
        </section>
      )}

      <section className="u-chapter" data-tone={isHelp ? undefined : 'surface'} aria-labelledby="doc-index-cta">
        <div className="unified-wrap u-grid">
          <div className="doc-cta-inner u-span-8">
            <h2 id="doc-index-cta">See Embark on your own departures.</h2>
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
