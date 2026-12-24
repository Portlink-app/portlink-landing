import type { Metadata } from 'next'
import Link from 'next/link'
import UnifiedShell from '@/components/unified/UnifiedShell'
import Showreel from '@/components/showreel/Showreel'
import HomeCallBridge from '@/components/unified/HomeCallBridge'
import EmbarkDeparturesSurface from '@/components/embark-surfaces/EmbarkDeparturesSurface'
import PlatformDeploymentSurface from '@/components/platform-surfaces/PlatformDeploymentSurface'
import PlatformReadinessSurface from '@/components/platform-surfaces/PlatformReadinessSurface'
import WheelhouseBoardSurface from '@/components/wheelhouse-surfaces/WheelhouseBoardSurface'
import ContextualGallery from '@/components/unified/ContextualGallery'
import CustomerProofSection from '@/components/customers/CustomerProofSection'
import AccessSection from '@/components/sections/AccessSection'
import PlatformExplorer from '@/components/scenes/PlatformExplorer'
import TeamProofSection from '@/components/sections/TeamProofSection'
import ProductMark from '@/components/brand/ProductMark'
import { PRODUCT_MARKS } from '@/lib/brand/product-marks'
import { robotsFor } from '@/lib/routes'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { buildCoreAlternates, ogLocaleFor } from '@/lib/i18n/alternates'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'

const enMeta = getServerTranslator('meta', 'en')

export const metadata: Metadata = {
  title: enMeta('homeTitle'),
  description: enMeta('homeDescription'),
  robots: robotsFor('/'),
  alternates: buildCoreAlternates('/', 'en'),
  openGraph: {
    ...ogDefaults,
    locale: ogLocaleFor('en'),
    url: '/',
    title: enMeta('homeTitle'),
    description: enMeta('homeDescription'),
  },
  twitter: {
    ...twitterDefaults,
    title: enMeta('homeTitle'),
    description: enMeta('homeDescription'),
  },
}

