'use client'

import { useState } from 'react'
import { Check, Lock, Minus, Plus } from 'lucide-react'
import VisitorName from '@/components/brand/VisitorName'
import { useBrand } from '@/components/brand/useBrand'
import LiveAppShell from './LiveAppShell'
import {
  INVOICE_LEDGER_ROWS,
  formatNok,
  slugifyCompany,
} from './embark-data'

const DATES = [
  { id: 'thu', label: 'Thu 06.08' },
  { id: 'fri', label: 'Fri 07.08' },
  { id: 'sat', label: 'Sat 08.08' },
] as const

const SLOTS = [
  { id: 's10', label: 'kl. 10.00', seatsLeft: 6 },
  { id: 's13', label: 'kl. 13.30', seatsLeft: 8 },
] as const

const UNIT_PRICE_NOK = 1490

export default function EmbarkWidgetInvoicesSurface() {
  const { brand } = useBrand()
  const [view, setView] = useState<'split' | 'widget' | 'invoices'>('split')
  const [dateId, setDateId] = useState<(typeof DATES)[number]['id']>('thu')
  const [slotId, setSlotId] = useState<(typeof SLOTS)[number]['id']>('s10')
  const [guests, setGuests] = useState(2)
  const [held, setHeld] = useState(false)
  const [invoiceFilter, setInvoiceFilter] = useState<'all' | 'paid' | 'open'>('all')

  const slug = slugifyCompany(brand.companyName)
  const activeSlot = SLOTS.find((s) => s.id === slotId) ?? SLOTS[0]
  const activeDate = DATES.find((d) => d.id === dateId) ?? DATES[0]
  const maxGuests = activeSlot.seatsLeft
  const effectiveGuests = Math.min(guests, maxGuests)
  const totalNok = effectiveGuests * UNIT_PRICE_NOK

  const filteredInvoices =
    invoiceFilter === 'all'
      ? INVOICE_LEDGER_ROWS
      : INVOICE_LEDGER_ROWS.filter((row) => row.category === invoiceFilter)

  const paidCount = INVOICE_LEDGER_ROWS.filter((r) => r.category === 'paid').length
  const openCount = INVOICE_LEDGER_ROWS.filter((r) => r.category === 'open').length

  return (
    <LiveAppShell
      activeNav="channels"
      sectionLabel="Channels & Billing"
      pageTitle="Booking widget & settlements"
      testId="embark-widget-invoices-surface"
      tabs={[
        { id: 'split', label: 'Widget & ledger' },
        { id: 'widget', label: 'Booking widget' },
        { id: 'invoices', label: 'Invoices & payouts', count: INVOICE_LEDGER_ROWS.length },
      ]}
      activeTab={view}
      onTabChange={(next) => setView(next as 'split' | 'widget' | 'invoices')}
    >
      <div className={`es-split ${view !== 'split' ? 'es-split--single' : ''}`}>
        {view !== 'invoices' && (
          <div className="es-widget-pane" data-brand-scope="" data-testid="embark-live-widget">
            <div className="es-widget-accent-bar" aria-hidden="true" />
            <div className="es-url-bar">
              <Lock size={12} aria-hidden="true" />
              <span className="es-url-text" data-testid="embark-widget-url">
                embark.portlink.app/w/{slug}
              </span>
            </div>

            <div className="es-widget-body">
              <div className="es-widget-brand">
                <span className="es-widget-brand-left">
                  <span className="es-widget-dot" aria-hidden="true" />
                  <VisitorName fallback="Fjordland Adventures AS" />
                </span>
                <span className="es-chip es-chip--neutral">Direct widget</span>
              </div>

              <div className="es-widget-tour">
                <p className="es-widget-tour-title">Icefjord &amp; Fjord RIB Safari (2,5 h)</p>
                <p>Zachariasbryggen Pier 2 · 1 490,00 kr per guest</p>
              </div>

              <div className="es-widget-field">
                <span className="es-widget-label">Date</span>
                <div className="es-choice-row" role="group" aria-label="Choose date">
                  {DATES.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      className="es-choice-btn"
                      aria-pressed={dateId === d.id}
                      onClick={() => {
                        setDateId(d.id)
                        setHeld(false)
                      }}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="es-widget-field">
                <span className="es-widget-label">Departure time</span>
                <div className="es-choice-row" role="group" aria-label="Choose departure time">
                  {SLOTS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className="es-choice-btn es-mono"
                      aria-pressed={slotId === s.id}
                      onClick={() => {
                        setSlotId(s.id)
                        setHeld(false)
                      }}
                    >
                      {s.label} ({s.seatsLeft} left)
                    </button>
                  ))}
                </div>
              </div>

              <div className="es-guest-row">
                <div>
                  <span className="es-widget-label">Guests</span>
                  <p>{activeDate.label} {activeSlot.label}</p>
                </div>
                <div className="es-stepper" role="group" aria-label="Number of guests">
                  <button
                    type="button"
                    className="es-stepper-btn"
                    aria-label="Decrease guests"
                    disabled={effectiveGuests <= 1}
                    onClick={() => {
                      setGuests(Math.max(1, effectiveGuests - 1))
                      setHeld(false)
                    }}
                  >
                    <Minus size={14} aria-hidden="true" />
                  </button>
                  <span className="es-mono es-stepper-val" aria-live="polite">
                    {effectiveGuests}
                  </span>
                  <button
                    type="button"
                    className="es-stepper-btn"
                    aria-label="Increase guests"
                    disabled={effectiveGuests >= maxGuests}
                    onClick={() => {
                      setGuests(Math.min(maxGuests, effectiveGuests + 1))
                      setHeld(false)
                    }}
                  >
                    <Plus size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="es-total-row">
                <div>
                  <span className="es-widget-label">Total incl. 12 % Norwegian passenger VAT</span>
                  <p>Vipps MobilePay or Stripe Card when configured</p>
                </div>
                <span className="es-total-amount">{formatNok(totalNok)}</span>
              </div>

              <button
                type="button"
                className="es-widget-cta"
                data-testid="embark-widget-cta"
                onClick={() => setHeld(true)}
              >
                {held ? (
                  <>
                    <Check size={16} aria-hidden="true" />
                    {effectiveGuests} {effectiveGuests === 1 ? 'seat' : 'seats'} held (sample)
                  </>
                ) : (
                  'Hold seats · Vipps or Card'
                )}
              </button>

              {held && (
                <div className="es-widget-held" role="status">
                  Held {effectiveGuests} {effectiveGuests === 1 ? 'seat' : 'seats'} on {activeDate.label} {activeSlot.label} for 15 min. Sample checkout, no charge taken.
                </div>
              )}
            </div>
          </div>
        )}

        {view !== 'widget' && (
          <div className="es-invoices-pane" data-testid="embark-invoices-pane">
            <div className="es-card-head">
              <span className="es-card-title">Invoices &amp; settlement ledger</span>
              <span className="es-card-meta">NOK · Bergen</span>
            </div>

            <div className="es-filter-row" role="group" aria-label="Filter invoices">
              <button
                type="button"
                className="es-filter-btn"
                aria-pressed={invoiceFilter === 'all'}
                onClick={() => setInvoiceFilter('all')}
              >
                All ({INVOICE_LEDGER_ROWS.length})
              </button>
              <button
                type="button"
                className="es-filter-btn"
                aria-pressed={invoiceFilter === 'paid'}
                onClick={() => setInvoiceFilter('paid')}
              >
                Paid ({paidCount})
              </button>
              <button
                type="button"
                className="es-filter-btn"
                aria-pressed={invoiceFilter === 'open'}
                onClick={() => setInvoiceFilter('open')}
              >
                Open ({openCount})
              </button>
            </div>

            <div>
              {filteredInvoices.map((row) => (
                <div key={row.id} className="es-ledger-row">
                  <div className="es-ledger-main">
                    <span className="es-ledger-ref">{row.ref} · {row.customer}</span>
                    <span className="es-ledger-sub">{row.method}</span>
                  </div>
                  <div className="es-ledger-right">
                    <span className="es-mono es-ledger-amount">{formatNok(row.amountNok)}</span>
                    <span className={`es-chip es-chip--${row.tone}`}>{row.status}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="es-issuer-foot">
              <span>
                Issuer: <strong><VisitorName fallback="Fjordland Adventures AS" /></strong>
              </span>
              <span>Sample settlement ledger</span>
            </div>
          </div>
        )}
      </div>
    </LiveAppShell>
  )
}
