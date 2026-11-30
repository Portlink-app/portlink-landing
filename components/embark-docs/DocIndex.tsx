import Link from 'next/link'
import UnifiedShell from '@/components/unified/UnifiedShell'
import { formatDate, guideDocs, HELP_CATEGORIES, helpDocs, loadAll, type DocKind } from '@/lib/embark-docs'
import DocSearch, { type DocSearchItem } from './DocSearch'
import './docs.css'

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

  return (
    <UnifiedShell motion={false} access="/contact/?product=embark">
      <section className="u-chapter u-chapter--first" aria-labelledby="doc-index-title">
        <div className="unified-wrap u-grid">
          <div className="doc-index-head u-span-8">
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
                  return (
                    <section key={c.id} id={c.id} className="doc-cat-card" aria-labelledby={`${c.id}-heading`}>
                      <h3 id={`${c.id}-heading`}>{c.label}</h3>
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
              <ul className="doc-guide-grid">
                {guides.map((g) => (
                  <li key={g.href}>
                    <Link href={g.href} className="doc-guide-card">
                      <h3>{g.title}</h3>
                      <p>{g.description}</p>
                      <span className="doc-guide-meta">Guide · Updated {formatDate(g.updated)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </>
      ) : (
        <section className="u-chapter" aria-labelledby="all-guides-title">
          <div className="unified-wrap">
            <h2 id="all-guides-title">Operator guides</h2>
            <ul className="doc-guide-grid">
              {guides.map((g) => (
                <li key={g.href}>
                  <Link href={g.href} className="doc-guide-card">
                    <h3>{g.title}</h3>
                    <p>{g.description}</p>
                    <span className="doc-guide-meta">
                      {g.status === 'draft' ? 'Draft · ' : ''}Updated {formatDate(g.updated)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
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
