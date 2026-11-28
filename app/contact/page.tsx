import MotionProvider from '@/components/MotionProvider'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import UnifiedShell from '@/components/unified/UnifiedShell'
import ContactForm from '@/components/contact/ContactForm'
import { CONTACT_PROMISES } from '@/lib/contact/promises'
import TeamProofSection from '@/components/sections/TeamProofSection'
import { robotsFor } from '@/lib/routes'

const title = 'Tell us what you need built · Portlink'
const description =
  'Portlink is a software company for the cruise and port industry. Tell us what your port, terminal, agency, line or tour operation needs built, and get a written reply within 48 hours.'

/* Spread, not declared fresh. Next REPLACES openGraph and twitter rather than merging them, so a
   fresh declaration silently drops og:image, og:site_name and summary_large_image, which is what
   /team measurably did before it was fixed. The defaults carry the card; only the headline is this
   page's own. */
export const metadata = {
  title,
  description,
  alternates: { canonical: '/contact/' },
  robots: robotsFor('/contact/'),
  openGraph: { ...ogDefaults, title, description, url: '/contact/' },
  twitter: { ...twitterDefaults, title, description },
}

/**
 * The door. It is the second of the two things David asked for on 17.09.2026: a landing page that
 * says Portlink is a software company for this industry, and a page where anyone in it can say what
 * they need built.
 *
 * ⛔ THE THREE PROMISES BELOW ARE ALL CHECKABLE, AND THAT IS THE POINT. "Within 48 hours" is not a
 * new promise invented for this page: `app/api/access/route.ts` has said it in the confirmation
 * mail since before this page existed, and the same route now says it for this intent too. Do not
 * add a customer, a vessel count, an uptime figure, a certification or a "trusted by" here. The
 * company is new; the people are not, and the proof strip at the bottom is the only proof that is
 * both true and ours.
 *
 * ⛔ DO NOT ADD A "CHECK ANY OF THIS YOURSELF" BLOCK BACK. One stood here from 17.09.2026 to
 * 18.09.2026, asserting three measured things about this site: two authored layouts per product
 * screen, no video at all under reduced motion, and no text below 11 px. All three were true —
 * re-measured on the live domain before the block came off — and that is not why it went.
 * Chose: cut the block.
 * Over: rewording it, shortening it to one sentence, or moving it to /team.
 * Because: the reader here is a port agent or a deployment manager deciding whether to trust us
 *   with software, and two of the three proofs are about authored breakpoints and video requests —
 *   facts about our craft that their business has no stake in. It read as engineers talking to
 *   engineers on the one page written for a buyer, and the same site already shows rather than
 *   claims, in a currency this reader values: seven real product screens and two named people with
 *   checkable histories.
 * Revisit-if: a page appears whose audience IS technical — a build-quality or engineering page —
 *   in which case the sentences are worth having and both gates already read a claim wherever it
 *   is written under app/ or components/.
 * The three gates behind those sentences stayed: `check:scene-layouts`, `check:film-motion` and
 * `check:viz-type`. Each says in its own header why it outlived the sentence it was written for.
 *
 * ⛔ THE FORM COMES BEFORE THE THREE PROMISES IN THE DOM, AND THAT IS DELIBERATE.
 * Chose: promises after the form in source order, lifted above it by `order` at 768 px and up.
 * Over: promises first in source order, which is how they read on a desktop.
 * Because: the gate on this page is that the first answer control clears the fold on a 390 px
 *   screen. Measured on the built page, the headline, the lede and three multi-line promises put
 *   the first control past it. A phone gets the form; a desktop, where the fold is not in question,
 *   gets the brief's reading order.
 * Revisit-if: the promises are ever shortened to one line each, at which point both can be true
 *   without the override.
 *
 * Since fix plan step 5 (findings H7, F6, E5) the page is on the new shell and the grid contract:
 * head and promises on columns 1 to 5, the form on 7 to 12 (the AccessSection pattern), and the
 * promises placed by grid rows rather than `order`, so the source order above still holds.
 */
export default function ContactPage() {
  return (
    <UnifiedShell access="/#access">
      <section id="contact" className="u-chapter u-chapter--first" aria-labelledby="contact-title">
        <div className="unified-wrap u-contact">
          <div className="u-contact-head">
            <h1 id="contact-title">Tell us what you need built.</h1>
            <p className="lead">
              Portlink is a software company for the cruise and port industry. If you run a port, a
              terminal, an agency, a line or a tour operation, and part of your week still runs on
              email and spreadsheets, describe it here. Every request is answered by Portlink&rsquo;s product and operations leads.
            </p>
          </div>
          <div className="u-contact-form">
            {/* `build` selected on arrival: this route is the build door in the site's own
                navigation. The question is still asked, and the pilot option sits directly under it
                for anyone who wants the other door. */}
            <MotionProvider><ContactForm intent="build" /></MotionProvider>
          </div>
          <ol className="u-contact-promises">
            {CONTACT_PROMISES.map((item, i) => (
              <li key={item.lead}>
                <span className="u-step" aria-hidden="true">{i + 1}</span>
                <span><strong>{item.lead}</strong><span>{item.body}</span></span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <TeamProofSection />

      <section id="not-do" className="u-chapter" data-tone="surface" aria-labelledby="not-do-title">
        <div className="unified-wrap">
          <div className="u-intro">
            <h2 id="not-do-title">What we will not do.</h2>
            <ul className="u-points">
              <li><span>We do not take work we cannot do well. If what you need sits outside what we know, we say so in the first reply rather than the third meeting.</span></li>
              <li><span>We do not put you into a sequence. One reply from a person, and nothing after that unless you answer.</span></li>
              <li><span>We name customers only with their permission. Everything on this site is our own product or our own people&rsquo;s history, and all of it is checkable.</span></li>
            </ul>
          </div>
        </div>
      </section>
    </UnifiedShell>
  )
}
