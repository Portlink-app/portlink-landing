import {
  contextualPhotoSrcSet,
  focusAttribute,
  focusObjectPosition,
  getContextualPhoto,
  type ContextualPhotoId,
} from './contextual-media'
import { getVerticalPhoto, verticalPhotoSrcSet } from './embark-verticals/media'
import type { SurfaceKey } from './product-surfaces'

export interface EditorialPhoto {
  id: string
  src: string
  srcSet: string
  width: number
  height: number
  alt: string
  caption: string
  focus: { x: number; y: number }
}

export type EditorialPhotoRef =
  | { source: 'contextual'; id: ContextualPhotoId }
  | { source: 'vertical'; id: string }

export interface GuideMediaSpec {
  photo: EditorialPhotoRef
  surface: SurfaceKey
}

export interface HelpCategoryMediaSpec {
  photo: EditorialPhotoRef
  surface: SurfaceKey
}

export interface TopicWorkflowStep {
  title: string
  detail: string
}

export interface TopicMediaSpec {
  photo: EditorialPhotoRef
  surface: SurfaceKey
  caption: string
  steps: readonly TopicWorkflowStep[]
}

export function resolveEditorialPhoto(ref: EditorialPhotoRef): EditorialPhoto {
  if (ref.source === 'contextual') {
    const photo = getContextualPhoto(ref.id)
    return {
      id: photo.id,
      src: photo.src,
      srcSet: contextualPhotoSrcSet(photo),
      width: photo.width,
      height: photo.height,
      alt: photo.alt,
      caption: photo.caption,
      focus: photo.focus,
    }
  }
  const photo = getVerticalPhoto(ref.id)
  return {
    id: photo.id,
    src: photo.src,
    srcSet: verticalPhotoSrcSet(photo),
    width: photo.width,
    height: photo.height,
    alt: photo.alt,
    caption: photo.caption,
    focus: photo.focus,
  }
}

export const DOC_INDEX_HERO: Record<'guides' | 'help', { photo: EditorialPhotoRef; surface: SurfaceKey }> = {
  guides: {
    photo: { source: 'contextual', id: 'embark-guides-env' },
    surface: 'operator',
  },
  help: {
    photo: { source: 'contextual', id: 'embark-office-ots' },
    surface: 'departures',
  },
}

export const PRODUCT_GUIDE_HERO: Record<'platform' | 'wheelhouse' | 'embark', GuideMediaSpec> = {
  platform: {
    photo: { source: 'contextual', id: 'platform-bridge-env' },
    surface: 'readiness',
  },
  wheelhouse: {
    photo: { source: 'contextual', id: 'wheelhouse-desk-ots' },
    surface: 'pipeline',
  },
  embark: {
    photo: { source: 'contextual', id: 'embark-guides-env' },
    surface: 'operator',
  },
}

export const RESOURCES_INDEX_HERO: GuideMediaSpec = {
  photo: { source: 'contextual', id: 'platform-ops-ots' },
  surface: 'readiness',
}

export const GUIDE_MEDIA: Record<string, GuideMediaSpec> = {
  'cruise-port-call-process-and-coordination': {
    photo: { source: 'contextual', id: 'agent-gangway-ots' },
    surface: 'readiness',
  },
  'avoid-overbooking-boat-tours': {
    photo: { source: 'vertical', id: 'boat-sightseeing-experience' },
    surface: 'dispatch',
  },
  'direct-bookings-without-ota-commission': {
    photo: { source: 'contextual', id: 'embark-skipper-env' },
    surface: 'bookings',
  },
  'fareharbor-and-bokun-alternatives': {
    photo: { source: 'vertical', id: 'fishing-charters-hero' },
    surface: 'operator',
  },
  'reduce-no-shows-on-tours': {
    photo: { source: 'vertical', id: 'whale-watching-experience' },
    surface: 'departures',
  },
  'rib-and-boat-tour-booking-system': {
    photo: { source: 'vertical', id: 'rib-boat-tours-hero' },
    surface: 'dispatch',
  },
  'sell-gift-cards-for-tours': {
    photo: { source: 'vertical', id: 'northern-lights-tours-hero' },
    surface: 'bookings',
  },
  'sell-shore-excursions-to-cruise-passengers': {
    photo: { source: 'contextual', id: 'platform-bridge-env' },
    surface: 'departures',
  },
  'weather-cancellation-policy-for-boat-tours': {
    photo: { source: 'vertical', id: 'rib-boat-tours-experience' },
    surface: 'departures',
  },
}

export const HELP_CATEGORY_MEDIA: Record<string, HelpCategoryMediaSpec> = {
  'getting-started': {
    photo: { source: 'vertical', id: 'kayak-tours-hero' },
    surface: 'operator',
  },
  'selling-online': {
    photo: { source: 'vertical', id: 'walking-tours-hero' },
    surface: 'bookings',
  },
  payments: {
    photo: { source: 'vertical', id: 'floating-saunas-hero' },
    surface: 'bookings',
  },
  bookings: {
    photo: { source: 'vertical', id: 'boat-sightseeing-hero' },
    surface: 'bookings',
  },
  departures: {
    photo: { source: 'contextual', id: 'embark-guides-env' },
    surface: 'departures',
  },
  'on-tour': {
    photo: { source: 'contextual', id: 'embark-pier-ots' },
    surface: 'dispatch',
  },
  invoicing: {
    photo: { source: 'vertical', id: 'bus-day-tours-hero' },
    surface: 'bookings',
  },
  cruise: {
    photo: { source: 'contextual', id: 'agent-harbour-env' },
    surface: 'departures',
  },
}

