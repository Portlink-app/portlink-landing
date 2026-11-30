'use client'
/**
 * The visitor's brand (company name and colour) as one browser-only store, read by the BrandPanel,
 * every coded product sample, ProductSession and the access form. Backed by the shared record in
 * lib/acquisition-preferences.ts (localStorage, seven days, no server call). When storage is
 * unavailable the value lives in memory for this page and `stored` is false, so the panel can say so.
 * Other tabs follow through the `storage` event. The server snapshot is the empty default, so the
 * first client render matches the server HTML; the pre-paint script (components/brand/visitor-script.ts)
 * has already painted the stored colours and filled every VisitorName before that, so nothing flashes.
 * applyVisitorBrand is the one writer of the visitor variables on <html> after load (brand contract).
 */
import { useSyncExternalStore } from 'react'
import { BRAND_KEY, defaultBrand, readBrand, resetBrand, saveBrand, validateBrand, type BrandPreferences } from '@/lib/acquisition-preferences'
import { brandScope, VISITOR_VARS } from '@/lib/customer-brand'

export type BrandState = { brand: BrandPreferences; stored: boolean }
const SERVER: BrandState = { brand: defaultBrand(), stored: true }
const listeners = new Set<() => void>()
let state: BrandState | null = null
const storage = () => window.localStorage
const emit = () => listeners.forEach(fn => fn())

/** Writes (or clears) the visitor colour variables and the named flag on <html>. The only brandScope call. */
export function applyVisitorBrand(brand: BrandPreferences) {
  const root = document.documentElement
  const vars = brandScope(brand.brandColor)
  for (const name of Object.values(VISITOR_VARS)) {
    if (vars?.[name]) root.style.setProperty(name, vars[name])
    else root.style.removeProperty(name)
  }
  root.toggleAttribute('data-visitor-brand', !!vars)
  root.toggleAttribute('data-visitor-named', !!brand.companyName)
}

const load = (): BrandState => {
  const brand = readBrand(storage) ?? defaultBrand()
  // A v1 record (before the brand contract) has no derived set for the pre-paint script: save it once as v2.
  try { if (/"version":1\b/.test(storage().getItem(BRAND_KEY) ?? '')) saveBrand(brand, storage) } catch {}
  applyVisitorBrand(brand)
  return { brand, stored: true }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key.startsWith('portlink:acquisition:v1:')) { state = load(); emit() }
  }
  window.addEventListener('storage', onStorage)
  return () => { listeners.delete(listener); window.removeEventListener('storage', onStorage) }
}

/** Saves a validated brand; returns false (and changes nothing) when the input is rejected. */
export function setBrand(input: Partial<BrandPreferences>): boolean {
  const current = (state ??= load()).brand
  const clean = validateBrand({ ...current, ...input })
  if (!clean) return false
  state = { brand: clean, stored: saveBrand(clean, storage) }
  applyVisitorBrand(clean)
  emit()
  return true
}

export function clearBrand() {
  state = { brand: defaultBrand(), stored: resetBrand(storage) }
  applyVisitorBrand(state.brand)
  emit()
}

export function useBrand(): BrandState {
  return useSyncExternalStore(subscribe, () => (state ??= load()), () => SERVER)
}
