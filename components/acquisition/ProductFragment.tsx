'use client'

import { useState } from 'react'
import { ArrowRight, Film as FilmIcon, Layers, MonitorPlay, ShoppingBag } from 'lucide-react'
import Film from '@/components/clone/Film'
import { EMBARK_D14_ASSETS, PORTLINK_D14_ASSETS } from '@/components/product/d14Assets'
import {
  EmbarkCruiseTradeBridge,
  EmbarkQuayCheckInSample,
} from '@/components/product/EmbarkQuayCheckInSample'
import {
  PortlinkLiveWorkspaceSample,
  PortlinkPdaFdaDiffSample,
} from '@/components/product/PortlinkLiveWorkspaceSample'
import EmbarkWidgetPreview from '@/components/embark-verticals/EmbarkWidgetPreview'
import CaptureFrame from '@/components/unified/CaptureFrame'
import ProductEvidence from '@/components/unified/ProductEvidence'
import { UNIFIED_MEDIA } from '@/lib/unified-media'
import type { AcquisitionAudience, AcquisitionProduct } from '@/lib/acquisition-preferences'
import type { VerticalWidgetScenario } from '@/lib/embark-verticals/types'
import type { DemoRecord } from './journey-content'
import EmbarkDepartureStudio from './EmbarkDepartureStudio'
import PlatformCoordinationStudio from './PlatformCoordinationStudio'
import styles from './ProductJourney.module.css'

const DEMO_BOOKING_SCENARIO: VerticalWidgetScenario = {
  operatorFallback: 'Fjordland Adventures AS',
  defaultAccentHex: '#0a2342',
  templateId: 'basecamp',
  templateLabel: 'Branded checkout',
  templateSummary: 'Seats sync directly onto your Embark departure manifest.',
  tourTitle: 'Coastal Kayaking & Fjord Run',
  duration: '3 hours',
  meetingPoint: 'Zachariasbryggen Pontoon A, Bergen',
  currency: 'NOK',
  unitPrice: 1490,
  vatLabel: 'Includes 12 % Norwegian passenger VAT',
  defaultGuests: 2,
  maxGuests: 12,
  dates: [
    { id: 'thu', label: 'Thu 06.08', iso: '2026-08-06' },
    { id: 'fri', label: 'Fri 07.08', iso: '2026-08-07' },
    { id: 'sat', label: 'Sat 08.08', iso: '2026-08-08' },
  ],
  slots: [
    { id: 's10', time: '10.00', seatsLeft: 8, resourceLabel: 'Coastal Kayaks · Guide Marte L.' },
    { id: 's13', time: '13.30', seatsLeft: 6, resourceLabel: 'RIB Havørn · Guide Erik S.' },
    { id: 's16', time: '16.00', seatsLeft: 12, resourceLabel: 'MS Fjordsyn · Guide Sindre H.' },
  ],
  addons: [
    { id: 'drysuit', label: 'Thermal drysuit & pogies', price: 220, perGuest: true },
    { id: 'photos', label: 'Fjord photo package for the group', price: 390, perGuest: false },
  ],
}

/**
 * Interactive stages inside the demo studio modal (ProductDemo).
 * Every capture goes through CaptureFrame and stays inside the modal's [data-unified] scope.
 * Copy stays bounded by docs/UNIFIED-LANDING-TRUTH.md.
 */
