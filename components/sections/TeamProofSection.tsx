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

import { useTranslations } from 'next-intl'
import LocalizedLink from '@/components/i18n/LocalizedLink'
import { useReveal } from '@/hooks/useReveal'
import { everyone } from './team-members'
import styles from './TeamProofSection.module.css'

/** Compact on Home, with larger portraits for visitors planning to meet the team. */
export default function TeamProofSection({ layout = 'compact' }: { layout?: 'compact' | 'portraits' }) {
  const sectionRef = useReveal()
  const t = useTranslations('company')

  const roleLabel = (role: string) => {
    if (role === 'Co-Founder') return t('roleCoFounder')
    if (role === 'Co-Owner & Advisor') return t('roleCoOwnerAdvisor')
    if (role === 'Advisor') return t('roleAdvisor')
    return role
  }

  return (
    <section ref={sectionRef} id="team-proof" className={styles.section}>
      <div className={styles.wrap}>
        <div className={styles.head}>
          <h2 className={`reveal ${styles.title}`}>{t('teamProofTitle')}</h2>
        </div>

        <ul className={`${styles.grid} reveal`} data-layout={layout}>
          {everyone.map((m) => (
            <li key={m.name} className={styles.person}>
              <img src={layout === 'compact' ? m.avatar : m.photo} alt="" width={132} height={132} loading="lazy" decoding="async" className={styles.photo} />
              <div className={styles.bio}>
                <div className={styles.name}>{m.name}</div>
                <div className={styles.role}>{roleLabel(m.role)}</div>
                <p className={styles.short}>{m.short}</p>
              </div>
            </li>
          ))}
        </ul>

        <div id="mission" className={styles.mission}>
          <p className="reveal">
            <strong>{t('teamProofMissionLabel')}</strong> {t('teamProofMissionBody')}
          </p>
          <LocalizedLink href="/team/#mission" className={`reveal ${styles.more}`}>
            {t('teamProofMore')}
          </LocalizedLink>
        </div>
      </div>
    </section>
  )
}
