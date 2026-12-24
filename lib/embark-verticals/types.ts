import type { ProductSurfaceData } from '@/lib/product-surfaces'

export const EMBARK_TEMPLATE_IDS = ['atlas', 'basecamp', 'lumen', 'mercado', 'terminal'] as const
export type EmbarkTemplateId = (typeof EMBARK_TEMPLATE_IDS)[number]

export const VERTICAL_CLUSTERS = [
  {
    id: 'maritime',
    label: 'Maritime & Water',
    summary: 'Boats, ribs, kayaks, sailing charters and floating saunas running on fixed water capacity.',
  },
  {
    id: 'arctic',
    label: 'Arctic, Snow & Mountain',
    summary: 'Aurora tours, husky sleds, snowmobiles, glacier walks, rafting and backcountry ski guiding.',
  },
  {
    id: 'city-land',
    label: 'City, Food & Land',
    summary: 'Walking tours, tastings, e-bike fleets, day coaches and wildlife photography trips.',
  },
  {
    id: 'experiences',
    label: 'Venues & Adventure Parks',
    summary: 'Breweries, wineries, distilleries, ziplines, climbing parks and via ferrata courses.',
  },
] as const

export type VerticalClusterId = (typeof VERTICAL_CLUSTERS)[number]['id']

export const APPROVED_VERTICAL_CATALOG = [
  { slug: 'rib-boat-tours', name: 'RIB and speedboat safaris', cluster: 'maritime', template: 'basecamp' },
  { slug: 'boat-sightseeing', name: 'Fjord and sightseeing boat cruises', cluster: 'maritime', template: 'atlas' },
  { slug: 'whale-watching', name: 'Whale watching and marine wildlife', cluster: 'maritime', template: 'basecamp' },
  { slug: 'kayak-tours', name: 'Sea kayaking and canoe tours', cluster: 'maritime', template: 'basecamp' },
  { slug: 'fishing-charters', name: 'Fishing charters and sea angling', cluster: 'maritime', template: 'basecamp' },
  { slug: 'sailing-charters', name: 'Sailing charters and yacht tours', cluster: 'maritime', template: 'lumen' },
  { slug: 'floating-saunas', name: 'Floating saunas and wellness', cluster: 'maritime', template: 'lumen' },
  { slug: 'northern-lights-tours', name: 'Northern lights and aurora chasing', cluster: 'arctic', template: 'terminal' },
  { slug: 'dog-sledding', name: 'Dog sledding and husky safaris', cluster: 'arctic', template: 'basecamp' },
  { slug: 'snowmobile-tours', name: 'Snowmobile and Arctic expeditions', cluster: 'arctic', template: 'basecamp' },
  { slug: 'glacier-hiking-tours', name: 'Guided hiking and glacier walks', cluster: 'arctic', template: 'basecamp' },
  { slug: 'rafting-tours', name: 'Rafting, canyoning and river trips', cluster: 'arctic', template: 'basecamp' },
  { slug: 'ski-touring', name: 'Ski guiding and backcountry tours', cluster: 'arctic', template: 'lumen' },
  { slug: 'walking-tours', name: 'Guided walking and heritage tours', cluster: 'city-land', template: 'atlas' },
  { slug: 'food-tours', name: 'Food, drink and tasting tours', cluster: 'city-land', template: 'mercado' },
  { slug: 'bike-tours', name: 'E-bike and guided cycling tours', cluster: 'city-land', template: 'terminal' },
  { slug: 'bus-day-tours', name: 'Bus, coach and day trips', cluster: 'city-land', template: 'atlas' },
  { slug: 'wildlife-photography-tours', name: 'Wildlife and photography safaris', cluster: 'city-land', template: 'atlas' },
  { slug: 'brewery-winery-tours', name: 'Winery, brewery and distillery tours', cluster: 'experiences', template: 'mercado' },
  { slug: 'zipline-adventure-parks', name: 'Adventure parks, zipline and via ferrata', cluster: 'experiences', template: 'terminal' },
] as const satisfies readonly {
  slug: string
  name: string
  cluster: VerticalClusterId
  template: EmbarkTemplateId
}[]

export type ApprovedVerticalSlug = (typeof APPROVED_VERTICAL_CATALOG)[number]['slug']

export const APPROVED_VERTICAL_SLUGS: readonly ApprovedVerticalSlug[] = APPROVED_VERTICAL_CATALOG.map((v) => v.slug)

export function isEmbarkTemplateId(value: string): value is EmbarkTemplateId {
  return (EMBARK_TEMPLATE_IDS as readonly string[]).includes(value)
}

export function isApprovedVerticalSlug(value: string): value is ApprovedVerticalSlug {
  return (APPROVED_VERTICAL_SLUGS as readonly string[]).includes(value)
}

export interface VerticalPhotoDerivative {
  src: string
  width: number
  height: number
}

export interface VerticalPhotoAsset {
  id: string
  src: string
  width: number
  height: number
  alt: string
  caption: string
  focus: { x: number; y: number }
  derivatives: readonly VerticalPhotoDerivative[]
}

