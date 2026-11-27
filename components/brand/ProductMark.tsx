/* eslint-disable @next/next/no-img-element */
/**
 * A product's mark and name, from lib/brand/product-marks.ts. Server-safe. `ground` picks the light
 * tile or the plate-less on-navy mark; `label` replaces the visible name (the mark stays decorative,
 * so a link reads its text once). Never below 16px: the family is drawn to read from 16px.
 */
import { PRODUCT_MARKS, type Ground, type ProductKey } from '@/lib/brand/product-marks'

export default function ProductMark({ product, size = 24, className, showName = true, ground = 'light', label }: {
  product: ProductKey; size?: number; className?: string; showName?: boolean; ground?: Ground; label?: string
}) {
  const spec = PRODUCT_MARKS[product]
  const px = Math.max(16, size)
  return (
    <span className={['product-mark', className].filter(Boolean).join(' ')} data-product={product} data-ground={ground} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5em' }}>
      <img src={spec.mark[ground]} width={px} height={px} alt={showName ? '' : spec.name} style={{ flex: 'none' }} />
      {showName && <span className="product-mark-name">{label ?? spec.name}</span>}
    </span>
  )
}
