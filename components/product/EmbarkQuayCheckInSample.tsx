'use client'

/**
 * Interactive Embark Operational Samples:
 *   1. <EmbarkQuayCheckInSample scenario? /> (Quay/Dock/Meeting-Point Check-In, Resource/Guide Swap, Trade/Group Allocation)
 *   2. <EmbarkCruiseTradeBridge scenario? /> (Two-Sided Portlink DMC Request <-> Embark Operator Confirmation)
 *
 * When `scenario` is omitted, both components render the exact Bergen RIB Fjordland Adventures defaults used on /embark/.
 */
import { useMemo, useState } from 'react'
import { Check, Plus } from 'lucide-react'
import { customerBrand } from '@/lib/customer-brand'
import VisitorName from '@/components/brand/VisitorName'
import type { VerticalOperationsScenario, VerticalTradeScenario } from '@/lib/embark-verticals/types'

const DEFAULT_OPERATIONS_SCENARIO: VerticalOperationsScenario = {
  operatorFallback: 'Fjordland Adventures AS',
  defaultAccentHex: '#be4412',
  resourceControlLabel: '1. Assign vessel (live capacity & conflict lock)',
  resourceAriaLabel: 'Assign vessel',
  guideControlLabel: '2. Assign certified guide',
  guideAriaLabel: 'Assign guide',
  allocationControlLabel: '3. Incoming Portlink DMC allocation',
  allocationOffLabel: 'Accept +12 cruise guests',
  allocationOnLabel: 'Accepted: +12 cruise guests',
  dateTimeLabel: '06.08.2026 kl. 10.00',
  departureTitle: '10.00 Icefjord & Fjord RIB Safari',
  phoneShortTitle: '10.00 RIB Safari',
  phoneTimeLabel: 'kl. 09.54 · Live manifest',
  boardingMeterLabel: 'Live Quay Boarding',
  unitLabelPlural: 'seats',
  resourceKpiLabel: 'Assigned Vessel',
  guideKpiLabel: 'Assigned Guide',
  checkedInBadgeLabel: 'Aboard',
  allCheckedLabel: 'Ready to Cast Off',
  phoneAllCheckedLabel: '100% Aboard · Ready to Cast Off',
  footerNote: 'Check-ins update the departure manifest and Portlink DMC record in real time.',
  resources: {
    primary: {
      id: 'primary',
      name: 'RIB Havørn',
      capacity: 12,
      location: 'Pontoon B2 · Zachariasbryggen',
      typeLabel: '12-seat High-Speed RIB',
      buttonLabel: 'RIB Havørn (12 seats)',
    },
    expanded: {
      id: 'expanded',
      name: 'MS Fjordsyn',
      capacity: 24,
      location: 'Quay C1 · Torget Harbour',
      typeLabel: '24-seat Heated Fjord Cruiser',
      buttonLabel: 'MS Fjordsyn (24 seats)',
    },
  },
  guides: {
    lead: {
      id: 'lead',
      name: 'Marte Lind',
      shortName: 'Marte L.',
      langs: 'NO / EN / DE',
      cert: 'STCW Crowd & High-Speed Craft',
    },
    backup: {
      id: 'backup',
      name: 'Erik Solberg',
      shortName: 'Erik S.',
      langs: 'NO / EN',
      cert: 'STCW Master <24m & Rescue',
    },
  },
  baseGuests: [
    {
      id: 'hansen',
      label: 'Hansen Party #74',
      pax: 4,
      channel: 'Direct Web (/w/fjordland)',
      payment: 'Paid 5 960,00 kr (Vipps)',
      defaultChecked: true,
    },
    {
      id: 'bergmann',
      label: 'Bergmann #81',
      pax: 2,
      channel: 'Direct Web (/w/fjordland)',
      payment: 'Paid 2 980,00 kr (Stripe)',
      defaultChecked: true,
    },
    {
      id: 'cruisepax104',
      label: 'Cruisepax #104 (MS Aster Brisa)',
      pax: 4,
      channel: 'Fjordhaven Shorex DMC',
      payment: 'Trade Voucher #BGO-104',
      defaultChecked: false,
    },
    {
      id: 'booking88',
      label: 'Direct Booking #88 (Lindqvist)',
      pax: 2,
      channel: 'Direct Web (/w/fjordland)',
      payment: 'Paid 2 980,00 kr (Vipps)',
      defaultChecked: false,
    },
  ],
  extraAllocationRow: {
    id: 'dmc210',
    label: 'Fjordhaven DMC Block #210 (MS Aster Brisa)',
    pax: 12,
    channel: 'Portlink Trade API (Skolten Berth 3)',
    payment: 'Net Contract · 14 280,00 kr',
    defaultChecked: true,
  },
}