export const TOPIC_MEDIA: Record<string, TopicMediaSpec> = {
  planning: {
    photo: { source: 'contextual', id: 'platform-bridge-env' },
    surface: 'deployment',
    caption: 'Cruise vessel on a Norwegian fjord approach where berth timing, pilotage and shore services meet.',
    steps: [
      {
        title: 'Set the proposed itinerary',
        detail: 'Plot vessel calls, arrival windows and typical seasonal conditions in one shared plan.',
      },
      {
        title: 'Run parallel team reviews',
        detail: 'Marine operations, shorex and commercial teams review the same proposed call without overwriting each other.',
      },
      {
        title: 'Carry the plan into port calls',
        detail: 'When a call is ready, its schedule and notes become the live record for agent appointment and readiness.',
      },
    ],
  },
  coordination: {
    photo: { source: 'contextual', id: 'agent-gangway-ots' },
    surface: 'readiness',
    caption: 'Port agent confirming pilotage, towage and dual gangway signatures alongside before departure.',
    steps: [
      {
        title: 'Appoint the port agent on the call',
        detail: 'One request staffs the existing call record so berth, pilotage and clearance tasks never split across emails.',
      },
      {
        title: 'Track services and shore requests',
        detail: 'Every towage slot, fresh-water delivery and DMC excursion quote stays tied to the vessel visit.',
      },
      {
        title: 'Sign the departure report at the gangway',
        detail: 'Agent and master confirm recorded quantities on mobile before sailing, feeding the draft final account.',
      },
    ],
  },
  accounts: {
    photo: { source: 'contextual', id: 'platform-ops-ots' },
    surface: 'gangway',
    caption: 'Fleet planner comparing the approved proforma disbursement account against recorded consumption.',
    steps: [
      {
        title: 'Approve the proforma estimate',
        detail: 'Review the agent estimate on the call record before arrival, with every tariff line visible.',
      },
      {
        title: 'Match against signed consumption',
        detail: 'Recorded pilotage, towage and fresh-water figures from the gangway report flow directly into reconciliation.',
      },
      {
        title: 'Inspect every variance line by line',
        detail: 'See exactly what changed, such as unused tug overtime, before approving the final account.',
      },
    ],
  },
  departures: {
    photo: { source: 'contextual', id: 'embark-guides-env' },
    surface: 'departures',
    caption: 'Guided sea-kayak departure gliding in formation across deep Nordic coastal water.',
    steps: [
      {
        title: 'Schedule departures by season',
        detail: 'Build recurring schedules tied to real boats, vehicles and cruise ship all-aboard times.',
      },
      {
        title: 'Assign vessels and guides',
        detail: 'See missing crew and overlapping hull bookings days ahead before guests reach the quay.',
      },
      {
        title: 'Run the live day manifest',
        detail: 'Office dispatch and guides on the pier share the same guest list, weather forecast and departure status.',
      },
    ],
  },
  capacity: {
    photo: { source: 'contextual', id: 'embark-pier-ots' },
    surface: 'dispatch',
    caption: 'Guide checking guests in on the pier with live seat counts and an on-tour log on mobile.',
    steps: [
      {
        title: 'Tie seats to the assigned hull',
        detail: 'Every channel books against one live seat count derived from the vessel running the departure.',
      },
      {
        title: 'Surface shortages immediately',
        detail: 'When a boat swaps or capacity drops, unresolved guests are highlighted clearly for a human decision.',
      },
      {
        title: 'Check in or adjust on the quay',
        detail: 'Scan QR tickets, board groups and swap vessels without double-selling a single life jacket.',
      },
    ],
  },
  bookings: {
    photo: { source: 'contextual', id: 'embark-office-ots' },
    surface: 'bookings',
    caption: 'Operations manager balancing direct website bookings, group invoices and Nordic payments in Embark.',
    steps: [
      {
        title: 'Capture direct bookings on your site',
        detail: 'Guests pick a departure and pay by card or Vipps MobilePay in your own website booking widget.',
      },
      {
        title: 'Keep group invoices distinct',
        detail: 'Group requests, invoice arrangements and confirmed settlement stay explicitly separated until paid.',
      },
      {
        title: 'Reconcile straight to accounting',
        detail: 'Export clean payouts, invoices and gift card balances to Fiken, Tripletex or e-conomic.',
      },
    ],
  },
}

export function getGuideMedia(slug: string, product?: 'platform' | 'wheelhouse' | 'embark'): GuideMediaSpec {
  const spec = GUIDE_MEDIA[slug]
  if (spec) return spec
  if (product) return PRODUCT_GUIDE_HERO[product]
  throw new Error(`Missing guide media mapping for slug: ${slug}`)
}

export function getHelpCategoryMedia(categoryId: string): HelpCategoryMediaSpec {
  const spec = HELP_CATEGORY_MEDIA[categoryId]
  if (!spec) throw new Error(`Missing help category media mapping for category: ${categoryId}`)
  return spec
}

export function getTopicMedia(topicId: string): TopicMediaSpec {
  const spec = TOPIC_MEDIA[topicId]
  if (!spec) throw new Error(`Missing topic media mapping for topic: ${topicId}`)
  return spec
}

export { focusAttribute, focusObjectPosition }
