/**
 * /embark/ chapters, visual contract 3.5.
 */
import Link from 'next/link'
import { EmbarkCruiseTradeBridge, EmbarkQuayCheckInSample } from '@/components/product/EmbarkQuayCheckInSample'
import { ProductTopicBar } from '@/components/product/ProductTopicBar'
import EmbarkDispatchSurface from '@/components/embark-surfaces/EmbarkDispatchSurface'
import EmbarkSeasonSurface from '@/components/embark-surfaces/EmbarkSeasonSurface'
import EmbarkWidgetInvoicesSurface from '@/components/embark-surfaces/EmbarkWidgetInvoicesSurface'
import ContextualGallery from './ContextualGallery'
import ProductMark from '@/components/brand/ProductMark'
import InlineBrandBar from '@/components/brand/InlineBrandBar'
import EmbarkStartLink from '@/components/acquisition/EmbarkStartLink'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'

export function BookingsChapter({ bar = true }: { bar?: boolean }) {
  const locale = getActiveLocale()
  const t = getServerTranslator('embark', locale)

  return <section id="bookings" className="u-chapter" data-tone="surface" aria-labelledby="bookings-title">
    <span id="paid-before" aria-hidden="true" />
    <div className="unified-wrap">
      <div className="u-intro">
        <div className="u-copy">
          <p className="u-product-name"><ProductMark product="embark" /></p>
          <h2 id="bookings-title">{t('bookingsTitle')}</h2>
        </div>
        <p>{t('bookingsLead')}</p>
      </div>
      <figure className="unified-evidence">
        <EmbarkWidgetInvoicesSurface />
        <figcaption>{t('bookingsCaption')}</figcaption>
      </figure>
      <ul className="u-points u-points--cols">
        <li><strong>{t('bookingsPt1Title')}</strong><span>{t('bookingsPt1Body')}</span></li>
        <li><strong>{t('bookingsPt2Title')}</strong><span>{t('bookingsPt2Body')}</span></li>
      </ul>
      {bar && <ProductTopicBar topicId="bookings" title="Direct bookings" summary="Keep website bookings, group arrangements and payments explicit." />}
    </div>
  </section>
}

export function DispatchChapter({ bar = true, base = '' }: { bar?: boolean; base?: string }) {
  const locale = getActiveLocale()
  const t = getServerTranslator('embark', locale)
  const lHref = (href: string) => localizeHref(href, locale)

  return <section id="dispatch" className="u-chapter" aria-labelledby="dispatch-title">
    <div className="unified-wrap">
      <div className="u-intro">
        <h2 id="dispatch-title">{t('dispatchTitle')}</h2>
        <p>
          {t('dispatchLead')}{' '}
          {base
            ? <Link href={lHref('/embark/#quay-checkin')} className="interactive-link">{t('tryQuayCheckin')}</Link>
            : <a href="#quay-checkin" className="interactive-link">{t('tryQuayCheckin')}</a>}
        </p>
      </div>
      <figure className="unified-evidence">
        <EmbarkDispatchSurface />
        <figcaption>{t('dispatchCaption')}</figcaption>
      </figure>
      {bar && <ProductTopicBar topicId="departures" title="Departures and guides" summary="Bring booked guests, boats and guide assignments together." />}
    </div>
  </section>
}

export function QuayCheckinChapter({ bar = true }: { bar?: boolean }) {
  const locale = getActiveLocale()
  const t = getServerTranslator('embark', locale)
  const tCommon = getServerTranslator('common', locale)

  return <section id="quay-checkin" className="u-chapter" data-tone="surface" aria-labelledby="checkin-title">
    <div className="unified-wrap">
      <div className="u-intro">
        <h2 id="checkin-title">{t('checkinTitle')}</h2>
        <p>{t('checkinLead')}</p>
      </div>
      <InlineBrandBar placeholder="Fjordland Adventures AS" />
      <div className="u-sample pp pp--embark">
        <p className="u-sample-label"><strong>{tCommon('interactiveExample')}</strong><span>{tCommon('sampleDeparturesNotLive')}</span></p>
        <EmbarkQuayCheckInSample />
      </div>
      {bar && <ProductTopicBar topicId="capacity" title="Capacity and quay check-in" summary="See capacity change, resolve seat shortages and check guests in." />}
    </div>
  </section>
}

export function PaymentsChapter() {
  const locale = getActiveLocale()
  const t = getServerTranslator('embark', locale)

  return <section id="payments" className="u-chapter" data-ds-scope="brand" data-theme="dark" aria-labelledby="payments-title">
    <div className="unified-wrap">
      <div className="u-intro">
        <h2 id="payments-title">{t('paymentsTitle')}</h2>
        <p>{t('paymentsLead')}</p>
      </div>
      <figure className="unified-evidence">
        <EmbarkSeasonSurface />
        <figcaption>{t('paymentsCaption')}</figcaption>
      </figure>
      <ul className="u-points u-points--tri">
        <li><strong>{t('paymentsPt1Title')}</strong><span>{t('paymentsPt1Body')}</span></li>
        <li><strong>{t('paymentsPt2Title')}</strong><span>{t('paymentsPt2Body')}</span></li>
        <li><strong>{t('paymentsPt3Title')}</strong><span>{t('paymentsPt3Body')}</span></li>
      </ul>
      <p className="u-status u-status--after">{t('paymentsStatus')}</p>
    </div>
  </section>
}

