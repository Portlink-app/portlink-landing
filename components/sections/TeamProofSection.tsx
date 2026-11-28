'use client'

/**
 * The proof strip: who is actually building this, one line each, just before the page asks.
 *
 * It is the replacement for the press-logo row a funded consumer app would put here (Flighty's is
 * the reference). We have no press logos and inventing social proof is worse than having none, so
 * the proof on offer is the only kind that is true: the people, and what they did before this. It
 * sits directly above the access form because that is where a reader decides whether to hand over
 * an email address, and "who are these people" is the question they are asking at that moment.
 *
 * ⛔ IT PRINTS NO FIGURE THAT IS NOT ALREADY ON /team. Both numbers here, sixteen years and a
 * decade, come from the people's own CVs through `team-members.ts`, which is the single source the
 * full team page also renders. A strip with its own copy of the facts is a strip that will
 * eventually disagree with the page it links to.
 */

import Link from 'next/link'
import { useReveal } from '@/hooks/useReveal'
import { everyone } from './team-members'
import styles from './TeamProofSection.module.css'

/** `kicker` adds the label above the heading: /contact keeps it, the unified home has none. */
export default function TeamProofSection({ kicker = false }: { kicker?: boolean }) {
  const sectionRef = useReveal()

  return (
    <section ref={sectionRef} id="team-proof" className={styles.section}>
      <div className={styles.wrap}>
        <div className={styles.head}>
          {kicker && (
            <span
              className="reveal"
              style={{
                display: 'inline-block',
                fontSize: '13px',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: 'var(--ds-text-3)',
                fontWeight: 600,
              }}
            >
              Who is building it
            </span>
          )}
          <h2 className={`reveal ${styles.title}${kicker ? ` ${styles.kicked}` : ''}`}>Built by people who know the work.</h2>
        </div>

        <ul className={`${styles.grid} reveal`}>
          {everyone.map((m) => (
            <li key={m.name} className={styles.person}>
              <img src={m.photo} alt="" width={132} height={132} loading="lazy" decoding="async" className={styles.photo} />
              <div className={styles.bio}>
                <div className={styles.name}>{m.name}</div>
                <div className={styles.role}>{m.role}</div>
                <p className={styles.short}>{m.short}</p>
              </div>
            </li>
          ))}
        </ul>

        <div id="mission" className={styles.mission}>
          <p className="reveal">
            <strong>Our mission &amp; ethos:</strong> give every organisation in a port call and shore operation one shared, accountable record, where software prepares the facts and operators own every commitment.
          </p>
          <Link href="/team/#mission" className={`reveal ${styles.more}`}>
            Read more about the team and our ethos
          </Link>
        </div>
      </div>
    </section>
  )
}
