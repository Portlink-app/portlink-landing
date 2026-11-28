/* eslint-disable @next/next/no-img-element */
/**
 * Company home showreel (DIRECTION.md, "Company home: the showreel"). Server component: all of it is
 * in the server HTML.
 *
 * Two layouts from the same markup, chosen before first paint by html[data-showreel] (set by the
 * inline script in UnifiedShell only when motion is allowed):
 *  - static (no JavaScript, reduced motion, Motion off): the hero card is an ordinary navy hero with
 *    the h1, lead, actions and one framed product screen; every decorative layer is display:none and
 *    the track has no height of its own.
 *  - showreel: the track is tall, the stage is sticky and ShowreelDriver writes each frame.
 * The h1, lead and actions are the only reader-facing content here. Every other layer repeats what
 * the chapters after the track say, so it is aria-hidden and its links leave the tab order.
 */
import { Fragment, type CSSProperties } from 'react'
import { portlinkMark, markBoxTransform } from '@/lib/brand/portlink-mark'
import ProductMark from '@/components/brand/ProductMark'
import PortlinkWordmark from '@/components/brand/PortlinkWordmark'
import { UNIFIED_MEDIA, evidenceSrcSet, type ProductEvidence } from '@/lib/unified-media'
import { TILES } from './timeline'
import ShowreelDriver from './ShowreelDriver'
import './showreel.css'

const TITLE = 'Maritime work, connected.'
const LEAD = 'Portlink connects port calls, excursion operations and the work around them. Built in Norway for teams on shore and at sea.'
const LABEL = 'Three products. One operation.'
const RECORD = ['One record.', 'Ship and shore.'] as const
const CAPABILITIES = ['Port calls', 'Voyage planning', 'PDA to FDA', 'Departures', 'Quay check-in', 'Direct bookings', 'Boards', 'Pipeline']

/** The clean P in the 64-unit mask box (lib/brand/portlink-mark.ts), for the dive mask and the finale fallback. */
function PMark({ className }: { className: string }) {
  return <g transform={markBoxTransform}><g transform={portlinkMark.transform}><path d={portlinkMark.path} className={className} /></g></g>
}

/** The derivative nearest a target width, never the full master for a decorative copy. */
function near(asset: ProductEvidence, width: number) {
  const list = [...asset.derivatives].sort((a, b) => Math.abs(a.width - width) - Math.abs(b.width - width))
  return list[0] ?? { src: asset.src, width: asset.width, height: asset.height }
}

function Letters({ text, kind }: { text: string; kind: string }) {
  let n = 0
  const words = text.split(' ')
  return words.map((word, w) => (
    <Fragment key={w}>
      <span className="sr-word" style={{ '--w': w } as CSSProperties}>
        {[...word].map(ch => <span key={n} className="sr-l" data-l={kind} data-i={n++}>{ch}</span>)}
      </span>
      {w < words.length - 1 ? ' ' : ''}
    </Fragment>
  ))
}

/**
 * A complete product screen. The hero's own screen loads with the page. Every decorative copy is
 * deferred (data-srcset): ShowreelDriver gives it a source only when the showreel boots, so the
 * static view (no JavaScript, reduced motion, Motion off) never downloads screens it does not show.
 */
function Screen({ asset, width, sizes, eager = false }: { asset: ProductEvidence; width: number; sizes: string; eager?: boolean }) {
  const d = near(asset, width)
  if (eager) return <img src={d.src} srcSet={evidenceSrcSet(asset)} sizes={sizes} width={d.width} height={d.height} alt="" decoding="async" fetchPriority="high" />
  return <img data-srcset={evidenceSrcSet(asset)} data-sizes={sizes} width={d.width} height={d.height} alt="" decoding="async" />
}

const sides = [
  { key: 'side1', tone: 'dark', product: 'embark', path: '/embark', asset: UNIFIED_MEDIA.departures, lead: 'Bookings and departures ', strong: 'for tour operators.' },
  { key: 'side2', tone: 'light', product: 'wheelhouse', path: '/wheelhouse', asset: UNIFIED_MEDIA.wheelhouseBoard, lead: 'Tasks tied to ', strong: 'the work they belong to.' },
] as const

const rail = [
  { product: 'Portlink Platform', area: 'Port calls', title: 'Readiness on the call', asset: UNIFIED_MEDIA.readiness },
  { product: 'Portlink Platform', area: 'Planning', title: 'The whole voyage', asset: UNIFIED_MEDIA.voyage },
  { product: 'Embark', area: 'Operations', title: 'Departures and guides', asset: UNIFIED_MEDIA.dispatch },
  { product: 'Wheelhouse', area: 'Work', title: 'Boards and timelines', asset: UNIFIED_MEDIA.wheelhouseTimeline },
] as const

const tileAssets = [
  UNIFIED_MEDIA.readiness, UNIFIED_MEDIA.voyage, UNIFIED_MEDIA.departures, UNIFIED_MEDIA.wheelhouseBoard,
  UNIFIED_MEDIA.deployment, UNIFIED_MEDIA.dispatch, UNIFIED_MEDIA.wheelhouseTimeline, UNIFIED_MEDIA.bookings,
  UNIFIED_MEDIA.gangway, UNIFIED_MEDIA.wheelhousePipeline, UNIFIED_MEDIA.operator, UNIFIED_MEDIA.wheelhouseCalendar,
  UNIFIED_MEDIA.wheelhouseMobile, UNIFIED_MEDIA.readiness,
]

