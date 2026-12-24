/**
 * Company home showreel (DIRECTION.md, "Company home: the showreel"). Server component: all of it is
 * in the server HTML.
 */
import { Fragment, type CSSProperties } from 'react'
import { portlinkMark, markBoxTransform } from '@/lib/brand/portlink-mark'
import ProductMark from '@/components/brand/ProductMark'
import PortlinkWordmark from '@/components/brand/PortlinkWordmark'
import ProductSurface from '@/components/product/ProductSurface'
import type { SurfaceKey } from '@/lib/product-surfaces'
import { isShapedScriptLocale } from '@/lib/i18n/locales'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'
import ShowreelDriver from './ShowreelDriver'
import { V_MAX } from './timeline'
import './showreel.css'

/** The clean P in the 64-unit mask box (lib/brand/portlink-mark.ts), for the dive mask and the finale fallback. */
function PMark({ className }: { className: string }) {
  return <g transform={markBoxTransform}><g transform={portlinkMark.transform}><path d={portlinkMark.path} className={className} /></g></g>
}

function Letters({ text, kind, keepWordsWhole }: { text: string; kind: string; keepWordsWhole: boolean }) {
  let n = 0
  const words = text.split(' ')
  return words.map((word, w) => (
    <Fragment key={w}>
      <span className="sr-word" style={{ '--w': w } as CSSProperties}>
        {keepWordsWhole ? (
          <span key={n} className="sr-l" data-l={kind} data-i={n++}>{word}</span>
        ) : (
          [...word].map((ch) => <span key={n} className="sr-l" data-l={kind} data-i={n++}>{ch}</span>)
        )}
      </span>
      {w < words.length - 1 ? ' ' : ''}
    </Fragment>
  ))
}