export function TradeChapter() {
  const locale = getActiveLocale()
  const t = getServerTranslator('embark', locale)
  const tCommon = getServerTranslator('common', locale)
  const lHref = (href: string) => localizeHref(href, locale)

  return <section id="trade" className="u-chapter" aria-labelledby="trade-title">
    <span id="cruise-bridge" aria-hidden="true" />
    <div className="unified-wrap">
      <div className="u-intro">
        <h2 id="trade-title">{t('tradeTitle')}</h2>
        <p>{t('tradeLead')} <Link href={lHref('/platform/#dmc')} className="interactive-link">{t('howDmcsWork')}</Link></p>
      </div>
      <div className="u-sample pp pp--embark">
        <p className="u-sample-label"><strong>{tCommon('illustrativeWorkflow')}</strong><span>{t('tradeDisclaimer')}</span></p>
        <EmbarkCruiseTradeBridge />
      </div>
    </div>
  </section>
}

export function TasksPricingChapter() {
  const locale = getActiveLocale()
  const t = getServerTranslator('embark', locale)
  const tHome = getServerTranslator('home', locale)
  const lHref = (href: string) => localizeHref(href, locale)

  return <section className="u-chapter" data-tone="surface" aria-label={t('tasksTitle')}>
    <span id="demo" aria-hidden="true" />
    <div className="unified-wrap u-pair u-pair--even">
      <article id="tasks" className="u-copy" aria-labelledby="tasks-title">
        <h2 id="tasks-title">{t('tasksTitle')}</h2>
        <p>{t('tasksBody')} <Link href={lHref('/wheelhouse/#automation')} className="interactive-link">{tHome('suiteWheelhouseCta')}</Link></p>
      </article>
      <article id="pricing" className="u-copy" aria-labelledby="pricing-title">
        <h2 id="pricing-title">{t('pricingTitle')}</h2>
        <p>{t('pricingBody')}</p>
        <div className="u-next">
          <a href="#access" className="interactive-link">{t('askForPricing')}</a>
          <EmbarkStartLink />
        </div>
      </article>
    </div>
  </section>
}

export function HelpGuidesChapter() {
  const locale = getActiveLocale()
  const t = getServerTranslator('embark', locale)
  const tNav = getServerTranslator('nav', locale)
  const lHref = (href: string) => localizeHref(href, locale)

  return <section id="help-and-guides" className="u-chapter" aria-labelledby="help-guides-title">
    <div className="unified-wrap u-intro">
      <div>
        <h2 id="help-guides-title">{t('helpGuidesTitle')}</h2>
      </div>
      <div className="u-copy">
        <p>{t('helpGuidesBody')}</p>
        <div className="u-next">
          <Link href={lHref('/embark/for/')} className="interactive-link">{tNav('embarkByTourType')}</Link>
          <Link href={lHref('/embark/help/')} className="interactive-link">{tNav('embarkHelpCenter')}</Link>
          <Link href={lHref('/embark/guides/')} className="interactive-link">{tNav('operatorGuides')}</Link>
        </div>
      </div>
    </div>
  </section>
}

export function EmbarkContextChapter() {
  const locale = getActiveLocale()
  const t = getServerTranslator('embark', locale)

  return (
    <ContextualGallery
      id="in-context"
      heading={t('contextHeading')}
      lead={t('contextLead')}
      items={[
        {
          id: 'embark-office-ots',
          role: t('contextItem1Role'),
          caption: t('contextItem1Caption'),
        },
        {
          id: 'embark-pier-ots',
          role: t('contextItem2Role'),
          caption: t('contextItem2Caption'),
        },
        {
          id: 'embark-skipper-env',
          role: 'Boat and RIB departures',
          caption: 'Live manifests, vessel capacity and boarding lists stay connected from booking to pier.',
        },
        {
          id: 'embark-guides-env',
          role: 'Small-group and land tours',
          caption: 'Kayak, floating sauna, walking and guided departures run on the same booking and check-in board.',
        },
      ]}
    />
  )
}

export default function EmbarkChapters() {
  return <>
    <BookingsChapter />
    <DispatchChapter />
    <QuayCheckinChapter />
    <EmbarkContextChapter />
    <PaymentsChapter />
    <TradeChapter />
    <TasksPricingChapter />
    <HelpGuidesChapter />
  </>
}
