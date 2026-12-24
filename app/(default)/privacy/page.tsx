import Link from 'next/link'
import UnifiedShell from '@/components/unified/UnifiedShell'
import { TERMS_PATH } from '@/lib/seatrade/config'
import { CONTACT_EMAIL } from '@/lib/site'
import IntelObjection from '@/components/intel/IntelObjection'
import ConsentControls from '@/components/consent/ConsentControls'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'
import { buildCoreAlternates, ogLocaleFor } from '@/lib/i18n/alternates'
import { DEFAULT_LOCALE } from '@/lib/i18n/locales'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'
import '@/components/i18n/i18n.css'

const enMeta = getServerTranslator('meta', 'en')
const title = enMeta('privacyTitle')
const description = enMeta('privacyDescription')

export const metadata = {
  title,
  description,
  alternates: buildCoreAlternates('/privacy/', 'en'),
  robots: robotsFor('/privacy/'),
  openGraph: { ...ogDefaults, locale: ogLocaleFor('en'), title, description, url: '/privacy/' },
  twitter: { ...twitterDefaults, title, description },
}

export default function Privacy() {
  const locale = getActiveLocale()
  const t = getServerTranslator('company', locale)
  const tCommon = getServerTranslator('common', locale)

  return (
    <UnifiedShell access={localizeHref('/#access', locale)}>
      <section className="u-chapter u-chapter--first" aria-labelledby="privacy-title">
        <div className="unified-wrap"><div className="u-prose">
          {locale !== DEFAULT_LOCALE && (
            <aside className="pl-governing-notice" role="note" aria-label={tCommon('governingLanguageTitle')}>
              <p className="pl-governing-notice-title">{tCommon('governingLanguageTitle')}</p>
              <p className="pl-governing-notice-body">{tCommon('governingLanguageBody')}</p>
            </aside>
          )}

          <h1 id="privacy-title">{t('privacyTitle')}</h1>
          <p className="lead">{t('privacyLead')}</p>
          <p>
            <strong>Who is responsible.</strong> Portlink AS, org.nr. 937 347 553, Schweigaards gate 15,
            0191 Oslo, Norway, is the controller for everything described here. Write
            to <a href={`mailto:${CONTACT_EMAIL}`} className="interactive-link">{CONTACT_EMAIL}</a> about
            any of it. You can also complain to the Norwegian Data Protection Authority, Datatilsynet.
          </p>

          <h2 id="access-form">{t('privacySec1Title')}</h2>
          <p>
            The contact and walkthrough form takes your name, work email, company and role, plus the
            operational questions shown for your role, such as fleet size, port calls per year, the tools
            you use today and the ports you work. If you ask for software built for your own operation,
            it asks instead what you need, your timeline and the systems it would have to talk to. There
            is an optional message field. If you set a brand colour in the Your brand panel, that colour
            is sent with the form too.
          </p>
          <p>
            We process these details to answer your request, which is a step you take before any
            agreement with us (GDPR Article 6(1)(b)), and we keep the conversation in our mailbox on the
            basis of our legitimate interest in following up a business enquiry (Article 6(1)(f)). We
            delete it when the conversation has run its course, or at once if you ask.
          </p>
          <p>
            <strong>Your brand panel.</strong> The company name and colour you enter there stay in this
            browser&apos;s local storage for seven days, to show the product examples in your colours
            and to fill in the access form. Nothing is sent anywhere until you submit that form. Reset
            in the panel clears them.
          </p>
          <p>
            <strong>This form stores nothing.</strong> It sends two emails through Resend and keeps no
            database record: one confirmation to you, one notification to us. Your data then lives in our
            mailbox, the same as any email you send us.
          </p>

          <h2>{t('privacySec2Title')}</h2>
          <p>
            The Seatrade Cruise Med 2026 draw closed on 17 October 2026. While it ran, it took your name,
            work email, company, your seven benchmark answers, anything you wrote in the two optional open
            questions shown once your entry was in, and, if you arrived through a colleague&rsquo;s link,
            who invited you. That record is stored on Netlify Blobs and is what ran the draw, produced
            your scorecard and feeds the port call friction benchmark in anonymous aggregate. The
            benchmark itself stays open: a scorecard completed today is stored the same way and, as the
            box on the form says, adds your email to the Portlink newsletter and the follow-up emails;
            there is no draw entry.
          </p>
          <p>
            Agreeing to the Portlink newsletter was a condition of entering the draw, stated before the
            questions began. Your email is added to our Resend audience so we can send it, together with
            the emails described in the <Link href={TERMS_PATH} className="interactive-link">archived draw terms</Link>.
            The newsletter has no end date and every message carries an unsubscribe link. We keep the
            draw records until the prize has been delivered and any dispute window has passed, then
            delete what the benchmark does not need.
          </p>

          <h2>{t('privacySec3Title')}</h2>
          <p>
            The draw had a public leaderboard. It showed <strong>first name, company and number of
            entries</strong>, never an email address, an email domain or a benchmark score, and people who
            had unsubscribed were not listed at all. Ask us and we will take you off it.
          </p>
          <h2 id="questionnaire">The Grieg Connect questionnaire</h2>
          <p>
            The page we share with Grieg Connect has a
            form with free-text answers and your name and role. Sending it emails the answers to Portlink
            through Resend and keeps one copy in a Netlify Blobs store so that nothing is lost if the
            email is. We use the answers only for that conversation and delete them when it is over.
          </p>

          <h2>{t('privacySec4Title')}</h2>
          <p>
            With Analytics switched on (or Accept all), we use Google Analytics from Google Ireland
            Limited, whose data can also be processed by Google LLC in the United States. It counts visits
            and shows which pages are read, for how long, and how people found the site. Google receives
            your IP address and browser and device details, and stores cookies whose names start
            with <code>_ga</code>, kept for up to 13 months. We have switched off Google signals, ad
            personalisation and every optional data-sharing setting, and we do not use it for
            advertising. Google acts as our processor under its data processing terms.
          </p>

          <h2>{t('privacySec5Title')}</h2>
          <p>
            To learn which organisations are interested in Portlink, we record visits at company level.
            When a page loads, our own server looks up who owns the network the visit comes from, the
            same way an email server checks where a message came from. For that lookup the address is
            shortened to its network part (the last block removed) and sent to public internet registries:
            RIPE NCC in the Netherlands, the regional registry for that network, and PeeringDB. We keep
            the organisation&rsquo;s name and domain, your country and city, the pages you read, how far
            you scrolled, the time spent, and where you came from. We never store your IP address, and
            nothing is saved in your browser for this.
          </p>
          <p>
            Visits from home broadband, mobile networks, VPNs and cloud services show only as that
            provider and are not treated as a company. We keep these records for up to 13 months. Our
            basis is legitimate interest: knowing which businesses look at a business-to-business
            product, without identifying you personally. If your browser sends Global Privacy Control,
            or you object below, nothing is recorded at all.
          </p>
          <IntelObjection />

          <h2>{t('privacySec6Title')}</h2>
          <p>
            If you switch on Remember me (or Accept all), we set one cookie of our own, <code>pl_vid</code>,
            for up to 13 months. It links your visits to each other, and to you by name if you send us
            the contact form or open a link we emailed you personally. That lets our follow-up be about
            what you actually read. It stays with Portlink and is never shared or sold. Switch it off
            here or under Cookie settings and we delete the link to you and every visit recorded under
            that cookie, and the cookie itself.
          </p>
          <p>
            Separately, the links in emails we send you one to one may carry a personal code. Opening
            one tells us that you opened it and which page you landed on, as email click tracking does,
            even without Remember me.
          </p>
          <p>
            Your cookie choices are kept in one cookie of ours, <code>pl_consent</code>, for a year if
            you allow anything and six months if you reject everything. To have anything we recorded
            about you deleted, write to the address below.
          </p>
          <ConsentControls />

          <h2>{t('privacySec7Title')}</h2>
          <p>
            Website hosting is on Netlify (EU/US), and so are the draw records, the company-level visit
            records and the questionnaire copies, each in its own Netlify Blobs store. Email is sent
            through Resend in their EU region. Every request to this site passes through Cloudflare, which
            serves the pages, filters abusive traffic and, for that, sees your IP address and request
            details for as long as it needs them to do so; we do not use its analytics. We do not sell
            anything to anyone, and we do not share your details with other participants beyond the first
            name and company on the standings described above.
          </p>

          <h2>{t('privacySec8Title')}</h2>
          <p>
            Write to <a href={`mailto:${CONTACT_EMAIL}`} className="interactive-link">{CONTACT_EMAIL}</a> and
            say what you want: off the mailing list, off the standings, your draw record deleted, or
            everything we hold about you deleted. We will confirm when it is done.
          </p>

          <p className="u-prose-note">{t('privacyQuestionsNote')}</p>
        </div></div>
      </section>
    </UnifiedShell>
  )
}
