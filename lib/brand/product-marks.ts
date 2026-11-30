/**
 * Brand marks: the one place the header, Products menu, product heroes, product cards, the
 * showreel cards, the footer and the favicon read a mark from.
 *
 * Set: the refined Alphabet marks (review of 28.11.2026,
 * /Users/nyx/Projects/portlink/design/brand-family-2026-11-27/review-2026-11-28/REVIEW.md), copied
 * unedited into public/brand/marks/ by scripts/import-brand-family.mjs (`--check` in prebuild).
 * Adopted 28.11.2026 over the earlier FINAL set; to go back, point the paths below at that set.
 *
 * Rules (DIRECTION.md, "Symbol and asset contract"):
 *  - a navy tile always means a product: Platform is the P with a teal dot in the bowl, Wheelhouse
 *    the W with a teal board column, Embark the E with a teal gangway;
 *  - on navy grounds a product shows the light tile (`-on-navy`), never a navy tile on navy;
 *  - under 24px Platform uses its `-small` file (the full counter fill), so the dot never shrinks
 *    to a speck;
 *  - the company never sits on a tile: it signs with the traced Portlink wordmark, and its favicon
 *    is the bare P.
 */
export type ProductKey = 'platform' | 'embark' | 'wheelhouse'
export type Ground = 'light' | 'navy'
export type ProductMarkSpec = {
  /** The product name as a reader sees it. */
  name: string
  /** The tile beside the name, per ground. */
  mark: Record<Ground, string>
  /** The tile below SMALL_MARK_PX, where one exists. */
  small?: Record<Ground, string>
  /** Where the product's page lives. */
  href: string
}

const DIR = '/brand/marks'
/** Below this rendered size a product uses its small file (REVIEW.md, finding 6). */
export const SMALL_MARK_PX = 24
const tile = (name: string) => ({ light: `${DIR}/${name}-icon.svg`, navy: `${DIR}/${name}-icon-on-navy.svg` })

export const PRODUCT_MARKS: Record<ProductKey, ProductMarkSpec> = {
  platform: { name: 'Portlink Platform', mark: tile('platform'), small: { light: `${DIR}/platform-icon-small.svg`, navy: `${DIR}/platform-icon-on-navy-small.svg` }, href: '/platform/' },
  embark: { name: 'Embark', mark: tile('embark'), href: '/embark/' },
  wheelhouse: { name: 'Wheelhouse', mark: tile('wheelhouse'), href: '/wheelhouse/' },
}

/** The file a product shows at a rendered size on a ground. */
export function markFile(product: ProductKey, ground: Ground, px: number): string {
  const spec = PRODUCT_MARKS[product]
  return px < SMALL_MARK_PX && spec.small ? spec.small[ground] : spec.mark[ground]
}

/** The company's signature: the traced wordmark (viewBox 152.661 x 40), never a tile. */
export const COMPANY = {
  name: 'Portlink',
  href: '/',
  wordmark: { light: `${DIR}/portlink-wordmark.svg`, navy: `${DIR}/portlink-wordmark-on-navy.svg` } as Record<Ground, string>,
  wordmarkRatio: 152.661 / 40,
  favicon: `${DIR}/portlink-favicon.svg`,
  touchIcon: `${DIR}/portlink-touch-icon.svg`,
} as const
