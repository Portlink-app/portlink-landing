import MotionProvider from '@/components/MotionProvider'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import UnifiedShell from '@/components/unified/UnifiedShell'
import ContactForm from '@/components/contact/ContactForm'
import TeamProofSection from '@/components/sections/TeamProofSection'
import { robotsFor } from '@/lib/routes'
import { buildCoreAlternates, ogLocaleFor } from '@/lib/i18n/alternates'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'

const enMeta = getServerTranslator('meta', 'en')
const title = enMeta('contactTitle')
const description = enMeta('contactDescription')

export const metadata = {
  title,
  description,
  alternates: buildCoreAlternates('/contact/', 'en'),
  robots: robotsFor('/contact/'),
  openGraph: { ...ogDefaults, locale: ogLocaleFor('en'), title, description, url: '/contact/' },
  twitter: { ...twitterDefaults, title, description },
}

export default function ContactPage() {
  const locale = getActiveLocale()
  const t = getServerTranslator('company', locale)

  const promises = [
    { lead: t('promise1Lead'), body: t('promise1Body') },
    { lead: t('promise2Lead'), body: t('promise2Body') },
    { lead: t('promise3Lead'), body: t('promise3Body') },
  ]

  return (
    <UnifiedShell access={localizeHref('/#access', locale)}>
      <section id="contact" className="u-chapter u-chapter--first" aria-labelledby="contact-title">
        <div className="unified-wrap u-contact">
          <div className="u-contact-head">
            <h1 id="contact-title">{t('contactTitle')}</h1>
            <p className="lead">{t('contactLead')}</p>
          </div>
          <div className="u-contact-form">
            <MotionProvider><ContactForm intent="pilot" readProductQuery /></MotionProvider>
          </div>
          <ol className="u-contact-promises">
            {promises.map((item, i) => (
              <li key={i}>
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
            <h2 id="not-do-title">{t('notDoTitle')}</h2>
            <ul className="u-points">
              <li><span>{t('notDo1')}</span></li>
              <li><span>{t('notDo2')}</span></li>
              <li><span>{t('notDo3')}</span></li>
            </ul>
          </div>
        </div>
      </section>
    </UnifiedShell>
  )
}
