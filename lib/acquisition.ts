/**
 * Public discovery-to-product handoff. This chooses a destination, never an entitlement.
 * Existing scene role IDs map to the Platform catalogue; no prices or trial clocks live here.
 * See docs/ACQUISITION.md for source pins and the still-assisted product boundaries.
 */
import type { PortCallRole } from '@/components/sections/portCallStory'
import { validateBrand, validateLocalePreference } from './acquisition-preferences'
import {
  isApprovedVerticalSlug,
  isEmbarkTemplateId,
  type ApprovedVerticalSlug,
  type EmbarkTemplateId,
} from './embark-verticals/types'

type SelfServeSegment = 'cruise_line' | 'port_agent' | 'dmc'
type EmbarkAudience = 'operator' | 'tour'
const platformSegments: Record<PortCallRole, SelfServeSegment | null> = {
  cruise: 'cruise_line',
  agent: 'port_agent',
  tour: 'dmc',
  vessel: null,
}
const embarkAudiences = new Set<EmbarkAudience>(['operator', 'tour'])

export type AcquisitionEntry =
  | { kind: 'trial'; href: string; product: 'platform'; segment: SelfServeSegment }
  | { kind: 'trial'; href: string; product: 'embark'; audience: EmbarkAudience; preferencesUrl: string }
  | { kind: 'assisted'; href: '/#access' }

export interface BrandHandoffPayload {
  intent: 'preferences'
  company?: string
  brand_primary?: string
  template_id?: EmbarkTemplateId
  vertical?: ApprovedVerticalSlug
  lang?: string
}

export interface BrandHandoffContext {
  templateId?: string | null
  vertical?: string | null
  lang?: string | null
}

export interface BrandHandoffForm {
  action: string
  method: 'POST'
  fields: BrandHandoffPayload
}

const assisted: AcquisitionEntry = { kind: 'assisted', href: '/#access' }

/** Only an explicitly configured HTTPS origin can receive a product handoff. */
function configuredOrigin(value: string | null | undefined): string | null {
  if (!value) return null
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password ||
        url.pathname !== '/' || url.search || url.hash) return null
    return url.origin
  } catch {
    return null
  }
}

/**
 * Bounded "Your brand" projection for Embark's POST /api/signup receiver (SIGNUP-PREFERENCES.md).
 * Unknown fields, tenant IDs and arbitrary parameters are discarded; returns null if nothing valid is set.
 * Optional allowlisted `templateId` and `vertical` context can also trigger a POST preferences handoff.
 */
export function resolveBrandHandoff(input: unknown, context?: BrandHandoffContext): BrandHandoffPayload | null {
  const brand = validateBrand(input)
  const templateId = context?.templateId && isEmbarkTemplateId(context.templateId) ? context.templateId : undefined
  const vertical = context?.vertical && isApprovedVerticalSlug(context.vertical) ? context.vertical : undefined
  const lang = context?.lang ? (validateLocalePreference(context.lang) ?? undefined) : undefined
  if (!brand && !templateId && !vertical && !lang) return null
  const company = brand?.companyName || undefined
  const brandPrimary = brand?.brandColor || undefined
  if (!company && !brandPrimary && !templateId && !vertical && !lang) return null
  return {
    intent: 'preferences',
    ...(company ? { company } : {}),
    ...(brandPrimary ? { brand_primary: brandPrimary } : {}),
    ...(templateId ? { template_id: templateId } : {}),
    ...(vertical ? { vertical } : {}),
    ...(lang ? { lang } : {}),
  }
}

/** Form-POST handoff target keeping "Your brand" preferences out of query strings. */
export function resolveBrandHandoffForm(
  product: 'platform' | 'embark',
  input: unknown,
  embarkBaseUrl: string | null | undefined,
  context?: BrandHandoffContext,
): BrandHandoffForm | null {
  if (product !== 'embark') return null
  const origin = configuredOrigin(embarkBaseUrl)
  const fields = resolveBrandHandoff(input, context)
  if (!origin || !fields) return null
  return { action: new URL('/api/signup', origin).href, method: 'POST', fields }
}

/**
 * URL parameters are selection hints, never identity, permission, price or redirect authority.
 * Reject duplicate selection keys instead of letting different readers choose different values.
 * Absent selection preserves the existing Platform cruise-line default. An explicit unknown
 * selection must not silently purchase that default. Embark and Wheelhouse remain assisted until
 * their respective self-serve env origins are configured.
 */
export function resolveAcquisitionEntry(
  search: URLSearchParams,
  platformBaseUrl: string | null | undefined,
  embarkBaseUrl?: string | null | undefined,
  preferredLocale?: string | null,
): AcquisitionEntry {
  if (search.getAll('product').length > 1 || search.getAll('audience').length > 1) return assisted
  const rawLangs = search.getAll('lang')
  const explicitLang = rawLangs.length === 1 ? validateLocalePreference(rawLangs[0]) : null
  const fallbackLang = rawLangs.length === 0 ? validateLocalePreference(preferredLocale) : null
  const lang = explicitLang ?? fallbackLang

  const product = search.get('product') ?? 'platform'
  if (product === 'embark') {
    const audience = search.get('audience') ?? 'operator'
    const origin = configuredOrigin(embarkBaseUrl)
    if (!origin || !embarkAudiences.has(audience as EmbarkAudience)) return assisted
    const target = new URL('/admin/start', origin)
    if (lang) target.searchParams.set('lang', lang)
    return {
      kind: 'trial',
      href: target.href,
      product: 'embark',
      audience: audience as EmbarkAudience,
      preferencesUrl: new URL('/api/signup', origin).href,
    }
  }
  const audience = search.get('audience') ?? 'cruise'
  if (product !== 'platform' || !Object.hasOwn(platformSegments, audience)) return assisted
  const segment = platformSegments[audience as PortCallRole]
  const origin = configuredOrigin(platformBaseUrl)
  if (!segment || !origin) return assisted
  const target = new URL('/start', origin)
  target.searchParams.set('segment', segment)
  if (lang) target.searchParams.set('lang', lang)
  return { kind: 'trial', href: target.href, product: 'platform', segment }
}
