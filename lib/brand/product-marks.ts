/**
 * Product marks: the one place the header Products menu, product heroes, product cards, the
 * showreel cards and the footer read a product's name and mark from.
 *
 * Brand family 1, "Alphabet", picked by David on 27.11.2026
 * (/Users/nyx/Projects/portlink/design/brand-family-2026-11-27/, README.md section 3): the products
 * are spelled in the P's own letter logic. Wheelhouse is a W of three board columns, Embark an E
 * whose middle arm runs past the stem as the gangway, and Platform, Portlink's own product, is
 * today's P on the same family tile. Files are copied unedited into public/brand/alphabet/ by
 * scripts/import-brand-family.mjs (`--check` in prebuild).
 *
 * Two grounds, so the three entries always look like one set:
 *  - light: the family app tile (navy plate, light letter, teal accent);
 *  - navy: the designed on-navy mark without a plate (light letter, bright teal accent).
 * The company itself (header, favicon) keeps the live Portlink icon from lib/brand/portlink-mark.ts.
 */
export type ProductKey = 'portlink' | 'platform' | 'embark' | 'wheelhouse'
export type Ground = 'light' | 'navy'
export type ProductMarkSpec = {
  /** The product name as a reader sees it. */
  name: string
  /** The mark beside the name, per ground. */
  mark: Record<Ground, string>
  /** Where the product's page lives. */
  href: string
}

const family = (name: string) => ({ light: `/brand/alphabet/${name}-icon.svg`, navy: `/brand/alphabet/${name}-mark-light.svg` })

export const PRODUCT_MARKS: Record<ProductKey, ProductMarkSpec> = {
  portlink: { name: 'Portlink', mark: { light: '/brand/portlink-icon.svg', navy: '/brand/alphabet/platform-mark-light.svg' }, href: '/' },
  platform: { name: 'Portlink Platform', mark: family('platform'), href: '/platform/' },
  embark: { name: 'Embark', mark: family('embark'), href: '/embark/' },
  wheelhouse: { name: 'Wheelhouse', mark: family('wheelhouse'), href: '/wheelhouse/' },
}
