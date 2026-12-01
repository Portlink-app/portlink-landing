'use client'

import { useMemo, useState } from 'react'
import { Check, Minus, Plus } from 'lucide-react'
import VisitorName from '@/components/brand/VisitorName'
import { customerBrand } from '@/lib/customer-brand'
import type { VerticalWidgetScenario } from '@/lib/embark-verticals/types'
import './verticals.css'

function formatMoney(amount: number, currency: 'NOK' | 'EUR'): string {
  const [intPart, decPart] = amount.toFixed(2).split('.')
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  const formatted = `${grouped},${decPart}`
  return currency === 'NOK' ? `${formatted} kr` : `EUR ${formatted}`
}

export default function EmbarkWidgetPreview({ scenario }: { scenario: VerticalWidgetScenario }) {
  const defaultBrand = useMemo(() => customerBrand(scenario.defaultAccentHex), [scenario.defaultAccentHex])
  const [dateId, setDateId] = useState(scenario.dates[0]?.id ?? '')
  const [slotId, setSlotId] = useState(scenario.slots[0]?.id ?? '')
  const [guests, setGuests] = useState(scenario.defaultGuests)
  const [selectedAddons, setSelectedAddons] = useState<Record<string, boolean>>({})
  const [paymentMethod, setPaymentMethod] = useState<'vipps' | 'stripe'>('vipps')
  const [held, setHeld] = useState(false)

  const activeDate = scenario.dates.find((d) => d.id === dateId) ?? scenario.dates[0]
  const activeSlot = scenario.slots.find((s) => s.id === slotId) ?? scenario.slots[0]
  const maxSelectable = Math.min(scenario.maxGuests, activeSlot?.seatsLeft ?? scenario.maxGuests)
  const effectiveGuests = Math.min(guests, Math.max(1, maxSelectable))

  const baseTotal = effectiveGuests * scenario.unitPrice
  const addonsTotal = scenario.addons.reduce((sum, addon) => {
    if (!selectedAddons[addon.id]) return sum
    return sum + (addon.perGuest ? addon.price * effectiveGuests : addon.price)
  }, 0)
  const grandTotal = baseTotal + addonsTotal

  function toggleAddon(id: string) {
    setHeld(false)
    setSelectedAddons((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div
      className={`ev-widget ev-widget--${scenario.templateId}`}
      data-ui=""
      data-brand-scope=""
      data-testid="embark-widget-preview"
      style={{ borderTop: `4px solid var(--visitor-surface, ${defaultBrand.surface})` }}
    >
      <div className="ev-widget-hd">
        <div>
          <p className="ev-widget-brand">
            <span
              className="ev-widget-dot"
              aria-hidden="true"
              style={{ backgroundColor: `var(--visitor-fill, ${defaultBrand.fill})` }}
            />
            <VisitorName fallback={scenario.operatorFallback} />
          </p>
          <h3 className="ev-widget-title">{scenario.tourTitle}</h3>
          <p className="ev-widget-meta">
            {scenario.duration} · {scenario.meetingPoint}
          </p>
        </div>
        <span className="ev-widget-template-tag">{scenario.templateLabel}</span>
      </div>

      <div className="ev-widget-section">
        <span className="ev-widget-label">1. Date</span>
        <div className="ev-choice-row" role="group" aria-label="Choose date">
          {scenario.dates.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`ev-choice-btn ${dateId === d.id ? 'is-active' : ''}`}
              aria-pressed={dateId === d.id}
              onClick={() => { setDateId(d.id); setHeld(false) }}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="ev-widget-section">
        <span className="ev-widget-label">2. Departure slot</span>
        <div className="ev-slot-list" role="group" aria-label="Choose departure time">
          {scenario.slots.map((slot) => (
            <button
              key={slot.id}
              type="button"
              className={`ev-slot-btn ${slotId === slot.id ? 'is-active' : ''}`}
              aria-pressed={slotId === slot.id}
              onClick={() => { setSlotId(slot.id); setHeld(false) }}
            >
              <strong className="pp-mono">{slot.time}</strong>
              <span>{slot.resourceLabel}</span>
              <span className="ev-slot-seats">{slot.seatsLeft} open</span>
            </button>
          ))}
        </div>
      </div>

      <div className="ev-widget-section ev-guest-row">
        <div>
          <span className="ev-widget-label">3. Guests</span>
          <span className="ev-widget-sub">{formatMoney(scenario.unitPrice, scenario.currency)} per guest</span>
        </div>
        <div className="ev-stepper" role="group" aria-label="Guest count">
          <button
            type="button"
            aria-label="Remove guest"
            disabled={effectiveGuests <= 1}
            onClick={() => { setGuests(Math.max(1, effectiveGuests - 1)); setHeld(false) }}
          >
            <Minus size={16} aria-hidden="true" />
          </button>
          <span className="pp-mono ev-stepper-val" aria-live="polite">{effectiveGuests}</span>
          <button
            type="button"
            aria-label="Add guest"
            disabled={effectiveGuests >= maxSelectable}
            onClick={() => { setGuests(Math.min(maxSelectable, effectiveGuests + 1)); setHeld(false) }}
          >
            <Plus size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="ev-widget-section">
        <span className="ev-widget-label">4. Optional add-ons</span>
        <div className="ev-addon-list">
          {scenario.addons.map((addon) => {
            const active = Boolean(selectedAddons[addon.id])
            return (
              <button
                key={addon.id}
                type="button"
                className={`ev-addon-btn ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                onClick={() => toggleAddon(addon.id)}
              >
                <span className="ev-addon-name">{addon.label}</span>
                <span className="pp-mono ev-addon-price">
                  +{formatMoney(addon.price, scenario.currency)}{addon.perGuest ? ' / guest' : ''}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="ev-widget-footer">
        <div className="ev-pay-toggle" role="group" aria-label="Checkout method">
          <button
            type="button"
            className={`ev-choice-btn ${paymentMethod === 'vipps' ? 'is-active' : ''}`}
            aria-pressed={paymentMethod === 'vipps'}
            onClick={() => setPaymentMethod('vipps')}
          >
            Vipps MobilePay
          </button>
          <button
            type="button"
            className={`ev-choice-btn ${paymentMethod === 'stripe' ? 'is-active' : ''}`}
            aria-pressed={paymentMethod === 'stripe'}
            onClick={() => setPaymentMethod('stripe')}
          >
            Card via Stripe
          </button>
        </div>

        <div className="ev-widget-total-row">
          <div>
            <span className="ev-widget-total-label">Total ({effectiveGuests} {effectiveGuests === 1 ? 'guest' : 'guests'})</span>
            <span className="ev-widget-vat">{scenario.vatLabel}</span>
          </div>
          <strong className="pp-mono ev-widget-total-val">{formatMoney(grandTotal, scenario.currency)}</strong>
        </div>

        <button
          type="button"
          className="ev-widget-cta"
          onClick={() => setHeld((v) => !v)}
          style={{
            backgroundColor: `var(--visitor-fill, ${defaultBrand.fill})`,
            color: `var(--visitor-on-fill, ${defaultBrand.onFill})`,
          }}
        >
          {held ? (
            <>
              <Check size={16} strokeWidth={2.5} aria-hidden="true" />
              Seats held on {activeDate?.label} {activeSlot?.time} ({paymentMethod === 'vipps' ? 'Vipps' : 'Stripe'})
            </>
          ) : (
            `Hold ${effectiveGuests} ${effectiveGuests === 1 ? 'seat' : 'seats'} · ${paymentMethod === 'vipps' ? 'Vipps' : 'Card'}`
          )}
        </button>

        <p className="ev-widget-status" role="status">
          {held
            ? `Sample hold active: ${effectiveGuests} spots held for 15 minutes in this example. ${scenario.templateSummary} Payment methods activate once configured.`
            : `Sample using the ${scenario.templateLabel}. Payment methods activate once configured for your account.`}
        </p>
      </div>
    </div>
  )
}
