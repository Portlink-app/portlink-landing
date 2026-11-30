'use client'

import { useId, useState } from 'react'
import { BRAND_PRESETS } from '@/components/brand/BrandPanel'
import { clearBrand, setBrand, useBrand } from '@/components/brand/useBrand'

/**
 * Calm one-row inline bar above the vertical operations console, synced to the shared useBrand()
 * store (the same state as the header BrandPanel and contact form).
 */
export default function InlineBrandBar({ placeholder }: { placeholder: string }) {
  const { brand } = useBrand()
  const id = useId()
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState('')

  const activeColor = brand.brandColor
  const hasValue = Boolean(brand.companyName || brand.brandColor)

  function onNameChange(value: string) {
    setDraft(value)
    const ok = setBrand({ companyName: value })
    setError(ok ? '' : 'Use plain text, up to 100 characters.')
  }

  function onColorSelect(hex: string) {
    setBrand({ brandColor: hex })
  }

  function onReset() {
    clearBrand()
    setDraft(null)
    setError('')
  }

  return (
    <div className="ev-brand-bar" role="region" aria-label="Preview with your company name and colour" data-testid="inline-brand-bar">
      <div className="ev-brand-bar-field">
        <label htmlFor={`${id}-company`} className="ev-brand-bar-label">
          See this board with your company name
        </label>
        <input
          id={`${id}-company`}
          type="text"
          className="ev-brand-bar-input"
          value={draft ?? brand.companyName}
          maxLength={100}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          onChange={(e) => onNameChange(e.target.value)}
          onBlur={() => { if (!error) setDraft(null) }}
        />
        {error && <span className="ev-brand-bar-error" role="alert">{error}</span>}
      </div>

      <div className="ev-brand-bar-swatches" role="group" aria-label="Brand colour swatches">
        <span className="ev-brand-bar-label">Brand colour</span>
        <div className="ev-swatch-row">
          {BRAND_PRESETS.map(([label, hex]) => (
            <button
              key={hex}
              type="button"
              className="ev-swatch"
              aria-label={label}
              title={label}
              aria-pressed={activeColor === hex}
              onClick={() => onColorSelect(hex)}
            >
              <span style={{ background: hex }} aria-hidden="true" />
            </button>
          ))}
          {hasValue && (
            <button type="button" className="ev-brand-reset" onClick={onReset}>
              Reset
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
