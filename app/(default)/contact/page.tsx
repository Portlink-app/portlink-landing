import MotionProvider from '@/components/MotionProvider'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import UnifiedShell from '@/components/unified/UnifiedShell'
import ContactForm from '@/components/contact/ContactForm'
import TeamProofSection from '@/components/sections/TeamProofSection'
import { robotsFor } from '@/lib/routes'
import { buildCoreAlternates, ogLocaleFor } from '@/lib/i18n/alternates'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'

const street = 'Schweigaards gate 15'
const city = '0191 Oslo'
const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${street}, ${city}, Norway`)}`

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
  const nav = getServerTranslator('nav', locale)
  const english = locale === 'en'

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
            <div className="unified-actions">
              <a className="interactive-link" href="#where-we-are">
                {english ? 'Meet us in Oslo' : 'Tollgaarden, Oslo'}
              </a>
            </div>
          </div>
          <div className="u-contact-form" id="contact-form">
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

      <section id="where-we-are" className="u-chapter" data-tone="surface" aria-labelledby="office-title">
        <div className="unified-wrap u-pair u-pair--flip">
          <div className="u-copy">
            <h2 id="office-title">{english ? 'Where we are' : 'Tollgaarden'}</h2>
            <p className="lead">
              {english
                ? "Meet us at Tollgaarden, Oslo's former railway customs house. From Bjørvika, take the Akrobaten footbridge across the tracks."
                : nav('footerEntity')}
            </p>
            <p>
              <strong><bdi>{street}</bdi></strong><br />
              <bdi>{city}{english && ', Norway'}</bdi>
            </p>
            <div className="unified-actions">
              <a className="interactive-link" href={directions} target="_blank" rel="noopener noreferrer">
                {english ? 'Get directions' : 'Google Maps'}
              </a>
              <a className="interactive-link" href="#contact-form">
                {english ? 'Ask about a visit' : nav('contactTeam')}
              </a>
            </div>
          </div>
          <figure className="unified-evidence">
            <picture>
              <source
                type="image/webp"
                srcSet="/contact/tollgaarden-720.webp 720w, /contact/tollgaarden-1280.webp 1280w, /contact/tollgaarden-1920.webp 1920w"
                sizes="(min-width: 1344px) 628px, (min-width: 1024px) calc(50vw - 44px), (min-width: 768px) calc(100vw - 64px), calc(100vw - 40px)"
              />
              <img
                src="/contact/tollgaarden-1280.webp"
                width={1280}
                height={959}
                loading="lazy"
                decoding="async"
                alt={english
                  ? 'The brick facade of Tollgaarden beside the white Akrobaten footbridge to Bjørvika'
                  : 'Tollgaarden, Akrobaten, Bjørvika'}
              />
            </picture>
            <figcaption><bdi>Tollgaarden, Akrobaten &amp; Bjørvika · Magent.no</bdi></figcaption>
          </figure>
        </div>
      </section>

      <TeamProofSection layout="portraits" />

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
