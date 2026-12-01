import { EMBARK_D14_ASSETS, PORTLINK_D14_ASSETS } from '../components/product/d14Assets'
import type { SurfaceKey } from './product-surfaces'

export type ProductEvidence = {
  src: string
  width: number
  height: number
  aspectRatio: number
  alt: string
  product: 'platform' | 'embark' | 'wheelhouse'
  route: '/platform/' | '/embark/' | '/wheelhouse/'
  source: string
  captureDate: string | null
  provenance: string
  status: 'historical-product-example'
  caption: string
  derivatives: readonly { src: string; width: number; height: number }[]
  /** The screen as captured: its layout width in CSS px and its body text size (for readableWidth). */
  capture: { cssWidth: number; textPx: number }
  /** Centre of the part a cropped box shows by default, as fractions of the capture. */
  focus: { x: number; y: number }
  /** The same records as a coded surface, for phones and for captures too soft at 2x. */
  surface: SurfaceKey
}

/** Displayed width (CSS px) at which the capture's own text renders at 11 px (scripts/check-rasters.mjs). */
export function readableWidth(asset: ProductEvidence): number {
  return Math.ceil(asset.capture.cssWidth * 11 / asset.capture.textPx) + 2
}

/** Sharp at 2x: the file has enough pixels to fill readableWidth on a 2x screen. */
export function isSharp(asset: ProductEvidence): boolean {
  return asset.width >= readableWidth(asset) * 2
}

export const EVIDENCE_WIDTHS = [640, 960, 1440, 1920, 2880] as const

function evidence(
  asset: Omit<ProductEvidence, 'status' | 'derivatives' | 'aspectRatio' | 'capture' | 'focus' | 'surface'> & Partial<Pick<ProductEvidence, 'capture' | 'focus'>> & { surface: SurfaceKey },
  derivativeDirectory: string,
): ProductEvidence {
  const filename = asset.src.slice(asset.src.lastIndexOf('/') + 1).replace(/\.[^.]+$/, '')
  const widths = [...EVIDENCE_WIDTHS.filter(width => width < asset.width), asset.width]
  return {
    ...asset,
    capture: asset.capture ?? { cssWidth: 1440, textPx: 13 },
    focus: asset.focus ?? { x: 0.5, y: 0.5 },
    aspectRatio: asset.width / asset.height,
    status: 'historical-product-example',
    derivatives: widths.map(width => ({
      src: `${derivativeDirectory}/${filename}-${width}.webp`,
      width,
      height: Math.round(asset.height * width / asset.width),
    })),
  }
}

function d14(
  asset: { desktop: string; width: number; height: number; alt: string },
  product: 'platform' | 'embark',
  surface: SurfaceKey,
  focus?: ProductEvidence['focus'],
  capture?: ProductEvidence['capture'],
): ProductEvidence {
  return evidence({
    surface, focus, capture,
    src: asset.desktop,
    width: asset.width,
    height: asset.height,
    alt: asset.alt,
    product,
    route: product === 'platform' ? '/platform/' : '/embark/',
    source: `portlink-landing/public${asset.desktop}`,
    captureDate: null,
    provenance: 'Existing D14 registry. Historical master set: PORTLINK_PRODUCT_LANDING_REFS_2026-11-05/phase5-assets-d14. Exact capture timestamp is not independently established.',
    caption: `${product === 'platform' ? 'Portlink Platform' : 'Embark'} product example. Historical demonstration data.`,
  }, '/product-pages/d14/responsive')
}

export const WHEELHOUSE_ORIGINALS = {
  board: { filename: 'A09-cl-cl-wheelhouse-1440-dark.jpg', width: 1440, height: 1210, sha256: 'acb60753581f8c744034f9dbac45a7566ae1da7ae912d78f9752e1e7b745e8c7', alt: 'Historical Wheelhouse board with task lanes and linked records' },
  timeline: { filename: 'A08-cl-wheelhouse-timeline-1440-dark.jpg', width: 1440, height: 900, sha256: 'd20f40925b1b464926310a6bb197c9734ee85a6244e58aaa5c0c32f6f539ca41', alt: 'Historical Wheelhouse timeline with tasks scheduled at points in time' },
  pipeline: { filename: 'A09-cl-wheelhouse-pipeline-1440-dark.jpg', width: 1440, height: 1105, sha256: 'cfd02d00206c5bec1879c6468da8b874585c43606d941f66c3620a02cca3f341', alt: 'Historical Wheelhouse pipeline view with commercial records' },
  calendar: { filename: 'A08-cl-wheelhouse-calendar-1440-dark.jpg', width: 1440, height: 900, sha256: '4705191139ac2d23b6ca6efce9ed824cf1a9ec96645270b54aabf32f9d73b212', alt: 'Historical Wheelhouse calendar showing scheduled work' },
  mobile: { filename: 'A09-cl-cl-wheelhouse-390-dark.jpg', width: 390, height: 1307, sha256: '1089277d14a6a5e56400120ee94085317119fc052fd6ca6ebf9501f6842bcd8d', alt: 'Historical Wheelhouse mobile web board, shown at its complete portrait aspect ratio' },
} as const

