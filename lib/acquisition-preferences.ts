import { deriveVisitor, type VisitorDerived } from './customer-brand'
import { isCanonicalLocale, resolveLocaleAlias } from './i18n/locales'

/** Anonymous presentation preferences. Never workspace identity, permission or demo operations. */
export type AcquisitionProduct = 'platform' | 'embark'
export type AcquisitionAudience = 'cruise' | 'agent' | 'tour' | 'operator'
export type AcquisitionPreferences = {
  companyName: string
  brandColor: string
  audience: AcquisitionAudience
}
export type PreferenceEnvelope = {
  version: 1
  product: AcquisitionProduct
  savedAt: number
  preferences: AcquisitionPreferences
}
export const PREFERENCE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000
const MAX_RECORD_LENGTH = 1024
const audiences = new Set<string>(['cruise', 'agent', 'tour', 'operator'])

export function defaultPreferences(product: AcquisitionProduct): AcquisitionPreferences {
  return { companyName: '', brandColor: '', audience: product === 'embark' ? 'operator' : 'cruise' }
}

/** Explicit projection drops all unknown fields, including tenant IDs, prices and sample records. */
export function validatePreferences(input: unknown): AcquisitionPreferences | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  const value = input as Record<string, unknown>
  if (typeof value.companyName !== 'string' || typeof value.brandColor !== 'string' ||
      typeof value.audience !== 'string' || !audiences.has(value.audience)) return null
  const companyName = value.companyName.trim().normalize('NFC')
  // Disallow markup, bidi overrides and controls. Names remain plain text, never HTML.
  if (companyName.length > 100 || /[<>\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(companyName)) return null
  const brandColor = value.brandColor.trim().toLowerCase()
  if (brandColor !== '' && !/^#[0-9a-f]{6}$/.test(brandColor)) return null
  return { companyName, brandColor, audience: value.audience as AcquisitionAudience }
}

export function preferenceKey(product: AcquisitionProduct): string {
  return `portlink:acquisition:v1:${product}`
}

export function encodePreferences(product: AcquisitionProduct, input: unknown, now: number): string | null {
  const preferences = validatePreferences(input)
  if (!preferences || !Number.isSafeInteger(now) || now < 0) return null
  return JSON.stringify({ version: 1, product, savedAt: now, preferences } satisfies PreferenceEnvelope)
}

export function decodePreferences(product: AcquisitionProduct, raw: string | null, now: number): AcquisitionPreferences | null {
  if (!raw || raw.length > MAX_RECORD_LENGTH || !Number.isSafeInteger(now) || now < 0) return null
  try {
    const envelope = JSON.parse(raw) as Partial<PreferenceEnvelope> | null
    if (!envelope || envelope.version !== 1 || envelope.product !== product ||
        !Number.isSafeInteger(envelope.savedAt) || typeof envelope.savedAt !== 'number' ||
        envelope.savedAt < 0 || envelope.savedAt > now || now - envelope.savedAt >= PREFERENCE_MAX_AGE_MS) return null
    return validatePreferences(envelope.preferences)
  } catch { return null }
}

type PreferenceStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
// Resolve storage inside the try: merely accessing window.localStorage can throw.
export function readPreferences(product: AcquisitionProduct, storage: () => PreferenceStorage, now = Date.now()): AcquisitionPreferences | null {
  try { return decodePreferences(product, storage().getItem(preferenceKey(product)), now) }
  catch { return null }
}

export function savePreferences(product: AcquisitionProduct, input: unknown, storage: () => PreferenceStorage, now = Date.now()): boolean {
  const encoded = encodePreferences(product, input, now)
  if (!encoded) return false
  try { storage().setItem(preferenceKey(product), encoded); return true }
  catch { return false }
}

export function resetPreferences(product: AcquisitionProduct, storage: () => PreferenceStorage): boolean {
  try { storage().removeItem(preferenceKey(product)); return true }
  catch { return false }
}

/*
 * Shared brand record (BrandPanel, 27.11.2026). One record for every route, so the name and colour a
 * visitor enters on any page follow them across the site and into the access form. It reuses the
 * preference projection above (same name and colour rules, unknown fields dropped) and the same
 * seven-day envelope. Audience stays per product. A pre-existing per-product name or colour is read
 * once as a fallback, and blanked there when the shared record is saved, so nothing is held twice.
 */
export type BrandPreferences = { companyName: string; brandColor: string }
/**
 * Record v2 (brand contract, fix plan step 6): v1 plus `derived`, the colour set from
 * lib/customer-brand.ts, so the pre-paint script can paint the visitor's colours before React
 * without doing colour math. `derived` is a cache for that script only: every read here re-derives
 * from `brandColor`, so a hand-edited record cannot inject values into React. v1 records still read
 * and become v2 on the next save.
 */
export type BrandEnvelope = { version: 2; scope: 'brand'; savedAt: number; brand: BrandPreferences; derived: VisitorDerived | null }
type BrandEnvelopeV1 = { version: 1; scope: 'brand'; savedAt: number; brand: BrandPreferences }
export const BRAND_KEY = 'portlink:acquisition:v1:brand'
const products: AcquisitionProduct[] = ['platform', 'embark']

export function defaultBrand(): BrandPreferences {
  return { companyName: '', brandColor: '' }
}

export function validateBrand(input: unknown): BrandPreferences | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  const value = input as Record<string, unknown>
  const clean = validatePreferences({ companyName: value.companyName, brandColor: value.brandColor, audience: 'cruise' })
  return clean ? { companyName: clean.companyName, brandColor: clean.brandColor } : null
}

