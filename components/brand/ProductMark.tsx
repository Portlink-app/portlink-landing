/* eslint-disable @next/next/no-img-element */
/**
 * A product's tile and name, from lib/brand/product-marks.ts. Server-safe. `ground` picks the navy
 * tile (light grounds) or the light tile (navy grounds); below 24px Platform switches to its small
 * file. `label` replaces the visible name (the tile stays decorative, so a link reads its text once).
 * Never below 16px.
 */
import { markFile, PRODUCT_MARKS, type Ground, type ProductKey } from '@/lib/brand/product-marks'

export default function ProductMark({ product, size = 24, className, showName = true, ground = 'light', label }: {
  product: ProductKey; size?: number; className?: string; showName?: boolean; ground?: Ground; label?: string
}) {
  const spec = PRODUCT_MARKS[product]
  const px = Math.max(16, size)
  return (
    <span className={['product-mark', className].filter(Boolean).join(' ')} data-product={product} data-ground={ground} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5em' }}>
      <img src={markFile(product, ground, px)} width={px} height={px} alt={showName ? '' : spec.name} style={{ flex: 'none', width: px, height: px, maxWidth: 'none' }} />
      {showName && <span className="product-mark-name">{label ?? spec.name}</span>}
    </span>
  )
}
