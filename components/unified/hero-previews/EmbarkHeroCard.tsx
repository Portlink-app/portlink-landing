'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function EmbarkHeroCard({ href }: { href: (p: string) => string }) {
  const [mode, setMode] = useState<'rib' | 'sauna'>('rib')
  const [checkedDelta, setCheckedDelta] = useState<{ rib: number; sauna: number }>({ rib: 0, sauna: 0 })

  const active = mode === 'rib'
    ? {
        label: 'Maritime departure · Pier 2',
        title: '10.00 Icefjord & Fjord RIB Safari',
        booked: 12,
        capacity: 12,
        checkedIn: 8 + checkedDelta.rib,
        resource: 'RIB Havørn · Marte L.',
      }
    : {
        label: 'Land & shore operator · Dock A',
        title: '11.00 Floating sauna session',
        booked: 6,
        capacity: 8,
        checkedIn: 4 + checkedDelta.sauna,
        resource: 'Sauna Fjord 2 · Self check-in',
      }

  const remaining = Math.max(0, active.booked - active.checkedIn)
  const remainingText =
    remaining === 0
      ? 'All booked guests arrived'
      : remaining === 1
        ? '1 guest still to check in'
        : `${remaining} guests still to check in`

  function handleCheckIn() {
    if (remaining === 0) return
    setCheckedDelta((prev) => ({ ...prev, [mode]: prev[mode] + 1 }))
  }

  return (
    <div className="htp-card" data-theme="light" aria-label="Sample departure live preview">
      <div className="htp-head">
        <div>
          <p className="htp-context">Sample departure · {active.label}</p>
          <p className="htp-title">{active.title}</p>
        </div>
        <span className={`htp-badge ${remaining === 0 ? 'htp-badge--ok' : 'htp-badge--warn'}`}>
          {active.checkedIn}/{active.booked} checked in
        </span>
      </div>

      <div className="htp-switch" role="group" aria-label="Switch operator example">
        <button
          type="button"
          className="htp-tab"
          aria-pressed={mode === 'rib'}
          onClick={() => setMode('rib')}
        >
          Fjord RIB
        </button>
        <button
          type="button"
          className="htp-tab"
          aria-pressed={mode === 'sauna'}
          onClick={() => setMode('sauna')}
        >
          Floating sauna
        </button>
      </div>

      <div className="htp-metrics">
        <div>
          <span className="htp-metric-label">Places booked</span>
          <strong className="htp-metric-val">{active.booked} / {active.capacity}</strong>
        </div>
        <div>
          <span className="htp-metric-label">Arrived</span>
          <strong className="htp-metric-val">{active.checkedIn} guests</strong>
        </div>
        <div className="htp-metric-wide">
          <span className="htp-metric-label">Assigned</span>
          <strong className="htp-metric-val">{active.resource}</strong>
        </div>
      </div>

      <div className="htp-row">
        <div className="htp-row-info">
          <strong>{remainingText}</strong>
          <span>Direct web bookings and capacity stay in sync.</span>
        </div>
        <button
          type="button"
          className="htp-action-btn"
          disabled={remaining === 0}
          onClick={handleCheckIn}
        >
          {remaining === 0 ? 'All checked in' : 'Check in guest'}
        </button>
      </div>

      <div className="htp-foot">
        <a href="#quay-checkin" className="interactive-link">Try full check-in board</a>
        <Link href={href('/embark/for/')} className="interactive-link">See 20 tour types</Link>
      </div>
    </div>
  )
}