export default function Showreel() {
  const hero = UNIFIED_MEDIA.readiness
  return (
    <section id="hero" className="sr" data-sr-root aria-labelledby="hero-title">
      <div className="sr-track" data-sr-track>
        <div className="sr-stage" data-sr="stage">
          <div className="sr-backdrop" data-sr="backdrop" aria-hidden="true" />
          <div className="sr-glow" data-sr="glow" aria-hidden="true" data-sr-slot="glow" />
          <div className="sr-marquee" data-sr="marquee" aria-hidden="true">
            <div className="sr-marquee-track">{[0, 1].map(copy => <span key={copy}>{CAPABILITIES.map(item => <span key={item}>{item}</span>)}</span>)}</div>
          </div>

          <div className="sr-scene">
            <div className="sr-rig" data-sr="rig">
              <div className="sr-carousel" data-sr="carousel">
                <div className="sr-card sr-hero" data-sr="hero" data-ds-scope="brand">
                  <div className="sr-hero-light" data-sr-slot="hero-light" aria-hidden="true" />
                  <div className="sr-hero-copy" data-sr="heroCopy">
                    <h1 id="hero-title" aria-label={TITLE}><Letters text={TITLE} kind="hero" /></h1>
                    <div className="sr-hero-foot">
                      <p className="sr-lead">{LEAD}</p>
                      <div className="sr-actions"><a href="#access" className="sr-primary" data-unified-primary>Book a walkthrough</a><a href="#suite" className="sr-secondary">Explore the products</a></div>
                    </div>
                  </div>
                  <div className="sr-slider-wrap" aria-hidden="true">
                    <div className="sr-slider" data-sr="slider">
                      <div className="sr-panel" data-sr="pan1">
                        <span className="sr-chip">Portlink Platform</span>
                        <div className="sr-frame"><Screen asset={hero} width={1440} sizes="(max-width: 1023px) calc(100vw - 104px), 560px" eager /></div>
                        <span className="sr-chip sr-chip-soft">{hero.caption}</span>
                      </div>
                      <div className="sr-panel sr-panel-turned" data-sr="pan2">
                        <div className="sr-panel-upright">
                          <span className="sr-chip sr-label"><Letters text={LABEL} kind="label" /></span>
                          <div className="sr-phone"><Screen asset={UNIFIED_MEDIA.gangway} width={640} sizes="320px" /></div>
                          <span className="sr-chip sr-chip-soft">Platform on the quay: departure sign-off</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {sides.map(side => (
                  <div key={side.key} className={`sr-card sr-side sr-side-${side.tone}`} data-sr={side.key} aria-hidden="true">
                    <div className="sr-side-top"><ProductMark product={side.product} ground={side.tone === 'dark' ? 'navy' : 'light'} className="sr-side-mark" /><span>{side.path}</span></div>
                    <div className="sr-frame"><Screen asset={side.asset} width={960} sizes="(orientation: portrait) 60vw, 38vh" /></div>
                    <p className="sr-side-lead">{side.lead}<strong>{side.strong}</strong></p>
                  </div>
                ))}

                {/* The company card: who builds the three products. Its P is the mask the camera dives into. */}
                <div className="sr-card sr-side sr-side-company" data-sr="side3" aria-hidden="true">
                  <div className="sr-side-top"><PortlinkWordmark height={22} className="sr-side-wordmark" /><span>portlink.app</span></div>
                  <p className="sr-side-lead">Portlink AS, built in Norway. <strong>One record for ship and shore.</strong></p>
                  <div className="sr-company-panel" data-sr="panel">
                    <svg className="sr-mask" data-sr="mask" width="100%" height="100%">
                      <g data-sr="maskGroup"><PMark className="sr-mask-fill" /></g>
                    </svg>
                    <div className="sr-record" data-sr="record">
                      <p className="sr-record-title"><span><Letters text={RECORD[0]} kind="record" /></span> <span className="sr-faded"><Letters text={RECORD[1]} kind="record2" /></span></p>
                      <p className="sr-record-body" data-sr="recordBody">Agent, line, ship and operator work on the same call, in Portlink Platform, Embark and Wheelhouse.</p>
                    </div>
                  </div>
                </div>
              </div>

              {TILES.map((tile, i) => {
                const d = near(tileAssets[i], 960)
                return <div key={i} className="sr-tile" aria-hidden="true" data-sr-tile style={{ '--x': tile.x, '--y': tile.y, '--tw': tile.w, '--z': `${tile.z}px`, '--s': tile.scale } as CSSProperties}>
                  <img data-src={d.src} width={d.width} height={d.height} alt="" decoding="async" />
                </div>
              })}

              <div className="sr-finale" data-sr="finale" data-ds-scope="brand" aria-hidden="true">
                <div className="sr-sculpture" data-sr-slot="sculpture">
                  <svg viewBox="0 0 64 64"><PMark className="sr-finale-ink" /></svg>
                </div>
                <div className="sr-finale-copy" data-sr="finaleCopy">
                  <p className="sr-finale-title"><span>Bring the whole call</span><span className="sr-faded">onto one record.</span></p>
                  <p className="sr-finale-sub">Tell us what your team runs today. We will arrange a walkthrough around your operation.</p>
                  <a href="#access" tabIndex={-1} className="sr-primary">Book a walkthrough</a>
                </div>
                <div className="sr-finale-frame" data-sr="finaleFrame" />
              </div>
            </div>
          </div>

          <a href="#suite" tabIndex={-1} aria-hidden="true" className="sr-carousel-cta" data-sr="cta">Explore the products</a>

          <div className="sr-rail" data-sr="rail" aria-hidden="true">
            <div className="sr-rail-track" data-sr="railTrack">
              {rail.map(item => (
                <div key={item.title} className="sr-rail-card">
                  <p className="sr-rail-tags"><span>{item.product}</span><span>{item.area}</span></p>
                  <div className="sr-frame"><Screen asset={item.asset} width={1440} sizes="(orientation: portrait) 80vw, 58vw" /></div>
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
