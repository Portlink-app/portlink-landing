import { MARITIME_VERTICALS } from './clusters/maritime'
import { CITY_LAND_VERTICALS } from './clusters/city-land'
import { APPROVED_VERTICAL_CATALOG, type ApprovedVerticalSlug, type VerticalConfig } from './types'

/**
 * Published Embark vertical landing pages.
 * Wave 1 ships 3 diverse pilot verticals across Maritime/Cruise, Maritime/Wellness, and City/Food.
 * Wave 2 populates the remaining 17 verticals from APPROVED_VERTICAL_CATALOG.
 */
export const PUBLISHED_VERTICALS: readonly VerticalConfig[] = [
  ...MARITIME_VERTICALS,
  ...CITY_LAND_VERTICALS,
]

const bySlug = new Map<string, VerticalConfig>(PUBLISHED_VERTICALS.map((v) => [v.slug, v]))

export function getVertical(slug: string): VerticalConfig | undefined {
  return bySlug.get(slug)
}

export function publishedVerticalSlugs(): readonly ApprovedVerticalSlug[] {
  return PUBLISHED_VERTICALS.map((v) => v.slug)
}

export function isPublishedVertical(slug: string): boolean {
  return bySlug.has(slug)
}

export function verticalHref(slug: ApprovedVerticalSlug): string {
  return `/embark/for/${slug}/`
}

export { APPROVED_VERTICAL_CATALOG }
