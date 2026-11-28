/* eslint-disable @next/next/no-img-element */
/**
 * The company's signature: the traced Portlink wordmark (lib/brand/product-marks.ts, COMPANY).
 * The company never sits on a tile; a navy tile always means a product. Wordmark minimum 14px tall.
 */
import { COMPANY, type Ground } from '@/lib/brand/product-marks'

export default function PortlinkWordmark({ height = 24, ground = 'light', className }: { height?: number; ground?: Ground; className?: string }) {
  const h = Math.max(14, height)
  return <img className={className} src={COMPANY.wordmark[ground]} width={Math.round(h * COMPANY.wordmarkRatio)} height={h} alt="Portlink" style={{ display: 'block' }} />
}