export default function ProductFragment({
  product,
  audience,
  topic,
  record,
  reviewed,
  onInteract,
  onContinueToSignup,
  onSwitchAudience,
}: {
  product: AcquisitionProduct
  audience: AcquisitionAudience
  topic: string
  record: DemoRecord
  reviewed: boolean
  onInteract?: () => void
  onContinueToSignup?: () => void
  onSwitchAudience?: (next: AcquisitionAudience) => void
}) {
  const [embarkDeparturesTab, setEmbarkDeparturesTab] = useState<'workspace' | 'clip'>('workspace')
  const [embarkBookingsTab, setEmbarkBookingsTab] = useState<'widget' | 'trade' | 'screen'>('widget')
  const [platformPlanningTab, setPlatformPlanningTab] = useState<'workspace' | 'clip'>('workspace')
  const [platformCoordTab, setPlatformCoordTab] = useState<'workspace' | 'captures'>('workspace')

  return (
    <div className="u-fragment" data-ui data-reviewed={reviewed ? 'true' : 'false'}>
      {record.unavailable && (
        <div className={styles.roleGateNotice} role="status">
          <div className={styles.roleGateCopy}>
            <strong>{record.title}</strong>
            <p>{record.unavailable}</p>
          </div>
          {product === 'platform' && onSwitchAudience && (
            <div className={styles.roleGateActions}>
              {topic === 'planning' && (
                <button
                  type="button"
                  className={styles.roleGateBtn}
                  onClick={() => onSwitchAudience('cruise')}
                >
                  Switch to Cruise line view
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              )}
              {topic === 'accounts' && (
                <button
                  type="button"
                  className={styles.roleGateBtn}
                  onClick={() => onSwitchAudience('agent')}
                >
                  Switch to Port agent view
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {product === 'platform' && topic === 'planning' && (
        <div className={styles.stageBlock}>
          <div className={styles.stageSubTabs} role="tablist" aria-label="Voyage planning views">
            <button
              type="button"
              role="tab"
              aria-selected={platformPlanningTab === 'workspace'}
              className={`${styles.subTabBtn} ${platformPlanningTab === 'workspace' ? styles.subTabBtnActive : ''}`}
              onClick={() => setPlatformPlanningTab('workspace')}
            >
              <Layers size={15} aria-hidden="true" />
              Interactive 4-seat workspace
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={platformPlanningTab === 'clip'}
              className={`${styles.subTabBtn} ${platformPlanningTab === 'clip' ? styles.subTabBtnActive : ''}`}
              onClick={() => setPlatformPlanningTab('clip')}
            >
              <FilmIcon size={15} aria-hidden="true" />
              Voyage AIS clip
            </button>
          </div>

          {platformPlanningTab === 'workspace' ? (
            <PortlinkLiveWorkspaceSample />
          ) : (
            <figure className="unified-evidence">
              <CaptureFrame asset={UNIFIED_MEDIA.voyage}>
                <Film
                  src={PORTLINK_D14_ASSETS.ch3VoyageAis.filmBase}
                  poster={PORTLINK_D14_ASSETS.ch3VoyageAis.desktop}
                  alt={UNIFIED_MEDIA.voyage.alt}
                  width={PORTLINK_D14_ASSETS.ch3VoyageAis.width}
                  height={PORTLINK_D14_ASSETS.ch3VoyageAis.height}
                  className="u-film-media"
                />
              </CaptureFrame>
              <figcaption>Portlink Platform voyage planning. Historical demonstration data.</figcaption>
            </figure>
          )}
        </div>
      )}

      {product === 'platform' && topic === 'coordination' && (
        <div className={styles.stageBlock}>
          <div className={styles.stageSubTabs} role="tablist" aria-label="Coordination views">
            <button
              type="button"
              role="tab"
              aria-selected={platformCoordTab === 'workspace'}
              className={`${styles.subTabBtn} ${platformCoordTab === 'workspace' ? styles.subTabBtnActive : ''}`}
              onClick={() => setPlatformCoordTab('workspace')}
            >
              <Layers size={15} aria-hidden="true" />
              Interactive gangway &amp; shore log
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={platformCoordTab === 'captures'}
              className={`${styles.subTabBtn} ${platformCoordTab === 'captures' ? styles.subTabBtnActive : ''}`}
              onClick={() => setPlatformCoordTab('captures')}
            >
              <MonitorPlay size={15} aria-hidden="true" />
              Product captures
            </button>
          </div>

          {platformCoordTab === 'workspace' ? (
            <PlatformCoordinationStudio audience={audience} onInteract={onInteract} />
          ) : (
            <div className="u-fragment-pair">
              <figure className="u-phone">
                <CaptureFrame
                  asset={UNIFIED_MEDIA.gangway}
                  frameRatio={UNIFIED_MEDIA.gangway.width / UNIFIED_MEDIA.gangway.height}
                  maxPx={390}
                />
                <figcaption>{UNIFIED_MEDIA.gangway.caption}</figcaption>
              </figure>
              <ProductEvidence asset={UNIFIED_MEDIA.deployment} />
            </div>
          )}
        </div>
      )}

      {product === 'platform' && topic === 'accounts' && <PortlinkPdaFdaDiffSample />}

      {product === 'embark' && topic === 'departures' && (
        <div className={styles.stageBlock}>
          <div className={styles.stageSubTabs} role="tablist" aria-label="Departure dispatch views">
            <button
              type="button"
              role="tab"
              aria-selected={embarkDeparturesTab === 'workspace'}
              className={`${styles.subTabBtn} ${embarkDeparturesTab === 'workspace' ? styles.subTabBtnActive : ''}`}
              onClick={() => setEmbarkDeparturesTab('workspace')}
            >
              <Layers size={15} aria-hidden="true" />
              Interactive workspace
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={embarkDeparturesTab === 'clip'}
              className={`${styles.subTabBtn} ${embarkDeparturesTab === 'clip' ? styles.subTabBtnActive : ''}`}
              onClick={() => setEmbarkDeparturesTab('clip')}
            >
              <FilmIcon size={15} aria-hidden="true" />
              Product clip
            </button>
          </div>

          {embarkDeparturesTab === 'workspace' ? (
            <EmbarkDepartureStudio
              onInteract={onInteract}
              onContinueToSignup={onContinueToSignup}
            />
          ) : (
            <figure className="unified-evidence">
              <CaptureFrame asset={UNIFIED_MEDIA.dispatch}>
                <Film
                  src={EMBARK_D14_ASSETS.ch3DispatchRoster.filmBase}
                  poster={EMBARK_D14_ASSETS.ch3DispatchRoster.desktop}
                  alt={UNIFIED_MEDIA.dispatch.alt}
                  width={EMBARK_D14_ASSETS.ch3DispatchRoster.width}
                  height={EMBARK_D14_ASSETS.ch3DispatchRoster.height}
                  className="u-film-media"
                />
              </CaptureFrame>
              <figcaption>Embark dispatch. Historical demonstration data.</figcaption>
            </figure>
          )}
        </div>
      )}

      {product === 'embark' && topic === 'capacity' && <EmbarkQuayCheckInSample />}

      {product === 'embark' && topic === 'bookings' && (
        <div className={styles.stageBlock}>
          <div className={styles.stageSubTabs} role="tablist" aria-label="Bookings and trade views">
            <button
              type="button"
              role="tab"
              aria-selected={embarkBookingsTab === 'widget'}
              className={`${styles.subTabBtn} ${embarkBookingsTab === 'widget' ? styles.subTabBtnActive : ''}`}
              onClick={() => setEmbarkBookingsTab('widget')}
            >
              <ShoppingBag size={15} aria-hidden="true" />
              Direct booking widget
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={embarkBookingsTab === 'trade'}
              className={`${styles.subTabBtn} ${embarkBookingsTab === 'trade' ? styles.subTabBtnActive : ''}`}
              onClick={() => setEmbarkBookingsTab('trade')}
            >
              <Layers size={15} aria-hidden="true" />
              Cruise &amp; trade bridge
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={embarkBookingsTab === 'screen'}
              className={`${styles.subTabBtn} ${embarkBookingsTab === 'screen' ? styles.subTabBtnActive : ''}`}
              onClick={() => setEmbarkBookingsTab('screen')}
            >
              <MonitorPlay size={15} aria-hidden="true" />
              Product screen
            </button>
          </div>

          {embarkBookingsTab === 'widget' && (
            <div className={styles.bookingSplit}>
              <EmbarkWidgetPreview scenario={DEMO_BOOKING_SCENARIO} />
              <div className={styles.bookingContextCard}>
                <h4>How direct checkout connects to dispatch</h4>
                <ul className={styles.bookingContextList}>
                  <li>
                    <strong>Shared live capacity:</strong> holding seats here draws from the exact same boat and guide inventory you tested in Departures.
                  </li>
                  <li>
                    <strong>Brand-matched checkout:</strong> your company name and brand colour from the bar above theme the widget immediately.
                  </li>
                  <li>
                    <strong>Explicit payment state:</strong> Vipps MobilePay and card checkout via Stripe activate once configured for your account. No live charge occurs in this sample.
                  </li>
                </ul>
                {onContinueToSignup && (
                  <button
                    type="button"
                    className={styles.inlineSignupCta}
                    onClick={onContinueToSignup}
                  >
                    Continue to account setup
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          )}

          {embarkBookingsTab === 'trade' && <EmbarkCruiseTradeBridge />}

          {embarkBookingsTab === 'screen' && <ProductEvidence asset={UNIFIED_MEDIA.bookings} />}
        </div>
      )}
    </div>
  )
}