export interface VerticalResourceOption {
  id: 'primary' | 'expanded'
  name: string
  capacity: number
  location: string
  typeLabel: string
  buttonLabel: string
}

export interface VerticalGuideOption {
  id: 'lead' | 'backup'
  name: string
  shortName: string
  langs: string
  cert: string
}

export interface VerticalGuestRow {
  id: string
  label: string
  pax: number
  channel: string
  payment: string
  defaultChecked: boolean
}

export interface VerticalOperationsScenario {
  operatorFallback: string
  defaultAccentHex: string
  resourceControlLabel: string
  resourceAriaLabel: string
  guideControlLabel: string
  guideAriaLabel: string
  allocationControlLabel: string
  allocationOffLabel: string
  allocationOnLabel: string
  dateTimeLabel: string
  departureTitle: string
  phoneShortTitle: string
  phoneTimeLabel: string
  boardingMeterLabel: string
  unitLabelPlural: string
  resourceKpiLabel: string
  guideKpiLabel: string
  checkedInBadgeLabel: string
  allCheckedLabel: string
  phoneAllCheckedLabel: string
  footerNote: string
  resources: Record<'primary' | 'expanded', VerticalResourceOption>
  guides: Record<'lead' | 'backup', VerticalGuideOption>
  baseGuests: readonly VerticalGuestRow[]
  extraAllocationRow: VerticalGuestRow
}

export interface VerticalTradeScenario {
  operatorFallback: string
  defaultAccentHex: string
  sideATitle: string
  sideASubtitle: string
  arrivalLabel: string
  arrivalSub: string
  arrivalTime: string
  excursions: readonly { title: string; sub: string; seats: string }[]
  sideBSubtitle: string
  portsBadge: string
  requestTitle: string
  requestSub: string
  requestAmount: string
  allocationSub: string
  confirmedNote: string
  pendingNote: string
}

export interface VerticalGroupQuoteScenario {
  operatorFallback: string
  defaultAccentHex: string
  channelLabel: string
  inquiryTitle: string
  inquiryClient: string
  inquiryMeta: string
  sessionTitle: string
  sessionSlot: string
  resourceName: string
  guestCount: string
  subtotal: string
  vatNote: string
  totalAmount: string
  giftCardTitle: string
  giftCardMeta: string
  giftCardValue: string
  partnerPortalNote: string
}

export interface VerticalWidgetSlot {
  id: string
  time: string
  seatsLeft: number
  resourceLabel: string
}

export interface VerticalWidgetAddon {
  id: string
  label: string
  price: number
  perGuest: boolean
}

export interface VerticalWidgetScenario {
  operatorFallback: string
  defaultAccentHex: string
  templateId: EmbarkTemplateId
  templateLabel: string
  templateSummary: string
  tourTitle: string
  duration: string
  meetingPoint: string
  currency: 'NOK' | 'EUR'
  unitPrice: number
  vatLabel: string
  defaultGuests: number
  maxGuests: number
  dates: readonly { id: string; label: string; iso: string }[]
  slots: readonly VerticalWidgetSlot[]
  addons: readonly VerticalWidgetAddon[]
}

export interface VerticalPainProof {
  title: string
  pain: string
  fix: string
}

export interface VerticalPricingConfig {
  /** Qualitative by default; flip showPublicPrices when approved numbers go live. */
  showPublicPrices: boolean
  heading: string
  summary: string
  highlights: readonly string[]
}

export interface VerticalConfig {
  slug: ApprovedVerticalSlug
  name: string
  shortLabel: string
  /** Lower-case noun phrase for the operations sample caption: "Sample {sampleLabel}, not a live account." Keeps RIB and proper nouns as written. */
  sampleLabel: string
  cluster: VerticalClusterId
  template: EmbarkTemplateId
  seo: {
    title: string
    description: string
    keywords: readonly string[]
  }
  hero: {
    h1: string
    lead: string
    primaryCtaLabel: string
    secondaryCtaLabel: string
    photoKey: string
    surface: ProductSurfaceData
  }
  operations: {
    heading: string
    lead: string
    scenario: VerticalOperationsScenario
  }
  widget: {
    heading: string
    lead: string
    photoKey: string
    scenario: VerticalWidgetScenario
  }
  proofs: {
    heading: string
    lead: string
    items: readonly [VerticalPainProof, VerticalPainProof, VerticalPainProof]
  }
  payments: {
    heading: string
    lead: string
    surface: ProductSurfaceData
  }
  growthChannel:
    | {
        kind: 'cruise-trade'
        heading: string
        lead: string
        scenario: VerticalTradeScenario
      }
    | {
        kind: 'group-quotes'
        heading: string
        lead: string
        scenario: VerticalGroupQuoteScenario
      }
  resources: {
    heading: string
    lead: string
    docHrefs: readonly string[]
  }
  pricing: VerticalPricingConfig
  walkthrough: {
    heading: string
    description: string
  }
}
