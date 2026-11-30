import type { Metadata } from 'next'
import Link from 'next/link'
import DocShell from '@/components/embark-docs/DocShell'
import styles from '@/components/embark-docs/Docs.module.css'
import { guideDocs, HELP_CATEGORIES, helpDocs, indexRobots } from '@/lib/embark-docs'

export function generateMetadata(): Metadata {
  return {
    title: 'Embark help center · Booking and operations software for tour operators',
    description: 'Step-by-step help for running tours, departures, bookings, payments and gift cards in Embark by Portlink.',
    alternates: { canonical: '/embark/help/' },
    robots: indexRobots(helpDocs()),
  }
}

export default function HelpIndex() {
  const docs = helpDocs()
  const guides = guideDocs()
  return (
    <DocShell crumbs={[{ label: 'Embark', href: '/embark/' }, { label: 'Help' }]}>
      <header className={styles.head}>
        <p className={styles.eyebrow}>Embark help center</p>
        <h1>How to run your tours in Embark</h1>
        <p className={styles.lead}>
          Step-by-step help for setting up tours, selling them on your own website, taking payment and running the day on the quay.
          Every page follows the menus and buttons as they appear in Embark.
        </p>
      </header>
      <div className={styles.grid}>
        {HELP_CATEGORIES.map((c) => {
          const items = docs.filter((d) => d.category === c.id)
          return (
            <section key={c.id} id={c.id} className={styles.section} aria-labelledby={`${c.id}-heading`}>
              <h2 id={`${c.id}-heading`}>{c.label}</h2>
              <p>{c.blurb}</p>
              {items.length ? (
                <ul className={styles.list}>
                  {items.map((d) => (
                    <li key={d.href}>
                      <Link href={d.href}>
                        <span className={styles.listTitle}>
                          {d.title}
                          {d.status === 'draft' ? <span className={styles.tag}>Draft</span> : null}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.empty}>Pages for this section are being written.</p>
              )}
            </section>
          )
        })}
      </div>
      {guides.length ? (
        <section className={styles.related} aria-labelledby="guides-heading">
          <h2 id="guides-heading">Guides for tour operators</h2>
          <ul className={styles.list}>
            {guides.map((g) => (
              <li key={g.href}>
                <Link href={g.href}>
                  <span className={styles.listTitle}>{g.title}</span>
                  <span className={styles.listDesc}>{g.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </DocShell>
  )
}
