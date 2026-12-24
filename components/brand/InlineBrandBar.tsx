'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { BRAND_PRESETS } from './BrandPanel'
import { clearBrand, setBrand, useBrand } from './useBrand'
import { customerBrand } from '@/lib/customer-brand'
import './inline-brand-bar.css'

/**
 * Shared inline brand customizer bar mounted directly above interactive product demos across
 * /, /platform/, /embark/, /wheelhouse/, and /embark/for/[slug]/.
 * Syncs with the shared useBrand() store (7-day browser persistence + contact form prefill).
 */
export default function InlineBrandBar({
  placeholder,
  label,
  collapsible = false,
  labelledBy,
}: {
  placeholder?: string
  label?: string
  collapsible?: boolean
  /** id of the heading this bar sits under, so two expanded bars on one page have different region names. */
  labelledBy?: string
}) {
  const t = useTranslations('company')
  const { brand, stored } = useBrand()
  const resolvedPlaceholder = placeholder ?? t('brandYourCompany')
  const resolvedLabel = label ?? t('brandPreviewLabel')
  const id = useId()
  const [draft, setDraft] = useState<string | null>(null)
  const [hexDraft, setHexDraft] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [colourError, setColourError] = useState('')
  const [expanded, setExpanded] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const focusOnOpen = useRef(false)

  const activeColor = brand.brandColor
  const derived = activeColor ? customerBrand(activeColor) : null
  const custom = Boolean(activeColor && !BRAND_PRESETS.some(([, value]) => value === activeColor))
  const hasValue = Boolean(brand.companyName || brand.brandColor)
  const isOpen = !collapsible || expanded || hasValue

  // The toggle button unmounts when the bar expands; focus follows to the field it revealed.
  useEffect(() => {
    if (isOpen && focusOnOpen.current) {
      focusOnOpen.current = false
      inputRef.current?.focus()
    }
  }, [isOpen])

  function onNameChange(value: string) {
    setDraft(value)
    const ok = setBrand({ companyName: value })
    setError(ok ? '' : 'Use plain text, up to 100 characters.')
  }

  function onColorSelect(hex: string) {
    const ok = setBrand({ brandColor: hex.trim() })
    setColourError(ok ? '' : 'Enter a six-digit hex colour, such as #173b57.')
    if (ok) setHexDraft(null)
  }

  function onReset() {
    clearBrand()
    setDraft(null)
    setHexDraft(null)
    setError('')
    setColourError('')
  }

  if (collapsible && !isOpen) {
    return (
      <div
        className="ib-bar ib-bar--collapsed"
        data-testid="inline-brand-bar"
      >
        <span className="ib-collapsed-note">{resolvedLabel}</span>
        <button
          type="button"
          className="ib-toggle-btn"
          aria-expanded={false}
          onClick={() => { focusOnOpen.current = true; setExpanded(true) }}
        >
          {t('brandSeeWithYourBrand')}
        </button>
      </div>
    )
  }

  return (
    <div
      className="ib-bar"
      role="region"
      aria-label={labelledBy ? undefined : resolvedLabel}
      aria-labelledby={labelledBy ? `${labelledBy} ${id}-label` : undefined}
      data-testid="inline-brand-bar"
    >
      <div className="ib-field">
        <label htmlFor={`${id}-company`} id={`${id}-label`} className="ib-label">
          {resolvedLabel}
        </label>
        <input
          ref={inputRef}
          id={`${id}-company`}
          type="text"
          className="ib-input"
          autoComplete="organization"
          value={draft ?? brand.companyName}
          maxLength={100}
          placeholder={resolvedPlaceholder}
          aria-invalid={error ? true : undefined}
          onChange={(e) => onNameChange(e.target.value)}
          onBlur={() => { if (!error) setDraft(null) }}
        />
        {error && <span className="ib-error" role="alert">{error}</span>}
      </div>

      <div className="ib-swatches" role="group" aria-label={t('brandColourLabel')}>
        <span className="ib-label">{t('brandColourLabel')}</span>
        <div className="ib-swatch-row">
          {BRAND_PRESETS.map(([presetLabel, hex]) => (
            <button
              key={hex}
              type="button"
              className="ib-swatch"
              aria-label={presetLabel}
              title={presetLabel}
              aria-pressed={activeColor === hex}
              onClick={() => onColorSelect(hex)}
            >
              <span style={{ background: hex }} aria-hidden="true" />
            </button>
          ))}
          <label className="ib-swatch ib-custom" title={t('brandCustomColour')} data-active={custom ? '' : undefined}>
            <span aria-hidden="true" style={custom && derived ? { background: derived.fill } : undefined}>
              {custom ? null : '+'}
            </span>
            <span className="ib-visually-hidden">{t('brandCustomColour')}</span>
            <input
              type="color"
              value={activeColor || '#173b57'}
              onChange={(e) => onColorSelect(e.target.value)}
            />
          </label>
          <input
            type="text"
            className="ib-hex"
            aria-label={t('brandHexColour')}
            inputMode="text"
            spellCheck={false}
            autoComplete="off"
            value={hexDraft ?? activeColor}
            placeholder="#173b57"
            maxLength={7}
            aria-invalid={colourError ? true : undefined}
            onChange={(e) => {
              setHexDraft(e.target.value)
              if (/^#[0-9a-f]{6}$/i.test(e.target.value)) onColorSelect(e.target.value)
            }}
            onBlur={(e) => {
              if (e.target.value && e.target.value !== activeColor) onColorSelect(e.target.value)
              else setHexDraft(null)
            }}
          />
          {hasValue && (
            <button type="button" className="ib-reset" onClick={onReset}>
              {t('brandReset')}
            </button>
          )}
        </div>
        {colourError && <span className="ib-error" role="alert">{colourError}</span>}
      </div>

      {hasValue && (
        <p className="ib-status" role="status">
          {stored
            ? t('brandSavedInline')
            : t('brandPageOnlyInline')}
        </p>
      )}
    </div>
  )
}
