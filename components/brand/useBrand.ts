'use client'
/**
 * The visitor's brand (company name and colour) as one browser-only store, read by the BrandPanel,
 * every coded product sample, ProductSession and the access form. Backed by the shared record in
 * lib/acquisition-preferences.ts (localStorage, seven days, no server call). When storage is
 * unavailable the value lives in memory for this page and `stored` is false, so the panel can say so.
 * Other tabs follow through the `storage` event. The server snapshot is the empty default, so the
 * first client render matches the server HTML and the visitor's values apply right after hydration.
 */
import { useSyncExternalStore } from 'react'
import { defaultBrand, readBrand, resetBrand, saveBrand, validateBrand, type BrandPreferences } from '@/lib/acquisition-preferences'

export type BrandState = { brand: BrandPreferences; stored: boolean }
const SERVER: BrandState = { brand: defaultBrand(), stored: true }
const listeners = new Set<() => void>()
let state: BrandState | null = null
const storage = () => window.localStorage
const load = (): BrandState => ({ brand: readBrand(storage) ?? defaultBrand(), stored: true })
const emit = () => listeners.forEach(fn => fn())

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
  emit()
  return true
}

export function clearBrand() {
  state = { brand: defaultBrand(), stored: resetBrand(storage) }
  emit()
}

export function useBrand(): BrandState {
  return useSyncExternalStore(subscribe, () => (state ??= load()), () => SERVER)
}
