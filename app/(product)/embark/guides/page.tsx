import type { Metadata } from 'next'
import Link from 'next/link'
import DocShell from '@/components/embark-docs/DocShell'
import styles from '@/components/embark-docs/Docs.module.css'
import { guideDocs, indexRobots } from '@/lib/embark-docs'

export function generateMetadata(): Metadata {
  return {
    title: 'Guides for tour and boat operators · Embark',
    description: 'Practical guides for small tour and boat operators: cruise passengers, no-shows, overbooking, gift cards and direct bookings.',
    alternates: { canonical: '/embark/guides/' },
    robots: indexRobots(guideDocs()),
  }
}

export default function GuidesIndex() {
  const guides = guideDocs()
  return (
    <DocShell crumbs={[{ label: 'Embark', href: '/embark/' }, { label: 'Guides' }]}>
      <header className={styles.head}>
        <p className={styles.eyebrow}>Guides for tour operators</p>
        <h1>Running a small tour or boat business</h1>
        <p className={styles.lead}>
          Practical guides on the problems small operators actually have: selling to cruise passengers, no-shows, full boats and selling direct.
          For how to do something in Embark, see the <Link href="/embark/help/">help center</Link>.
        </p>
      </header>
      <ul className={styles.list}>
        {guides.map((g) => (
          <li key={g.href}>
            <Link href={g.href}>
              <span className={styles.listTitle}>
                {g.title}
                {g.status === 'draft' ? <span className={styles.tag}>Draft</span> : null}
              </span>
              <span className={styles.listDesc}>{g.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </DocShell>
  )
}
