import CaptureFrame, { type Focus } from '@/components/unified/CaptureFrame'
import type { ProductEvidence as Evidence } from '@/lib/unified-media'

/** A product capture with its caption, at readable scale (CaptureFrame); phones get its coded surface. */
export default function ProductEvidence({ asset, eager = false, focus, span = 12 }: {
  asset: Evidence; eager?: boolean; focus?: Focus
  /** Grid columns (of 12) the figure spans from 1024 px (CaptureFrame `sizes`). */
  span?: number
}) {
  return <figure className="unified-evidence">
    <CaptureFrame asset={asset} eager={eager} focus={focus} span={span} />
    <figcaption>{asset.caption}</figcaption>
  </figure>
}