export default function Home() {
  const locale = getActiveLocale()
  const tHome = getServerTranslator('home', locale)
  const lHref = (href: string) => localizeHref(href, locale)

  const suite = [
    {
      product: 'platform',
      cta: tHome('suitePlatformCta'),
      title: tHome('suitePlatformTitle'),
      body: tHome('suitePlatformBody'),
    },
    {
      product: 'embark',
      cta: tHome('suiteEmbarkCta'),
      title: tHome('suiteEmbarkTitle'),
      body: tHome('suiteEmbarkBody'),
    },
    {
      product: 'wheelhouse',
      cta: tHome('suiteWheelhouseCta'),
      title: tHome('suiteWheelhouseTitle'),
      body: tHome('suiteWheelhouseBody'),
    },
  ] as const

  const roles = [
    [tHome('roleCruiseLabel'), lHref('/platform/#cruise'), tHome('roleCruiseBody')],
    [tHome('roleAgentLabel'), lHref('/platform/#agent'), tHome('roleAgentBody')],
    [tHome('roleDmcLabel'), lHref('/platform/#dmc'), tHome('roleDmcBody')],
    [tHome('roleVesselLabel'), lHref('/platform/#vessel'), tHome('roleVesselBody')],
    [tHome('roleTourOperatorLabel'), lHref('/embark/'), tHome('roleTourOperatorBody')],
  ] as const

  const capabilities = [
    tHome('capPortCalls'),
    tHome('capVoyagePlanning'),
    tHome('capPdaToFda'),
    tHome('capDepartures'),
    tHome('capQuayCheckin'),
    tHome('capDirectBookings'),
    tHome('capBoards'),
    tHome('capPipeline'),
  ]

  return <UnifiedShell>
    {/* The showreel (DIRECTION.md, "Company home: the showreel"): the hero card carries the h1, lead and actions in server HTML. */}
    <Showreel />

    <section id="start-here" className="u-router-band" aria-label={tHome('routerAria')}>
      <div className="unified-wrap">
        <div className="u-pair u-pair--even">
          <div className="u-router-card">
            <h2>{tHome('routerMaritimeTitle')}</h2>
            <p>{tHome('routerMaritimeBody')}</p>
            <div className="u-router-links">
              <Link href={lHref('/platform/')} className="interactive-link">{tHome('explorePlatform')}</Link>
              <Link href={lHref('/wheelhouse/')} className="interactive-link">{tHome('exploreWheelhouse')}</Link>
              <a href="#dashboard" className="interactive-link">{tHome('insideThePlatform')}</a>
            </div>
          </div>
          <div className="u-router-card">
            <h2>{tHome('routerOperatorsTitle')}</h2>
            <p>{tHome('routerOperatorsBody')}</p>
            <div className="u-router-links">
              <Link href={lHref('/embark/')} className="interactive-link">{tHome('exploreEmbark')}</Link>
              <Link href={lHref('/embark/for/')} className="interactive-link">{tHome('browse20TourTypes')}</Link>
            </div>
          </div>
        </div>
        {locale === 'en' && <HomeCallBridge />}
      </div>
    </section>

    <section id="suite" className="u-chapter" data-tone="surface" aria-labelledby="suite-title">
      {/* Legacy fragments kept as landing targets: Nav and Footer on neighbouring pages link /#pain ("Problem") and /#ecosystem ("How it connects"). */}
      <span id="pain" aria-hidden="true" />
      <div className="unified-wrap">
        <div className="u-intro">
          <h2 id="suite-title">{tHome('suiteTitle')}</h2>
          <p>{tHome('suiteLead')}</p>
        </div>
        <div className="u-suite">
          {suite.map((product) => (
            <article key={product.product} className="u-suite-row">
              <div className="u-suite-head">
                <div className="u-copy">
                  <p className="u-product-name"><ProductMark product={product.product} size={40} /></p>
                  <h3>{product.title}</h3>
                </div>
                <div className="u-copy">
                  <p>{product.body}</p>
                  <p><Link href={lHref(PRODUCT_MARKS[product.product].href)} className="interactive-link">{product.cta}</Link></p>
                </div>
              </div>
              {product.product === 'embark' ? (
                <figure className="unified-evidence">
                  <EmbarkDeparturesSurface compact />
                  <figcaption>{tHome('suiteEmbarkCaption')}</figcaption>
                </figure>
              ) : product.product === 'platform' ? (
                <figure className="unified-evidence">
                  <PlatformReadinessSurface compact />
                  <figcaption lang="en">Portlink Platform: shared port-call workspace where cruise line, port agent and vessel track readiness, proforma costs and live updates on one record.</figcaption>
                </figure>
              ) : (
                <figure className="unified-evidence">
                  <WheelhouseBoardSurface compact />
                  <figcaption lang="en">Wheelhouse: maritime task board where every card links directly to its port call, voyage, vessel or commercial deal.</figcaption>
                </figure>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>

    {/* Product marquee: decorative repetition of the capability names; the static row reads the same. */}
    <div className="u-marquee" data-ds-scope="brand" data-theme="dark" aria-hidden="true">
      <div className="u-marquee-track">
        {[0, 1].map((copy) => <span key={copy}>{capabilities.map((item, idx) => <span key={`${copy}-${idx}`}>{item}</span>)}</span>)}
      </div>
    </div>

    <section id="roles" className="u-chapter" aria-labelledby="roles-title">
      <div className="unified-wrap">
        <div className="u-intro">
          <h2 id="roles-title">{tHome('rolesTitle')}</h2>
          <p>{tHome('rolesLead')}</p>
        </div>
        <ul className="u-roles">
          {roles.map(([label, href, text]) => <li key={href}><Link href={href}>{label}</Link><p>{text}</p></li>)}
        </ul>
        <div className="u-figures-single">
          <figure className="unified-evidence">
            <PlatformDeploymentSurface compact />
            <figcaption lang="en">Portlink Platform: season deployment matrix tracking berth readiness across every vessel and port call in one schedule.</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <CustomerProofSection />

    <ContextualGallery
      id="in-the-field"
      tone="surface"
      heading={tHome('galleryHeading')}
      lead={tHome('galleryLead')}
      items={[
        {
          id: 'platform-ops-ots',
          role: tHome('galleryItem1Role'),
          caption: tHome('galleryItem1Caption'),
          href: lHref('/platform/#cruise'),
          linkLabel: tHome('galleryItem1Link'),
        },
        {
          id: 'agent-gangway-ots',
          role: tHome('galleryItem2Role'),
          caption: tHome('galleryItem2Caption'),
          href: lHref('/platform/#agent'),
          linkLabel: tHome('galleryItem2Link'),
        },
        {
          id: 'embark-office-ots',
          role: tHome('galleryItem3Role'),
          caption: tHome('galleryItem3Caption'),
          href: lHref('/embark/#dispatch'),
          linkLabel: tHome('galleryItem3Link'),
        },
        {
          id: 'embark-skipper-env',
          role: tHome('galleryItem4Role'),
          caption: tHome('galleryItem4Caption'),
          href: lHref('/embark/for/'),
          linkLabel: tHome('galleryItem4Link'),
        },
      ]}
    />

    <div id="ecosystem">
      <PlatformExplorer />
    </div>

    <div id="company">
      <TeamProofSection />
    </div>

    <AccessSection walkthrough={{ heading: tHome('walkthroughHeading'), description: tHome('walkthroughDesc') }} />
  </UnifiedShell>
}