const DEFAULT_TRADE_SCENARIO: VerticalTradeScenario = {
  operatorFallback: 'Fjordland Adventures AS',
  defaultAccentHex: '#be4412',
  sideATitle: 'Fjordhaven Shorex DMC · Bergen Call',
  sideASubtitle: 'Side A · Shorex DMC in Portlink',
  arrivalLabel: 'Vessel & Berth Arrival',
  arrivalSub: 'MS Aster Brisa (IMO 9842114) · Skolten North Berth 3',
  arrivalTime: '06.08.2026 kl. 08.00',
  excursions: [
    { title: '09.30 Mount Fløyen & Bryggen Walk', sub: 'Coach #4 + Certified Guide (DE / EN)', seats: '48 seats' },
    { title: '10.00 Icefjord & Fjord RIB Safari', sub: 'High-speed fjord run · Zachariasbryggen', seats: '12 seats' },
  ],
  sideBSubtitle: 'Side B · Local Tour Operator in Embark',
  portsBadge: 'Visible in Bergen · Flåm · Ålesund',
  requestTitle: 'Trade Request #TR-2026-806',
  requestSub: 'From Fjordhaven Shorex DMC · 60 seats total across 2 departures',
  requestAmount: '60 000,00 kr net',
  allocationSub: 'MS Fjordsyn + Coach #4 · Guides Marte L. & Erik S.',
  confirmedNote: 'Allocation confirmed for call BGO-2026-0806. These seats leave public widget inventory.',
  pendingNote: 'Prices are only ever shared on request; confirming locks quota on your departure board.',
}

function buildInitialChecked(s: VerticalOperationsScenario): Record<string, boolean> {
  const map: Record<string, boolean> = {}
  for (const row of s.baseGuests) map[row.id] = row.defaultChecked
  map[s.extraAllocationRow.id] = s.extraAllocationRow.defaultChecked
  return map
}

