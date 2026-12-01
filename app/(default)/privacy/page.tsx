import Link from 'next/link'
import UnifiedShell from '@/components/unified/UnifiedShell'
import { ADMIN_EMAIL, TERMS_PATH } from '@/lib/seatrade/config'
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

          <h2>{t('privacySec1Title')}</h2>
          <p>
            The access form takes your name, work email, company and role, plus the operational questions
            shown for your role, such as fleet size, port calls per year, the tools you use today and the
            ports you work. There is an optional message field. If you set a brand colour in the
            Your brand panel, that colour is sent with the form too.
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
            The draw takes your name, work email, company, your seven benchmark answers, anything you write
            in the two optional open questions we show once your entry is in, and, if you arrived through a
            colleague&rsquo;s link, who invited you. That record is stored on Netlify Blobs and is
            what runs the draw, produces your scorecard and feeds the live benchmark in anonymous aggregate.
            Confirming your work email is what activates an entry.
          </p>
          <p>
            Agreeing to the Portlink newsletter is a condition of entering the draw, and it is stated before
            the questions begin. Your email is added to our Resend audience so we can send it, together with
            the emails described in the <Link href={TERMS_PATH} className="interactive-link">draw terms</Link>.
            The newsletter has no end date, every message carries an unsubscribe link, and unsubscribing does
            not withdraw your entry.
          </p>

          <h2>{t('privacySec3Title')}</h2>
          <p>
            The draw has a public leaderboard. It shows <strong>first name, company and number of
            entries</strong>. It never shows an email address, an email domain or your benchmark score, and
            people who have unsubscribed are not listed at all. Ask us and we will take you off the board
            while keeping your entries.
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
            Website hosting and the draw records are on Netlify. Email is sent through Resend in their EU
            region. We do not sell anything to anyone, and we do not share your details with other
            participants beyond the first name and company on the standings above.
          </p>

          <h2>{t('privacySec8Title')}</h2>
          <p>
            Write to <a href={`mailto:${ADMIN_EMAIL}`} className="interactive-link">{ADMIN_EMAIL}</a> and
            say what you want: off the mailing list, off the standings, out of the draw, or deleted entirely.
            Deleting your record removes your entries too, which is the one trade-off worth knowing before
            you ask. We will confirm when it is done.
          </p>

          <p className="u-prose-note">{t('privacyQuestionsNote')}</p>
        </div></div>
      </section>
    </UnifiedShell>
  )
}