const WHEELHOUSE_SURFACE = { board: 'board', timeline: 'timeline', pipeline: 'pipeline', calendar: 'calendar', mobile: 'board' } as const satisfies Record<keyof typeof WHEELHOUSE_ORIGINALS, SurfaceKey>

function wheelhouse(key: keyof typeof WHEELHOUSE_ORIGINALS): ProductEvidence {
  const original = WHEELHOUSE_ORIGINALS[key]
  return evidence({
    surface: WHEELHOUSE_SURFACE[key],
    capture: key === 'mobile' ? { cssWidth: 390, textPx: 13 } : { cssWidth: 1440, textPx: 13 },
    src: `/wheelhouse/${original.filename.replace('.jpg', '-portlink.jpg')}`,
    width: original.width,
    height: original.height,
    alt: original.alt,
    product: 'wheelhouse',
    route: '/wheelhouse/',
    source: `portlink-platform/docs/redesign-shots/${original.filename}`,
    captureDate: '2026-09-06',
    provenance: 'Historical corpus: portlink-platform/docs/a11y/manifest.json, source b32bde7b, capturedAt 2026-09-06T04:27:09.152Z, frozen data 2026-09-03T16:54:32.124Z. Not a fresh production capture.',
    caption: key === 'mobile'
      ? 'Wheelhouse mobile web example, September 2026. Historical demonstration data.'
      : 'Wheelhouse product example, September 2026. Historical demonstration data.',
  }, '/wheelhouse/responsive')
}

const gangway = PORTLINK_D14_ASSETS.ch4GangwaySignoff

/** Plain alt text for the unified routes; the shared D14 registry keeps its own for the topic pages. */
const ALT = {
  readiness: 'Port-call readiness for MS Aster Brisa at Bergen, with checklist, services and activity on one record',
  voyage: 'Voyage planning chart with a multi-port route along the Norwegian coast and its waypoint list',
  gangway: 'Departure report on a phone, with port agent and master signatures',
  deployment: 'Season deployment view listing calls across several vessels with readiness for each',
  departures: 'Embark departures board for a tour operator, with boats, capacity and bookings for the day',
  dispatch: 'Embark dispatch view assigning boats and guides to departures',
  bookings: 'Embark booking widget on an operator website beside booking and payment records',
  operator: 'Embark operator overview with departures and bookings across the season',
} as const

export const UNIFIED_MEDIA = {
  // Focus points are the centre of the components a cropped box should keep whole (fix step 3).
  readiness: d14({ ...PORTLINK_D14_ASSETS.ch1Hero, alt: ALT.readiness }, 'platform', 'readiness', { x: 0.42, y: 0.45 }),
  voyage: d14({ ...PORTLINK_D14_ASSETS.ch3VoyageAis, alt: ALT.voyage }, 'platform', 'voyage', { x: 0.55, y: 0.5 }),
  gangway: d14({ desktop: gangway.mobile, width: gangway.mobileWidth, height: gangway.mobileHeight, alt: ALT.gangway }, 'platform', 'gangway', { x: 0.5, y: 0.3 }, { cssWidth: 390, textPx: 12 }),
  deployment: d14({ ...PORTLINK_D14_ASSETS.ch6Deployment, alt: ALT.deployment }, 'platform', 'deployment', { x: 0.22, y: 0.0 }),
  departures: d14({ ...EMBARK_D14_ASSETS.ch1Hero, alt: ALT.departures }, 'embark', 'departures', { x: 0.45, y: 0.45 }),
  dispatch: d14({ ...EMBARK_D14_ASSETS.ch3DispatchRoster, alt: ALT.dispatch }, 'embark', 'dispatch', { x: 0.5, y: 0.45 }),
  bookings: d14({ ...EMBARK_D14_ASSETS.ch4WidgetInvoicing, alt: ALT.bookings }, 'embark', 'bookings', { x: 0.22, y: 0.0 }),
  operator: d14({ ...EMBARK_D14_ASSETS.ch6OperatorOverview, alt: ALT.operator }, 'embark', 'operator', { x: 0.5, y: 0.4 }),
  wheelhouseBoard: wheelhouse('board'),
  wheelhouseTimeline: wheelhouse('timeline'),
  wheelhousePipeline: wheelhouse('pipeline'),
  wheelhouseCalendar: wheelhouse('calendar'),
  wheelhouseMobile: wheelhouse('mobile'),
} as const

export function evidenceSrcSet(asset: ProductEvidence): string {
  return asset.derivatives.map(image => `${image.src} ${image.width}w`).join(', ')
}
