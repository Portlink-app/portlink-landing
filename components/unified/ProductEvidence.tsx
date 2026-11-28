import CaptureFrame, { type Focus } from '@/components/unified/CaptureFrame'
import type { ProductEvidence as Evidence } from '@/lib/unified-media'

/** A product capture with its caption, at readable scale (CaptureFrame); phones get its coded surface. */
export default function ProductEvidence({ asset, eager = false, focus }: {
  asset: Evidence; eager?: boolean; focus?: Focus
}) {
  return <figure className="unified-evidence">
    <CaptureFrame asset={asset} eager={eager} focus={focus} />
    <figcaption>{asset.caption}</figcaption>
  </figure>
}
