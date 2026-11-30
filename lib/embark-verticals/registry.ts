import { MARITIME_VERTICALS } from './clusters/maritime'
import { ARCTIC_VERTICALS } from './clusters/arctic'
import { CITY_LAND_VERTICALS } from './clusters/city-land'
import { EXPERIENCES_VERTICALS } from './clusters/experiences'
import { APPROVED_VERTICAL_CATALOG, type ApprovedVerticalSlug, type VerticalConfig } from './types'

/**
 * All 20 published Embark tour operator vertical landing pages across 4 clusters.
 */
export const PUBLISHED_VERTICALS: readonly VerticalConfig[] = [
  ...MARITIME_VERTICALS,
  ...ARCTIC_VERTICALS,
  ...CITY_LAND_VERTICALS,
  ...EXPERIENCES_VERTICALS,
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
