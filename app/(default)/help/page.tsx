import type { Metadata } from 'next'
import Link from 'next/link'
import UnifiedShell from '@/components/unified/UnifiedShell'
import ProductMark from '@/components/brand/ProductMark'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'
import { buildCoreAlternates, ogLocaleFor } from '@/lib/i18n/alternates'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'

const enMeta = getServerTranslator('meta', 'en')
const title = enMeta('helpTitle')
const description = enMeta('helpDescription')

export const metadata: Metadata = {
  title,
  description,
  alternates: buildCoreAlternates('/help/', 'en'),
  robots: robotsFor('/help/'),
  openGraph: { ...ogDefaults, locale: ogLocaleFor('en'), title, description, url: '/help/' },
  twitter: { ...twitterDefaults, title, description },
}

export default function HelpPage() {
  const locale = getActiveLocale()
  const t = getServerTranslator('company', locale)
  const tNav = getServerTranslator('nav', locale)
  const tHome = getServerTranslator('home', locale)
  const lHref = (href: string) => localizeHref(href, locale)

  const embarkQuickLinks = [
    { label: t('helpQuick1'), href: lHref('/embark/help/getting-started/set-up-your-workspace/') },
    { label: t('helpQuick2'), href: lHref('/embark/help/payments/accept-vipps-mobilepay/') },
    { label: t('helpQuick3'), href: lHref('/embark/help/payments/accept-card-payments-with-stripe/') },
    { label: t('helpQuick4'), href: lHref('/embark/help/selling-online/add-the-booking-widget-to-your-website/') },
    { label: t('helpQuick5'), href: lHref('/embark/help/on-tour/check-in-guests-with-qr-tickets/') },
  ] as const

  const maritimeFaqs = [
    { q: t('helpFaq1Q'), a: t('helpFaq1A') },
    { q: t('helpFaq2Q'), a: t('helpFaq2A') },
    { q: t('helpFaq3Q'), a: t('helpFaq3A') },
    { q: t('helpFaq4Q'), a: t('helpFaq4A') },
  ] as const

  return (
    <UnifiedShell access={lHref('/contact/')}>
      <section className="u-chapter u-chapter--first" aria-labelledby="help-title">
        <div className="unified-wrap">
          <div className="u-intro u-intro--stack">
            <h1 id="help-title">{t('helpTitle')}</h1>
            <p className="lead">{t('helpLead')}</p>
          </div>

          <div className="u-pair u-pair--even">
            <article id="embark-help" className="u-help-card" aria-labelledby="embark-help-title">
              <p className="u-product-name"><ProductMark product="embark" size={28} /></p>
              <h3 id="embark-help-title">{tNav('operatorGroup')}</h3>
              <p>{t('helpEmbarkDesc')}</p>
              <ul className="u-help-links">
                <li>
                  <Link href={lHref('/embark/help/')} className="interactive-link">{tNav('embarkHelpCenter')}</Link>
                  <span>{t('helpEmbarkArticlesDesc')}</span>
                </li>
                <li>
                  <Link href={lHref('/embark/guides/')} className="interactive-link">{tNav('operatorGuides')}</Link>
                  <span>{t('helpEmbarkGuidesDesc')}</span>
                </li>
                <li>
                  <Link href={lHref('/embark/for/')} className="interactive-link">{tNav('embarkByTourType')}</Link>
                  <span>{t('helpEmbarkVerticalsDesc')}</span>
                </li>
              </ul>
              <div className="u-help-quick">
                <p className="u-help-subhead">{t('helpPopularSetup')}</p>
                <ul className="u-help-quick-list">
                  {embarkQuickLinks.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="interactive-link">{item.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </article>

            <article id="maritime-help" className="u-help-card" aria-labelledby="maritime-help-title">
              <div className="u-help-marks">
                <ProductMark product="platform" size={28} />
                <ProductMark product="wheelhouse" size={28} />
              </div>
              <h3 id="maritime-help-title">{tNav('maritimeGroup')}</h3>
              <p>{t('helpMaritimeDesc')}</p>
              <ul className="u-help-links">
                <li>
                  <Link href={lHref('/contact/?product=platform')} className="interactive-link">{t('helpContactPlatform')}</Link>
                  <span>{t('helpContactPlatformDesc')}</span>
                </li>
                <li>
                  <Link href={lHref('/contact/?product=wheelhouse')} className="interactive-link">{t('helpContactWheelhouse')}</Link>
                  <span>{t('helpContactWheelhouseDesc')}</span>
                </li>
              </ul>
              <div className="u-help-quick">
                <p className="u-help-subhead">{t('helpRoleOverviews')}</p>
                <ul className="u-help-quick-list">
                  <li><Link href={lHref('/platform/#cruise')} className="interactive-link">{tHome('galleryItem1Link')}</Link></li>
                  <li><Link href={lHref('/platform/#agent')} className="interactive-link">{tHome('galleryItem2Link')}</Link></li>
                  <li><Link href={lHref('/platform/#dmc')} className="interactive-link">{tHome('roleDmcLabel')}</Link></li>
                  <li><Link href={lHref('/wheelhouse/')} className="interactive-link">{t('helpRoleWheelhouse')}</Link></li>
                </ul>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section id="faq" className="u-chapter" data-tone="surface" aria-labelledby="faq-title">
        <div className="unified-wrap">
          <div className="u-intro">
            <h2 id="faq-title">{t('helpFaqTitle')}</h2>
            <p>{t('helpFaqLead')}</p>
          </div>
          <ul className="u-points u-points--cols">
            {maritimeFaqs.map((item) => (
              <li key={item.q}>
                <strong>{item.q}</strong>
                <span>{item.a}</span>
              </li>
            ))}
          </ul>
          <div className="u-next u-next--row">
            <Link href={lHref('/contact/')} className="commit-action u-help-cta">{t('helpTalkCta')}</Link>
            <Link href={lHref('/embark/help/')} className="interactive-link">{t('helpBrowseEmbark')}</Link>
          </div>
        </div>
      </section>
    </UnifiedShell>
  )
}