export function EmbarkQuayCheckInSample({ scenario }: { scenario?: VerticalOperationsScenario }) {
  const s = scenario ?? DEFAULT_OPERATIONS_SCENARIO
  const defaultBrand = useMemo(() => customerBrand(s.defaultAccentHex), [s.defaultAccentHex])

  const [resourceId, setResourceId] = useState<'primary' | 'expanded'>('primary')
  const [guideId, setGuideId] = useState<'lead' | 'backup'>('lead')
  const [extraAccepted, setExtraAccepted] = useState<boolean>(false)
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() => buildInitialChecked(s))

  const activeRows = extraAccepted ? [...s.baseGuests, s.extraAllocationRow] : s.baseGuests
  const resource = s.resources[resourceId]
  const guide = s.guides[guideId]

  const bookedSeats = activeRows.reduce((sum, r) => sum + r.pax, 0)
  const aboardSeats = activeRows.reduce((sum, r) => sum + (checkedMap[r.id] ? r.pax : 0), 0)
  const remainingCheckIn = bookedSeats - aboardSeats
  const openQuota = Math.max(0, resource.capacity - bookedSeats)
  const allAboard = aboardSeats === bookedSeats && bookedSeats > 0
  const progressPct = Math.min(100, Math.round((aboardSeats / resource.capacity) * 100))

  function toggleRow(id: string) {
    setCheckedMap((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  function checkInNext() {
    const nextUnchecked = activeRows.find((r) => !checkedMap[r.id])
    if (nextUnchecked) {
      setCheckedMap((prev) => ({ ...prev, [nextUnchecked.id]: true }))
    }
  }

  function checkInAll() {
    const next: Record<string, boolean> = {}
    for (const r of activeRows) next[r.id] = true
    setCheckedMap(next)
  }

  function handleResourceChange(nextResource: 'primary' | 'expanded') {
    setResourceId(nextResource)
    if (nextResource === 'primary' && extraAccepted) {
      setExtraAccepted(false)
    }
  }

  function handleToggleExtra() {
    const next = !extraAccepted
    setExtraAccepted(next)
    if (next && resourceId === 'primary') {
      setResourceId('expanded')
    }
  }

  return (
    <div className="pp-sample-shell" data-testid="embark-quay-checkin-sample" data-brand-scope="">
      <div className="pp-sample-controls">
        <div className="pp-control-block">
          <span className="pp-control-label">{s.resourceControlLabel}</span>
          <div className="pp-segmented" role="group" aria-label={s.resourceAriaLabel}>
            <button
              type="button"
              className={`pp-seg-btn ${resourceId === 'primary' ? 'is-active' : ''}`}
              aria-pressed={resourceId === 'primary'}
              onClick={() => handleResourceChange('primary')}
            >
              {s.resources.primary.buttonLabel}
            </button>
            <button
              type="button"
              className={`pp-seg-btn ${resourceId === 'expanded' ? 'is-active' : ''}`}
              aria-pressed={resourceId === 'expanded'}
              onClick={() => handleResourceChange('expanded')}
            >
              {s.resources.expanded.buttonLabel}
            </button>
          </div>
        </div>

        <div className="pp-control-block">
          <span className="pp-control-label">{s.guideControlLabel}</span>
          <div className="pp-segmented" role="group" aria-label={s.guideAriaLabel}>
            <button
              type="button"
              className={`pp-seg-btn ${guideId === 'lead' ? 'is-active' : ''}`}
              aria-pressed={guideId === 'lead'}
              onClick={() => setGuideId('lead')}
            >
              {s.guides.lead.name} ({s.guides.lead.langs})
            </button>
            <button
              type="button"
              className={`pp-seg-btn ${guideId === 'backup' ? 'is-active' : ''}`}
              aria-pressed={guideId === 'backup'}
              onClick={() => setGuideId('backup')}
            >
              {s.guides.backup.name} ({s.guides.backup.langs})
            </button>
          </div>
        </div>

        <div className="pp-control-block">
          <span className="pp-control-label">{s.allocationControlLabel}</span>
          <button
            type="button"
            className={`pp-dmc-toggle-btn ${extraAccepted ? 'is-active' : ''}`}
            aria-pressed={extraAccepted}
            onClick={handleToggleExtra}
          >
            <span className="pp-dmc-dot" aria-hidden="true" />
            <span>{extraAccepted ? s.allocationOnLabel : s.allocationOffLabel}</span>
          </button>
        </div>
      </div>

      <div className="pp-embark-sample-grid">
        <div
          className="pp-ui-card"
          data-ui
          style={{ borderTop: `4px solid var(--visitor-surface, ${defaultBrand.surface})` }}
        >
          <div className="pp-ui-hd">
            <div>
              <div className="pp-ui-meta">
                <span className="pp-mono">{s.dateTimeLabel}</span>
                <span className="pp-sep" aria-hidden="true">·</span>
                <span>{resource.location}</span>
                <span className="pp-sep" aria-hidden="true">·</span>
                <span
                  className="pp-brand-badge"
                  style={{
                    backgroundColor: `var(--visitor-fill, ${defaultBrand.fill})`,
                    color: `var(--visitor-on-fill, ${defaultBrand.onFill})`,
                  }}
                >
                  <VisitorName fallback={s.operatorFallback} />
                </span>
              </div>
              <h3 className="pp-ui-title">{s.departureTitle}</h3>
            </div>
            <span className={`pp-chip ${allAboard ? 'pp-chip--ok' : 'pp-chip--info'}`}>
              {allAboard
                ? `${aboardSeats}/${resource.capacity} ${s.checkedInBadgeLabel} · ${s.allCheckedLabel}`
                : `${aboardSeats} of ${bookedSeats} Checked In`}
            </span>
          </div>

          <div className="pp-ui-summary-strip">
            <div className="pp-ui-meter-wrap">
              <div className="pp-ui-meter-top">
                <span className="pp-ui-meter-label">
                  {s.boardingMeterLabel} ({aboardSeats} {s.checkedInBadgeLabel.toLowerCase()} · {bookedSeats} booked · {openQuota} open {s.unitLabelPlural})
                </span>
                <span className="pp-mono pp-ui-meter-frac">
                  {aboardSeats}/{resource.capacity} {s.unitLabelPlural}
                </span>
              </div>
              <div className="pp-progress-bar" aria-hidden="true">
                <span className="pp-progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
            <div className="pp-ui-kpis">
              <div className="pp-ui-kpi">
                <span className="pp-ui-kpi-label">{s.resourceKpiLabel}</span>
                <strong className="pp-mono pp-ui-kpi-val">
                  {resource.name} ({resource.capacity}p)
                </strong>
              </div>
              <div className="pp-ui-kpi">
                <span className="pp-ui-kpi-label">{s.guideKpiLabel} ({guide.langs})</span>
                <strong className="pp-ui-kpi-val">{guide.name}</strong>
              </div>
            </div>
          </div>

          <div className="pp-ui-rows">
            {activeRows.map((row) => {
              const isChecked = Boolean(checkedMap[row.id])
              return (
                <div className={`pp-ui-row pp-ui-row--manifest ${isChecked ? 'is-checked' : ''}`} key={row.id}>
                  <div className="pp-ui-row-main">
                    <strong className="pp-ui-row-title">{row.label}</strong>
                    <span className="pp-ui-row-sub">
                      {row.channel} · {row.payment}
                    </span>
                  </div>
                  <span className="pp-mono pp-ui-row-metric">{row.pax} guests</span>
                  <button
                    type="button"
                    className={`pp-checkin-btn ${isChecked ? 'is-checked' : ''}`}
                    aria-pressed={isChecked}
                    onClick={() => toggleRow(row.id)}
                  >
                    {isChecked ? (
                      <>
                        {s.checkedInBadgeLabel} <Check className="pp-inline-icon" size={14} strokeWidth={2.5} aria-hidden="true" />
                      </>
                    ) : (
                      `Check in (+${row.pax})`
                    )}
                  </button>
                </div>
              )
            })}
          </div>

          <div className="pp-ui-footer-bar">
            <span className="pp-ui-footer-note">{s.footerNote}</span>
            <div className="pp-ui-footer-actions">
              <button
                type="button"
                className="pp-action-secondary"
                disabled={remainingCheckIn === 0}
                onClick={checkInNext}
              >
                Scan QR ticket
              </button>
              <button
                type="button"
                className="pp-action-primary"
                disabled={remainingCheckIn === 0}
                onClick={checkInAll}
              >
                {remainingCheckIn > 0 ? `Check in remaining ${remainingCheckIn} guests` : 'All guests checked in'}
              </button>
            </div>
          </div>
        </div>

        <div className="pp-phone-column">
          <div className="pp-phone-shell" aria-label="Guide on-tour mobile check-in preview">
            <div className="pp-phone-notch" aria-hidden="true" />
            <div className="pp-phone-screen" data-ui>
              <div className="pp-phone-top">
                <span className="pp-mono pp-phone-time">{s.phoneTimeLabel}</span>
                <span className="pp-phone-guide">Guide: {guide.shortName}</span>
              </div>
              <div className="pp-phone-title-block">
                <strong>{s.phoneShortTitle}</strong>
                <span>
                  <VisitorName fallback={s.operatorFallback} /> · {resource.name} · {guide.langs}
                </span>
              </div>
              <div className="pp-phone-counter" aria-live="polite">
                <span className="pp-mono pp-phone-count-num">{aboardSeats}</span>
                <span className="pp-phone-count-sub">
                  {' '}of {bookedSeats} {s.checkedInBadgeLabel.toLowerCase()} ({resource.capacity} cap)
                </span>
              </div>
              <div className="pp-phone-list">
                {activeRows.map((row) => {
                  const isChecked = Boolean(checkedMap[row.id])
                  return (
                    <div
                      key={row.id}
                      className={`pp-phone-guest-btn ${isChecked ? 'is-checked' : ''}`}
                      onClick={() => toggleRow(row.id)}
                    >
                      <span className="pp-phone-guest-info">
                        <strong>{row.label}</strong>
                        <small>
                          {row.pax} pax · {row.channel}
                        </small>
                      </span>
                      <button
                        type="button"
                        className="pp-phone-tick"
                        aria-pressed={isChecked}
                        aria-label={`${isChecked ? 'Checked in' : 'Check in'}: ${row.label}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleRow(row.id)
                        }}
                      >
                        {isChecked ? <Check size={16} strokeWidth={2.5} aria-hidden="true" /> : <Plus size={16} strokeWidth={2.5} aria-hidden="true" />}
                      </button>
                    </div>
                  )
                })}
              </div>
              <div className="pp-phone-bottom">
                <button
                  type="button"
                  className="pp-phone-cta"
                  disabled={remainingCheckIn === 0}
                  onClick={checkInAll}
                >
                  {remainingCheckIn > 0 ? `Check in all (${remainingCheckIn} left)` : s.phoneAllCheckedLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function EmbarkCruiseTradeBridge({ scenario }: { scenario?: VerticalTradeScenario }) {
  const s = scenario ?? DEFAULT_TRADE_SCENARIO
  const defaultBrand = useMemo(() => customerBrand(s.defaultAccentHex), [s.defaultAccentHex])
  const [confirmed, setConfirmed] = useState<boolean>(true)

  return (
    <div className="pp-bridge-shell" data-testid="embark-cruise-trade-bridge" data-brand-scope="">
      <div className="pp-bridge-controls">
        <span className="pp-control-label">Request state</span>
        <div className="pp-segmented" role="group" aria-label="Trade request state">
          <button
            type="button"
            className={`pp-seg-btn ${!confirmed ? 'is-active' : ''}`}
            aria-pressed={!confirmed}
            onClick={() => setConfirmed(false)}
          >
            Incoming request
          </button>
          <button
            type="button"
            className={`pp-seg-btn ${confirmed ? 'is-active' : ''}`}
            aria-pressed={confirmed}
            onClick={() => setConfirmed(true)}
          >
            Allocation confirmed
          </button>
        </div>
      </div>

      <div className="pp-bridge-grid">
        <div className="pp-ui-card pp-bridge-card" data-ui>
          <div className="pp-ui-hd">
            <div>
              <span className="pp-ui-meta pp-mono">{s.sideASubtitle}</span>
              <h3 className="pp-ui-title">{s.sideATitle}</h3>
            </div>
            <span className={`pp-chip ${confirmed ? 'pp-chip--ok' : 'pp-chip--warn'}`}>
              {confirmed ? 'Programme Confirmed' : 'Awaiting Operator'}
            </span>
          </div>
          <div className="pp-ui-rows">
            <div className="pp-ui-row">
              <div className="pp-ui-row-main">
                <strong className="pp-ui-row-title">{s.arrivalLabel}</strong>
                <span className="pp-ui-row-sub">{s.arrivalSub}</span>
              </div>
              <span className="pp-mono pp-ui-row-metric">{s.arrivalTime}</span>
            </div>
            {s.excursions.map((ex) => (
              <div className="pp-ui-row" key={ex.title}>
                <div className="pp-ui-row-main">
                  <strong className="pp-ui-row-title">{ex.title}</strong>
                  <span className="pp-ui-row-sub">{ex.sub}</span>
                </div>
                <span className="pp-mono pp-ui-row-metric">{ex.seats}</span>
                <span className={`pp-chip ${confirmed ? 'pp-chip--ok' : 'pp-chip--warn'}`}>
                  {confirmed ? 'Locked' : 'Requested'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          className="pp-ui-card pp-bridge-card"
          data-ui
          style={{ borderTop: `4px solid var(--visitor-surface, ${defaultBrand.surface})` }}
        >
          <div className="pp-ui-hd">
            <div>
              <div className="pp-ui-meta pp-mono">
                <span>{s.sideBSubtitle}</span>
                <span className="pp-sep" aria-hidden="true">·</span>
                <span
                  className="pp-brand-badge"
                  style={{
                    backgroundColor: `var(--visitor-fill, ${defaultBrand.fill})`,
                    color: `var(--visitor-on-fill, ${defaultBrand.onFill})`,
                  }}
                >
                  <VisitorName fallback={s.operatorFallback} />
                </span>
              </div>
              <h3 className="pp-ui-title"><VisitorName fallback={s.operatorFallback} /> · Trade Inbox</h3>
            </div>
            <span className="pp-chip pp-chip--info">{s.portsBadge}</span>
          </div>
          <div className="pp-ui-rows">
            <div className="pp-ui-row">
              <div className="pp-ui-row-main">
                <strong className="pp-ui-row-title">{s.requestTitle}</strong>
                <span className="pp-ui-row-sub">{s.requestSub}</span>
              </div>
              <span className="pp-mono pp-ui-row-metric">{s.requestAmount}</span>
            </div>
            <div className="pp-ui-row">
              <div className="pp-ui-row-main">
                <strong className="pp-ui-row-title">Resource &amp; Guide Allocation</strong>
                <span className="pp-ui-row-sub">{s.allocationSub}</span>
              </div>
              <span className={`pp-chip ${confirmed ? 'pp-chip--ok' : 'pp-chip--info'}`}>
                {confirmed ? 'Quota Reserved' : 'Available'}
              </span>
            </div>
          </div>
          <div className="pp-ui-footer-bar">
            <span className="pp-ui-footer-note">{confirmed ? s.confirmedNote : s.pendingNote}</span>
            <button
              type="button"
              className="pp-action-primary"
              onClick={() => setConfirmed((v) => !v)}
            >
              {confirmed ? (
                <>
                  Confirmed <Check className="pp-inline-icon" size={14} strokeWidth={2.5} aria-hidden="true" /> Reset
                </>
              ) : (
                'Confirm allocation & pricing'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
