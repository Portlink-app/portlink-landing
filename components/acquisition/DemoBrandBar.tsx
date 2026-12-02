'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Palette, RotateCcw, Check } from 'lucide-react'
import { BRAND_PRESETS } from '@/components/brand/BrandPanel'
import { clearBrand, setBrand, useBrand } from '@/components/brand/useBrand'
import VisitorName from '@/components/brand/VisitorName'
import { customerBrand } from '@/lib/customer-brand'
import { useProductSession } from './ProductSession'
import { resolveDemoHandoff } from './demo-handoff'
import styles from './ProductJourney.module.css'

/**
 * Compact inline brand preview control inside the demo studio header.
 * Reads and writes the shared browser-only brand store (components/brand/useBrand.ts)
 * so changes re-theme every coded demo surface immediately and carry into the next step.
 */
export default function DemoBrandBar() {
  const session = useProductSession()
  const handoff = resolveDemoHandoff(session.product, session.preferences.audience)
  const { brand } = useBrand()
  const id = useId()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState<string | null>(null)
  const [hex, setHex] = useState<string | null>(null)
  const [nameError, setNameError] = useState('')
  const [colourError, setColourError] = useState('')
  const wrapRef = useRef<HTMLDivElement>(null)

  const chosen = brand.brandColor
  const derived = chosen ? customerBrand(chosen) : null
  const custom = !!chosen && !BRAND_PRESETS.some(([, value]) => value === chosen)

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey, true)
    }
  }, [open])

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

  return (
    <div className={styles.brandTriggerWrap} ref={wrapRef} data-testid="demo-brand-bar">
      <button
        type="button"
        className={styles.brandTrigger}
        aria-label="Personalise demo with your brand"
        aria-expanded={open}
        aria-controls={`${id}-popover`}
        onClick={() => setOpen((v) => !v)}
      >
        <span
          className={styles.brandDot}
          aria-hidden="true"
          style={chosen ? { background: derived?.fill } : undefined}
        />
        <span className={styles.brandTriggerText}>
          <VisitorName fallback="Your brand" />
        </span>
        <Palette size={15} aria-hidden="true" />
      </button>

      {open && (
        <div
          id={`${id}-popover`}
          className={styles.brandPopover}
          role="region"
          aria-label="Personalise demo with your brand"
        >
          <p className={styles.brandPopoverTitle}>Preview with your brand</p>
          <p className={styles.brandPopoverNote}>
            {handoff.brandNote}
          </p>

          <label className={styles.brandField}>
            <span className={styles.brandFieldLabel}>Company name</span>
            <input
              type="text"
              value={name ?? brand.companyName}
              maxLength={100}
              autoComplete="organization"
              placeholder="Your company name"
              aria-invalid={nameError ? true : undefined}
              onChange={(e) => applyName(e.target.value)}
              onBlur={() => { if (!nameError) setName(null) }}
            />
          </label>
          {nameError && <p className={styles.brandError} role="alert">{nameError}</p>}

          <fieldset className={styles.brandFieldset}>
            <legend className={styles.brandFieldLabel}>Brand colour</legend>
            <div className={styles.brandSwatches}>
              {BRAND_PRESETS.map(([label, value]) => (
                <button
                  key={value}
                  type="button"
                  className={styles.brandSwatch}
                  aria-pressed={chosen === value}
                  aria-label={label}
                  title={label}
                  onClick={() => applyColour(value)}
                >
                  <span style={{ background: value }} aria-hidden="true" />
                </button>
              ))}
              <label className={`${styles.brandSwatch} ${styles.brandSwatchCustom}`} title="Custom colour" data-active={custom ? 'true' : undefined}>
                <span aria-hidden="true" style={custom ? { background: derived?.fill } : undefined}>
                  {custom ? null : '+'}
                </span>
                <span className="sr-only">Custom colour</span>
                <input
                  type="color"
                  value={chosen || '#173b57'}
                  onChange={(e) => applyColour(e.target.value)}
                />
              </label>
            </div>
            <label className={styles.brandHex}>
              <span className="sr-only">Hex colour</span>
              <input
                type="text"
                inputMode="text"
                spellCheck={false}
                autoComplete="off"
                value={hex ?? chosen}
                placeholder="#173b57"
                maxLength={7}
                aria-invalid={colourError ? true : undefined}
                onChange={(e) => {
                  setHex(e.target.value)
                  if (/^#[0-9a-f]{6}$/i.test(e.target.value)) applyColour(e.target.value)
                }}
                onBlur={(e) => {
                  if (e.target.value && e.target.value !== chosen) applyColour(e.target.value)
                  else setHex(null)
                }}
              />
            </label>
            {colourError && <p className={styles.brandError} role="alert">{colourError}</p>}
          </fieldset>

          <div className={styles.brandPopoverActions}>
            <button
              type="button"
              className={styles.brandResetBtn}
              onClick={() => {
                clearBrand()
                setName(null)
                setHex(null)
                setNameError('')
                setColourError('')
              }}
            >
              <RotateCcw size={14} aria-hidden="true" />
              Reset
            </button>
            <button
              type="button"
              className={styles.brandDoneBtn}
              onClick={() => setOpen(false)}
            >
              <Check size={14} aria-hidden="true" />
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
