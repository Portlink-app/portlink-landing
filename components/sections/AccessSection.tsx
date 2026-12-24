'use client'

import MotionProvider from '@/components/MotionProvider'

/**
 * The one primary action on the homepage: "Request a walkthrough" (lib/cta.ts; the 01.11.2026 label
 * was "Book a 20-minute demo"). Every walkthrough link on the page (header, hero, footer) lands
 * here, on one mount of the shared contact form.
 *
 * ⛔ `id="access"` IS LOAD-BEARING OUTSIDE THIS REPOSITORY AND CANNOT BE RENAMED. `lib/seatrade/config.ts`
 * builds `PILOT_URL` as `${SITE_URL}/#access`, and that link is in Seatrade mail already delivered
 * to real inboxes. Those messages cannot be edited. `scripts/check-anchors.mjs` fails the build if
 * it disappears.
 *
 * ⛔ `id="pilot"` LIVES HERE TOO, on the pilot terms. The nav, the footer and `PageNav` carry a Pilot
 * row, and the anchor guard requires it. It used to be `TwoDoorsSection`, unmounted in Batch 1.
 *
 * Conversion Batch 1, 01.11.2026 (goal portlink-landing-conversion-2026-11-01).
 * Chose: one action, the demo, on the existing pilot form (intent `pilot`, unchanged payload and
 *   mail), with the pilot terms, the 90-day trial when it is live, and the build enquiry as the
 *   secondary paths beside it.
 * Over: a booking calendar (a new vendor, excluded by the brief), or a new `demo` intent on
 *   /api/access (changes the mail contract, also excluded).
 * Because: October had three wordings for the action and 0 form submissions in 105 visits; one
 *   low-commitment action measured end to end is the test, and the form already reaches a founder.
 * Revisit-if: the founders want demo requests separated from pilot requests in their inbox, which
 *   is a mail-contract change routed through Starboard.
 */

import { ArrowUpRight } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useReveal } from '@/hooks/useReveal'
import ContactForm from '@/components/contact/ContactForm'
import { localizeHref } from '@/lib/i18n/routing'
import { selfServeUrl } from '@/lib/site'
import type { ContactProduct } from '@/lib/access/eligibility'
import type { ApprovedVerticalSlug } from '@/lib/embark-verticals/types'
import styles from './AccessSection.module.css'

/** The pilot's terms. One copy, on one page, in one place (moved here from TwoDoorsSection). */
const pilotTerms = [
  {
    title: 'Shape what gets built',
    body: 'Pilot participants work directly with our team. Your operational reality drives the roadmap, not a feature backlog written by people who have never done a port call.',
  },
  {
    title: 'Pricing agreed up front',
    body: 'Commercial terms for the pilot are agreed before work starts.',
  },
  {
    title: 'Onboarding that actually works',
    body: 'Portlink sets your team up, brings in your existing data and stays with you until the team is running.',
  },
]

export default function AccessSection({
  walkthrough,
  vertical,
  defaultProduct,
}: {
  walkthrough?: { heading: string; description: string }
  vertical?: ApprovedVerticalSlug
  defaultProduct?: ContactProduct
}) {
  const sectionRef = useReveal()
  const locale = useLocale()
  const t = useTranslations('company')

  return (
    <section ref={sectionRef} id="access" className={styles.section} data-walkthrough={walkthrough ? '' : undefined} aria-labelledby="access-title">
      <div className={`unified-wrap ${styles.layout}`}>
        <div className={`reveal ${styles.intro}`}>
          <h2 id="access-title">{walkthrough?.heading ?? t('accessDefaultHeading')}</h2>
          <p>{walkthrough?.description ?? t('accessDefaultDesc')}</p>
        </div>

        <div className={`reveal ${styles.form}`}>
          <MotionProvider>
            <ContactForm
              intent="pilot"
              lockIntent
              walkthrough={!!walkthrough}
              vertical={vertical}
              defaultProduct={defaultProduct}
            />
          </MotionProvider>
        </div>

        <div className={`reveal ${styles.aside}`}>
          <div id="pilot" className={styles.pilot}>
            <h3>{walkthrough ? t('accessPilotHeadingWalkthrough') : t('accessPilotHeadingDefault')}</h3>
            {walkthrough ? <p>{t('accessPilotWalkthroughBody')}</p> : <ol>
              {pilotTerms.map((term) => (
                <li key={term.title}><strong>{term.title}.</strong> {term.body}</li>
              ))}
            </ol>}
            {!walkthrough && selfServeUrl && (
              <a href={`${selfServeUrl}/start`} className={styles.link} data-cta="trial-access">
                {t('accessTrialLink')} <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )}
          </div>
          <p className={styles.build}>
            {defaultProduct === 'embark'
              ? `${t('accessBuildPromptEmbark')} `
              : `${t('accessBuildPromptDefault')} `}
            <a href={localizeHref('/contact/?intent=build', locale)} className={styles.link} data-cta="build-access">
              {t('accessBuildLink')} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </p>
        </div>
      </div>
    </section>
  )
}
