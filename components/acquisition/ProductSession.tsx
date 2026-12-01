'use client'
/* eslint-disable react-hooks/set-state-in-effect -- Restore anonymous browser-only state after SSR. */
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import DemoShell from './DemoShell'
import { defaultPreferences, readPreferences, resetPreferences, savePreferences, validatePreferences, type AcquisitionPreferences, type AcquisitionProduct } from '@/lib/acquisition-preferences'
import { topics } from './journey-content'
import { clearBrand, setBrand, useBrand } from '@/components/brand/useBrand'
type Session = {
  product: AcquisitionProduct; preferences: AcquisitionPreferences; storageAvailable: boolean
  update: (value: AcquisitionPreferences) => boolean; resetPreferences: () => void
  progress: Record<string, boolean>; review: (topic: string) => void; resetDemo: () => void
  transfer: (target: AcquisitionProduct) => void
  lastTopic: string
  open: (topic: string, trigger?: HTMLElement) => void
}
const Context = createContext<Session | null>(null)
export const useOptionalProductSession = () => useContext(Context)
export const useProductSession = () => { const value = useContext(Context); if (!value) throw new Error('Product session missing'); return value }
export default function ProductSession({ product, children }: { product: AcquisitionProduct; children: ReactNode }) {
  // Name and colour are the site-wide brand (components/brand/useBrand.ts); only the audience is per product.
  const { brand, stored: brandStored } = useBrand()
  const [audience, setAudience] = useState(defaultPreferences(product).audience)
  const [audienceStored, setAudienceStored] = useState(true)
  const preferences: AcquisitionPreferences = { ...brand, audience }
  const storageAvailable = brandStored && audienceStored
  const [progress, setProgress] = useState<Record<string, boolean>>({})
  const [scene, setScene] = useState<string | null>(null)
  const [lastTopic, setLastTopic] = useState<string>(topics[product][0].id)
  const trigger = useRef<HTMLElement | null>(null)
  const scroll = useRef(0)
  const entry = useRef<string | null>(null)
  useEffect(() => {
    const value = readPreferences(product, () => localStorage)
    if (value) setAudience(product === 'embark' ? 'operator' : value.audience === 'operator' ? 'cruise' : value.audience)
    function readView() {
      const hash = location.hash.slice(1)
      const id = hash.startsWith('demo-') ? hash.slice(5) : ''
      const valid = id === 'signup' || topics[product].some(t => t.id === id)
      setScene(valid ? id : null)
      if (valid && id !== 'signup') setLastTopic(id)
    }
    readView(); window.addEventListener('popstate', readView); window.addEventListener('hashchange', readView)
    return () => { window.removeEventListener('popstate', readView); window.removeEventListener('hashchange', readView) }
  }, [product])
  function update(value: AcquisitionPreferences) {
    const clean = validatePreferences(value)
    if (!clean || (product === 'embark' ? clean.audience !== 'operator' : clean.audience === 'operator')) return false
    if (clean.companyName !== brand.companyName || clean.brandColor !== brand.brandColor) setBrand(clean)
    setAudience(clean.audience); setAudienceStored(savePreferences(product, { ...clean, companyName: '', brandColor: '' }, () => localStorage)); return true
  }
  function open(topic: string, element?: HTMLElement) {
    if (topic !== 'signup' && !topics[product].some(t => t.id === topic)) return
    if (topic !== 'signup') setLastTopic(topic)
    if (!scene) {
      trigger.current = element ?? (document.activeElement as HTMLElement); scroll.current = window.scrollY
      entry.current = `${product}-${Date.now()}`
      history.pushState({ ...history.state, acquisitionDemo: entry.current }, '', `#demo-${topic}`)
    } else history.replaceState(history.state, '', `#demo-${topic}`)
    setScene(topic)
  }
  function close() {
    if (entry.current && history.state?.acquisitionDemo === entry.current) history.back()
    else { history.replaceState(history.state, '', location.pathname + location.search); setScene(null) }
  }
  return <Context.Provider value={{ product, preferences, storageAvailable, update,
    resetPreferences: () => { clearBrand(); setAudience(defaultPreferences(product).audience); setAudienceStored(resetPreferences(product, () => localStorage)) },
    // The brand record is shared by every route, so switching product carries name and colour with no copy.
    transfer: () => {},
    progress: Object.fromEntries(topics[product].map(t => [t.id, !!progress[`${preferences.audience}:${t.id}`]])), review: topic => setProgress(old => ({ ...old, [`${preferences.audience}:${topic}`]: true })), resetDemo: () => setProgress({}), lastTopic, open }}>
    {children}
    {scene && <DemoShell topic={scene} onClose={close} onRestore={() => { window.scrollTo(0, scroll.current); (trigger.current?.isConnected ? trigger.current : document.querySelector<HTMLElement>('[data-demo-focus-fallback]'))?.focus({ preventScroll: true }) }} />}
  </Context.Provider>
}
