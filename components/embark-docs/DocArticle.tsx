import Link from 'next/link'
import { findDoc, formatDate, HELP_CATEGORIES, type Doc } from '@/lib/embark-docs'
import { siteUrl } from '@/lib/site'
import DocBody from './DocBody'
import DocShell, { type Crumb } from './DocShell'
import styles from './Docs.module.css'

/** One help page or guide: head, MDX body, related pages, and Article + BreadcrumbList JSON-LD. */
export default function DocArticle({ doc }: { doc: Doc }) {
  const category = HELP_CATEGORIES.find((c) => c.id === doc.category)
  const crumbs: Crumb[] =
    doc.kind === 'help'
      ? [{ label: 'Embark', href: '/embark/' }, { label: 'Help', href: '/embark/help/' }, { label: category?.label ?? '', href: `/embark/help/#${doc.category}` }, { label: doc.title }]
      : [{ label: 'Embark', href: '/embark/' }, { label: 'Guides', href: '/embark/guides/' }, { label: doc.title }]
  const related = doc.related.map((r) => findDoc(r)).filter((d): d is Doc => Boolean(d))

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': doc.kind === 'help' ? 'TechArticle' : 'Article',
      headline: doc.title,
      description: doc.description,
      dateModified: doc.updated,
      inLanguage: 'en',
      mainEntityOfPage: `${siteUrl}${doc.href}`,
      author: { '@type': 'Organization', name: 'Portlink', url: siteUrl },
      publisher: { '@type': 'Organization', name: 'Portlink', url: siteUrl },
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
    <DocShell crumbs={crumbs} draft={doc.status === 'draft'}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article>
        <header className={styles.head}>
          <p className={styles.eyebrow}>{doc.kind === 'help' ? `Embark help · ${category?.label}` : 'Guide for tour operators'}</p>
          <h1>{doc.title}</h1>
          <p className={styles.lead}>{doc.description}</p>
          <p className={styles.meta}>Updated {formatDate(doc.updated)}</p>
        </header>
        <DocBody source={doc.body} />
      </article>
      {related.length ? (
        <section className={styles.related} aria-labelledby="related-heading">
          <h2 id="related-heading">Related</h2>
          <ul className={styles.list}>
            {related.map((r) => (
              <li key={r.href}>
                <Link href={r.href}>
                  <span className={styles.listTitle}>{r.title}</span>
                  <span className={styles.listDesc}>{r.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </DocShell>
  )
}
