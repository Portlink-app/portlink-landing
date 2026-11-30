/**
 * Where each product capture shows its workspace name, so the visitor's name can stand in for it
 * (brand contract, fix plan step 6, BrandedCapture inside components/unified/CaptureFrame.tsx).
 * Boxes are in master pixels, measured with macOS Vision OCR on the masters in public/product-pages/d14
 * (28.11.2026): the sidebar workspace label, the one place each screen shows the name on a line of its
 * own. Breadcrumbs repeat the name with more text after it, so a longer name there would collide; they
 * keep the sample name. `bg` and `fg` are the sidebar ground and label colour sampled from the master.
 *
 * Name only, on every capture: Platform has no workspace colour (assessment decision 1), and Embark's
 * operator dashboard does not take the tenant colour either (its shell uses fixed D14 tokens; only the
 * public widget's opt-in brand look does: embark web/src/app/(widget)/w/[company]/page.tsx:117-121,
 * web/src/styles/tokens.d14.css). Tinting these screens would show a feature the products lack.
 */
export type CaptureName = { x: number; y: number; w: number; h: number; text: number; bg: string; fg: string; sample: string }

const PLATFORM: CaptureName = { x: 56, y: 104, w: 428, h: 40, text: 26, bg: '#0e284a', fg: '#afbdca', sample: 'Nordkyst Cruise Line' }
const EMBARK: CaptureName = { x: 144, y: 96, w: 340, h: 40, text: 26, bg: '#0e284a', fg: '#a3aec2', sample: 'Fjordland Adventures AS' }

/** Keyed by the master's file name (ProductEvidence.src basename). */
export const CAPTURE_NAMES: Record<string, CaptureName> = {
  'portlink-ch1-hero-readiness-2880x1800.webp': PLATFORM,
  'portlink-ch3-voyage-ais-2880x1800.webp': PLATFORM,
  'portlink-ch6-season-deployment-2880x1800.webp': PLATFORM,
  'embark-ch1-hero-departures-2880x1800.webp': EMBARK,
  'embark-ch3-dispatch-roster-2880x1800.webp': EMBARK,
  'embark-ch4-widget-invoicing-2880x1800.webp': EMBARK,
  'embark-ch6-operator-overview-2880x1800.webp': EMBARK,
}

export function captureName(src: string): CaptureName | undefined {
  return CAPTURE_NAMES[src.slice(src.lastIndexOf('/') + 1)]
}
