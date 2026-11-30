'use client'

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
import CaptureFrame from '@/components/unified/CaptureFrame'
import ProductEvidence from '@/components/unified/ProductEvidence'
import { UNIFIED_MEDIA } from '@/lib/unified-media'
import type { AcquisitionAudience, AcquisitionProduct } from '@/lib/acquisition-preferences'
import type { DemoRecord } from './journey-content'

/**
 * The evidence inside the demo modal (ProductDemo). Every capture goes through CaptureFrame, the one
 * engine that shows a screen at a readable scale and swaps in its coded surface on phones (fix plan
 * steps 2 and 3); the modal is a `[data-unified]` scope (DemoShell) so the same rules apply. Copy is
 * the product pages' own (docs/UNIFIED-LANDING-TRUTH.md): no claim here that the chapters do not
 * already make.
 */
export default function ProductFragment({
  product,
  audience,
  topic,
  record,
  reviewed,
}: {
  product: AcquisitionProduct
  audience: AcquisitionAudience
  topic: string
  record: DemoRecord
  reviewed: boolean
}) {
  return (
    <div className="u-fragment" data-ui data-reviewed={reviewed ? 'true' : 'false'}>
      {record.unavailable && (
        <p className="u-status" role="status"><strong>{record.title}</strong> · Role view ({audience}). {record.unavailable}</p>
      )}

      {product === 'platform' && topic === 'planning' && <>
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
        <PortlinkLiveWorkspaceSample />
      </>}

      {product === 'platform' && topic === 'coordination' && <div className="u-fragment-pair">
        <figure className="u-phone">
          <CaptureFrame asset={UNIFIED_MEDIA.gangway} frameRatio={UNIFIED_MEDIA.gangway.width / UNIFIED_MEDIA.gangway.height} maxPx={390} />
          <figcaption>{UNIFIED_MEDIA.gangway.caption}</figcaption>
        </figure>
        <ProductEvidence asset={UNIFIED_MEDIA.deployment} />
      </div>}

      {product === 'platform' && topic === 'accounts' && <PortlinkPdaFdaDiffSample />}

      {product === 'embark' && topic === 'departures' && (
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

      {product === 'embark' && topic === 'capacity' && <EmbarkQuayCheckInSample />}

      {product === 'embark' && topic === 'bookings' && <>
        <ProductEvidence asset={UNIFIED_MEDIA.bookings} />
        <EmbarkCruiseTradeBridge />
      </>}
    </div>
  )
}
