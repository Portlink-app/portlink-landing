/* eslint-disable @next/next/no-img-element */
/**
 * A product's name with its mark, from lib/brand/product-marks.ts. Server-safe. With no mark set the
 * label is the name alone (wordmark-only), so adopting a brand family is a data change there.
 */
import { PRODUCT_MARKS, type ProductKey } from '@/lib/brand/product-marks'

export default function ProductMark({ product, size = 24, className, showName = true }: { product: ProductKey; size?: number; className?: string; showName?: boolean }) {
  const spec = PRODUCT_MARKS[product]
  return (
    <span className={['product-mark', className].filter(Boolean).join(' ')} data-product={product} data-has-mark={spec.mark ? '' : undefined} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5em' }}>
      {spec.mark && <img src={spec.mark.src} width={size} height={size} alt={showName ? '' : spec.name} />}
      {showName && <span className="product-mark-name">{spec.name}</span>}
    </span>
  )
}