export function encodeBrand(input: unknown, now: number): string | null {
  const brand = validateBrand(input)
  if (!brand || !Number.isSafeInteger(now) || now < 0) return null
  return JSON.stringify({ version: 2, scope: 'brand', savedAt: now, brand, derived: deriveVisitor(brand.brandColor) } satisfies BrandEnvelope)
}

export function decodeBrand(raw: string | null, now: number): BrandPreferences | null {
  if (!raw || raw.length > MAX_RECORD_LENGTH || !Number.isSafeInteger(now) || now < 0) return null
  try {
    const envelope = JSON.parse(raw) as Partial<BrandEnvelope | BrandEnvelopeV1> | null
    if (!envelope || (envelope.version !== 1 && envelope.version !== 2) || envelope.scope !== 'brand' ||
        !Number.isSafeInteger(envelope.savedAt) || typeof envelope.savedAt !== 'number' ||
        envelope.savedAt < 0 || envelope.savedAt > now || now - envelope.savedAt >= PREFERENCE_MAX_AGE_MS) return null
    return validateBrand(envelope.brand)
  } catch { return null }
}

export function readBrand(storage: () => PreferenceStorage, now = Date.now()): BrandPreferences | null {
  try {
    const shared = decodeBrand(storage().getItem(BRAND_KEY), now)
    if (shared) return shared
    for (const product of products) {
      const legacy = readPreferences(product, storage, now)
      if (legacy && (legacy.companyName || legacy.brandColor)) return { companyName: legacy.companyName, brandColor: legacy.brandColor }
    }
    return null
  } catch { return null }
}

export function saveBrand(input: unknown, storage: () => PreferenceStorage, now = Date.now()): boolean {
  const encoded = encodeBrand(input, now)
  if (!encoded) return false
  try {
    storage().setItem(BRAND_KEY, encoded)
    for (const product of products) {
      const legacy = readPreferences(product, storage, now)
      if (legacy && (legacy.companyName || legacy.brandColor)) savePreferences(product, { ...legacy, companyName: '', brandColor: '' }, storage, now)
    }
    return true
  } catch { return false }
}

/** Reset stores an empty record (not a removal), so a legacy per-product copy can never come back. */
export function resetBrand(storage: () => PreferenceStorage, now = Date.now()): boolean {
  return saveBrand(defaultBrand(), storage, now)
}

export const LOCALE_PREF_KEY = 'portlink:acquisition:v1:locale'

export function validateLocalePreference(input: unknown): string | null {
  if (typeof input !== 'string') return null
  const resolved = resolveLocaleAlias(input)
  return resolved && isCanonicalLocale(resolved) ? resolved : null
}

export function readLocalePreference(storage: () => PreferenceStorage): string | null {
  try {
    return validateLocalePreference(storage().getItem(LOCALE_PREF_KEY))
  } catch {
    return null
  }
}

export function saveLocalePreference(locale: string, storage: () => PreferenceStorage): boolean {
  const clean = validateLocalePreference(locale)
  if (!clean) return false
  try {
    storage().setItem(LOCALE_PREF_KEY, clean)
    return true
  } catch {
    return false
  }
}
