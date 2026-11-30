'use client'
/**
 * The visitor's company name wherever a product example or screenshot shows a workspace name (brand
 * contract, fix plan step 6). Server HTML carries the fallback; the pre-paint script
 * (visitor-script.ts) writes the stored name into this span while the document is parsed, so the name
 * is there at DOMContentLoaded (E7). suppressHydrationWarning keeps that text through hydration, then
 * the store renders the same name. Single line with ellipsis and the full name in `title` (E6);
 * `clamp` allows two lines, for titles. `dir="auto"` keeps Arabic and Hebrew names in their own order.
 */
import { useBrand } from './useBrand'

export default function VisitorName({ fallback, clamp = false }: { fallback: string; clamp?: boolean }) {
  const name = useBrand().brand.companyName
  return (
    // The outer span is an inline grid on a minmax(0, max-content) track: it adds nothing to its parent's
    // min-content width (so a long name can never widen a card or the page) and grows to the name's width
    // where there is room. The inner span carries the text, the ellipsis and the pre-paint fill.
    <span className="vn" data-clamp={clamp ? '' : undefined}>
      <span data-visitor-name="" dir="auto" title={name || undefined} suppressHydrationWarning>
        {name || fallback}
      </span>
    </span>
  )
}