export default function Showreel() {
  const locale = getActiveLocale()
  const keepWordsWhole = isShapedScriptLocale(locale)
  const tHome = getServerTranslator('home', locale)
  const tCommon = getServerTranslator('common', locale)

  const title = tHome('heroTitle')
  const lead = tHome('heroLead')
  const label = tHome('showreelLabel')
  const record = [tHome('showreelRecord1'), tHome('showreelRecord2')] as const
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

  const sides = [
    {
      key: 'side1',
      tone: 'dark',
      product: 'embark',
      path: '/embark',
      surface: 'departures',
      lead: tHome('showreelEmbarkLead'),
      strong: tHome('showreelEmbarkStrong'),
    },
    {
      key: 'side2',
      tone: 'light',
      product: 'wheelhouse',
      path: '/wheelhouse',
      surface: 'board',
      lead: tHome('showreelWheelhouseLead'),
      strong: tHome('showreelWheelhouseStrong'),
    },
  ] as const

  const rail = [
    { product: 'Portlink Platform', area: tHome('railAreaPortCalls'), title: tHome('railReadinessTitle'), surface: 'readiness' },
    { product: 'Portlink Platform', area: tHome('railAreaPlanning'), title: tHome('railVoyageTitle'), surface: 'voyage' },
    { product: 'Embark', area: tHome('railAreaOperations'), title: tHome('railDispatchTitle'), surface: 'dispatch' },
    { product: 'Wheelhouse', area: tHome('railAreaWork'), title: tHome('railTimelineTitle'), surface: 'timeline' },
  ] as const satisfies readonly { product: string; area: string; title: string; surface: SurfaceKey }[]

  return (
    <section id="hero" className="sr" data-sr-root aria-labelledby="hero-title">
      <div className="sr-track" data-sr-track data-sr-vmax={V_MAX}>
        <div className="sr-stage" data-sr="stage">
          <div className="sr-backdrop" data-sr="backdrop" aria-hidden="true" />
          <div className="sr-glow" data-sr="glow" aria-hidden="true" data-sr-slot="glow" />
          <div className="sr-marquee" data-sr="marquee" aria-hidden="true">
            <div className="sr-marquee-track">{[0, 1].map((copy) => <span key={copy}>{capabilities.map((item, idx) => <span key={`${copy}-${idx}`}>{item}</span>)}</span>)}</div>
          </div>

          <div className="sr-scene">
            <div className="sr-rig" data-sr="rig">
              <div className="sr-carousel" data-sr="carousel">
                <div className="sr-card sr-hero" data-sr="hero" data-ds-scope="brand" data-theme="dark">
                  <div className="sr-hero-light" data-sr-slot="hero-light" aria-hidden="true" />
                  <div className="sr-hero-copy" data-sr="heroCopy">
                    <h1 id="hero-title" aria-label={title}><Letters text={title} kind="hero" keepWordsWhole={keepWordsWhole} /></h1>
                    <div className="sr-hero-foot">
                      <p className="sr-lead">{lead}</p>
                      <div className="sr-actions">
                        <a href="#access" className="sr-primary" data-unified-primary>{tCommon('bookWalkthrough')}</a>
                        <span className="sr-actions-secondary">
                          <a href={localizeHref('/platform/', locale)} className="sr-secondary">{tHome('explorePlatform')}</a>
                          <a href={localizeHref('/embark/', locale)} className="sr-secondary">{tHome('exploreEmbark')}</a>
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="sr-slider-wrap" aria-hidden="true">
                    <div className="sr-slider" data-sr="slider">
                      <div className="sr-panel" data-sr="pan1">
                        <span className="sr-chip"><ProductMark product="platform" ground="navy" size={20} /></span>
                        {/* A portrait panel: the readiness record in live type, never the 16:10 screen shrunk (surface rule). */}
                        <div className="sr-frame sr-frame-surface"><ProductSurface surface="readiness" maxRows={3} /></div>
                        <p className="sr-caption">Portlink Platform: shared port-call checklist where cruise line, port agent and vessel track readiness and costs on one record.</p>
                      </div>
                      <div className="sr-panel sr-panel-turned" data-sr="pan2">
                        <div className="sr-panel-upright">
                          <span className="sr-chip sr-label"><Letters text={label} kind="label" keepWordsWhole={keepWordsWhole} /></span>
                          <div className="sr-phone"><ProductSurface surface="gangway" phone maxRows={2} /></div>
                          <p className="sr-caption">{tHome('showreelQuayChip')}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {sides.map((side) => (
                  <div key={side.key} className={`sr-card sr-side sr-side-${side.tone}`} data-sr={side.key} aria-hidden="true">
                    <div className="sr-side-top"><ProductMark product={side.product} ground={side.tone === 'dark' ? 'navy' : 'light'} className="sr-side-mark" /><span>{side.path}</span></div>
                    <div className="sr-frame sr-frame-surface"><ProductSurface surface={side.surface} maxRows={3} /></div>
                    <p className="sr-side-lead">{side.lead}<strong>{side.strong}</strong></p>
                  </div>
                ))}

                <div className="sr-card sr-side sr-side-company" data-sr="side3" aria-hidden="true">
                  <div className="sr-side-top"><PortlinkWordmark height={22} className="sr-side-wordmark" /><span>portlink.app</span></div>
                  <p className="sr-side-lead">{tHome('showreelCompanyLead')}<strong>{tHome('showreelCompanyStrong')}</strong></p>
                  <div className="sr-company-panel" data-sr="panel">
                    <svg className="sr-mask" data-sr="mask" width="100%" height="100%">
                      <g data-sr="maskGroup"><PMark className="sr-mask-fill" /></g>
                    </svg>
                    <div className="sr-record" data-sr="record">
                      <p className="sr-record-title">
                        <span><Letters text={record[0]} kind="record" keepWordsWhole={keepWordsWhole} /></span>{' '}
                        <span className="sr-faded"><Letters text={record[1]} kind="record2" keepWordsWhole={keepWordsWhole} /></span>
                      </p>
                      <p className="sr-record-body" data-sr="recordBody">{tHome('showreelRecordBody')}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="sr-finale" data-sr="finale" data-ds-scope="brand" data-theme="dark" aria-hidden="true">
                <div className="sr-sculpture" data-sr-slot="sculpture">
                  <svg viewBox="0 0 64 64"><PMark className="sr-finale-ink" /></svg>
                </div>
                <div className="sr-finale-copy" data-sr="finaleCopy">
                  <p className="sr-finale-title">
                    <span>{tHome('showreelFinaleTitle1')}</span>
                    <span className="sr-faded">{tHome('showreelFinaleTitle2')}</span>
                  </p>
                  <p className="sr-finale-sub">{tHome('showreelFinaleSub')}</p>
                  <a href="#access" tabIndex={-1} className="sr-primary">{tCommon('bookWalkthrough')}</a>
                </div>
                <div className="sr-finale-frame" data-sr="finaleFrame" />
              </div>
            </div>
          </div>

          <a href="#suite" tabIndex={-1} aria-hidden="true" className="sr-carousel-cta" data-sr="cta">{tCommon('exploreProducts')}</a>

          <div className="sr-rail" data-sr="rail" aria-hidden="true">
            <div className="sr-rail-track" data-sr="railTrack">
              {rail.map((item) => (
                <div key={item.surface} className="sr-rail-card">
                  <p className="sr-rail-tags"><span>{item.product}</span><span>{item.area}</span></p>
                  {/* The rail's frame is a wide, short box at every width, so it shows the record in live type
                      (surface rule); a 16:10 screen there was letterboxed and its text rendered at about 7 px. */}
                  <div className="sr-frame sr-frame-surface sr-rail-surface"><ProductSurface surface={item.surface} maxRows={4} /></div>
                  <p className="sr-rail-title">{item.title}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <ShowreelDriver />
    </section>
  )
}
