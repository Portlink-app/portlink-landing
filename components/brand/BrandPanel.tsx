'use client'
/**
 * "Your brand": the one place a visitor enters a company name and brand colour (David, 27.11.2026).
 * A small disclosure in the sticky header on every page, so it never floats over page text, a CTA
 * or the in-flow cookie notice. Opening it shows name, colour (presets and a custom picker) and reset.
 * The name reaches every product example and screenshot; the colour re-themes the coded samples
 * only (brand contract, fix plan step 6). Values persist for seven days in this browser only
 * (components/brand/useBrand.ts) and arrive filled in on the access form. Native <details>: the
 * summary is a real button for keyboard and screen readers; Escape and a click outside close it,
 * like the Products menu. DIRECTION.md, "Brand panel", holds Chose/Over/Because/Revisit-if.
 */
import { useEffect, useId, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { customerBrand } from '@/lib/customer-brand'
import { clearBrand, setBrand, useBrand } from './useBrand'
import VisitorName from './VisitorName'
import './brand-panel.css'

export const BRAND_PRESETS: readonly [string, string][] = [
  ['Ocean', '#173b57'],
  ['Teal', '#0f766e'],
  ['Copper', '#965a28'],
  ['Forest', '#24634b'],
  ['Signal red', '#c8102e'],
  ['Night', '#0c1829'],
]

export default function BrandPanel({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const t = useTranslations('company')
  const { brand, stored } = useBrand()
  const id = useId()
  const pathname = usePathname()
  const panel = useRef<HTMLDetailsElement>(null)
  const [name, setName] = useState<string | null>(null)
  const [hex, setHex] = useState<string | null>(null)
  const [nameError, setNameError] = useState('')
  const [colourError, setColourError] = useState('')
  const chosen = brand.brandColor
  const derived = chosen ? customerBrand(chosen) : null
  const swatch = derived?.fill
  const custom = !!chosen && !BRAND_PRESETS.some(([, value]) => value === chosen)

  useEffect(() => {
    const menu = panel.current
    if (!menu) return
    menu.open = false
    const outside = (event: PointerEvent) => { if (menu.open && !menu.contains(event.target as Node)) menu.open = false }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary')?.focus() } }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [pathname])

  function applyName(value: string) {
    setName(value)
    const ok = setBrand({ companyName: value })
    setNameError(ok ? '' : 'Use plain text, up to 100 characters.')
  }
  function applyColour(value: string) {
    const ok = setBrand({ brandColor: value.trim() })
    setColourError(ok ? '' : 'Enter a six-digit hex colour, such as #173b57.')
    if (ok) setHex(null)
  }
  function close() {
    const menu = panel.current
    if (!menu) return
    menu.open = false
    menu.querySelector('summary')?.focus()
  }

  return (
    <details className="bp" data-tone={tone} ref={panel} data-testid="brand-panel">
      <summary aria-describedby={`${id}-hint`}>
        {/* The dot reads --visitor-fill from <html>, so it is right from the first paint (pre-paint script). */}
        <span className="bp-dot" aria-hidden="true" />
        <span className="bp-summary-text">
          <span className="bp-visually-hidden">{t('brandYourBrand')}: </span>
          <VisitorName fallback={t('brandYourBrand')} />
        </span>
      </summary>
      <span id={`${id}-hint`} className="bp-visually-hidden">{t('brandPreviewLabel')}</span>
      <div className="bp-body" role="group" aria-labelledby={`${id}-title`} data-lenis-prevent="">
        <p className="bp-title" id={`${id}-title`}>{t('brandSeeWithYourBrand')}</p>
        <p className="bp-note">Every product example and screenshot shows your name. The coded examples also take your colour.</p>

        <label className="bp-field">
          <span className="bp-label">{t('brandCompanyName')}</span>
          <input
            type="text"
            value={name ?? brand.companyName}
            maxLength={100}
            autoComplete="organization"
            placeholder={t('brandYourCompany')}
            aria-invalid={nameError ? true : undefined}
            aria-describedby={nameError ? `${id}-name-error` : undefined}
            onChange={event => applyName(event.target.value)}
            onBlur={() => { if (!nameError) setName(null) }}
          />
        </label>
        {nameError && <p className="bp-error" id={`${id}-name-error`} role="alert">{nameError}</p>}

        <fieldset className="bp-field">
          <legend className="bp-label">{t('brandColourLabel')}</legend>
          <div className="bp-swatches">
            {BRAND_PRESETS.map(([label, value]) => (
              <button key={value} type="button" className="bp-swatch" aria-pressed={chosen === value} aria-label={label} title={label} onClick={() => applyColour(value)}>
                <span style={{ background: value }} aria-hidden="true" />
              </button>
            ))}
            <label className="bp-swatch bp-custom" title={t('brandCustomColour')} data-active={custom ? '' : undefined}>
              <span aria-hidden="true" style={custom ? { background: swatch } : undefined}>{custom ? null : '+'}</span>
              <span className="bp-visually-hidden">{t('brandCustomColour')}</span>
              <input type="color" value={chosen || '#173b57'} onChange={event => applyColour(event.target.value)} />
            </label>
          </div>
          <label className="bp-hex">
            <span className="bp-visually-hidden">{t('brandHexColour')}</span>
            <input
              type="text"
              inputMode="text"
              spellCheck={false}
              autoComplete="off"
              value={hex ?? chosen}
              placeholder="#173b57"
              maxLength={7}
              aria-invalid={colourError ? true : undefined}
              aria-describedby={colourError ? `${id}-colour-error` : undefined}
              onChange={event => { setHex(event.target.value); if (/^#[0-9a-f]{6}$/i.test(event.target.value)) applyColour(event.target.value) }}
              onBlur={event => { if (event.target.value && event.target.value !== chosen) applyColour(event.target.value); else setHex(null) }}
            />
          </label>
          {colourError && <p className="bp-error" id={`${id}-colour-error`} role="alert">{colourError}</p>}
          {derived?.adjusted && <p className="bp-note">Adjusted for legibility: text and lines use a deeper shade, fills keep your colour.</p>}
        </fieldset>

        <p className="bp-status" role="status">
          {stored ? t('brandSavedInline') : t('brandPageOnlyInline')}
        </p>
        <div className="bp-actions">
          <button type="button" className="bp-reset" onClick={() => { clearBrand(); setName(null); setHex(null); setNameError(''); setColourError('') }}>{t('brandReset')}</button>
          <button type="button" className="bp-done" onClick={close}>{t('brandDone')}</button>
        </div>
      </div>
    </details>
  )
}
