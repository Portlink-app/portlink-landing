/**
 * Product marks: the one place the header Products menu, product heroes, product cards and the
 * showreel cards read a product's name and mark from (David, 27.11.2026).
 *
 * Today Portlink and Portlink Platform carry the live Portlink P (lib/brand/portlink-mark.ts).
 * Embark and Wheelhouse are neutral wordmark-only labels, deliberately: their marks wait for David's
 * pick among the five brand-family proposals in
 * /Users/nyx/Projects/portlink/design/brand-family-2026-11-27/ (README.md, svg/, sheets/).
 * To adopt the chosen family, give each product a `mark` here (an SVG in public/brand/) and change
 * nothing else; every consumer renders through components/brand/ProductMark.tsx.
 */
export type ProductKey = 'portlink' | 'platform' | 'embark' | 'wheelhouse'
export type ProductMarkSpec = {
  /** The product name as a reader sees it. */
  name: string
  /** A square mark beside the name, or null for a wordmark-only label. */
  mark: { src: string; alt: string } | null
  /** Where the product's page lives. */
  href: string
}

const P = { src: '/brand/portlink-icon.svg', alt: '' } as const

export const PRODUCT_MARKS: Record<ProductKey, ProductMarkSpec> = {
  portlink: { name: 'Portlink', mark: P, href: '/' },
  platform: { name: 'Portlink Platform', mark: P, href: '/platform/' },
  embark: { name: 'Embark', mark: null, href: '/embark/' },
  wheelhouse: { name: 'Wheelhouse', mark: null, href: '/wheelhouse/' },
}
