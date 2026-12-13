'use client'

import { useState } from 'react'
import Link from 'next/link'
import { VELA_NORDIC } from '@/lib/customers/vela-nordic'
import './hero-task-preview.css'

type ProductPreviewKind = 'platform' | 'embark' | 'wheelhouse'

export default function HeroTaskPreview({
  product,
  localePrefix = '',
}: {
  product: ProductPreviewKind
  localePrefix?: string
}) {
  const href = (p: string) => (localePrefix ? `${localePrefix}${p}` : p)

  if (product === 'platform') return <PlatformHeroCard href={href} />
  if (product === 'embark') return <EmbarkHeroCard href={href} />
  return <WheelhouseHeroCard href={href} />
}

function PlatformHeroCard({ href }: { href: (p: string) => string }) {
  const [role, setRole] = useState<'agent' | 'line'>('agent')
  const [confirmed, setConfirmed] = useState<Record<string, boolean>>({})

  const items = [
    {
      id: 'towage',
      title: 'Towage slot · BB Borgøy',
      owner: 'agent' as const,
      ownerLabel: 'Port agent',
      due: '05.08 kl. 12.00',
      actionLabel: 'Confirm tug slot',
      confirmedLabel: 'Tug slot confirmed',
    },
    {
      id: 'fal',
      title: 'FAL 2 & 3 crew manifest',
      owner: 'line' as const,
      ownerLabel: 'Cruise line',
      due: '05.08 kl. 16.00',
      actionLabel: 'Mark uploaded',
      confirmedLabel: 'Manifest uploaded',
    },
  ]

  const doneCount = 5 + Object.values(confirmed).filter(Boolean).length

  return (
    <div className="htp-card" data-theme="light" aria-label="Bergen port call live preview">
      <div className="htp-head">
        <div>
          <p className="htp-context">Sample call · Bergen · Skolten North 3</p>
          <p className="htp-title">MS Aster Brisa · {doneCount} of 7 arranged</p>
        </div>
        <span className={`htp-badge ${doneCount === 7 ? 'htp-badge--ok' : 'htp-badge--warn'}`}>
          {doneCount === 7 ? 'All ready' : `${7 - doneCount} open`}
        </span>
      </div>

      <div className="htp-switch" role="group" aria-label="View as team role">
        <button
          type="button"
          className="htp-tab"
          aria-pressed={role === 'agent'}
          onClick={() => setRole('agent')}
        >
          Port agent view
        </button>
        <button
          type="button"
          className="htp-tab"
          aria-pressed={role === 'line'}
          onClick={() => setRole('line')}
        >
          Cruise line view
        </button>
      </div>

      <ul className="htp-list">
        {items.map((item) => {
          const isOwned = item.owner === role
          const isDone = Boolean(confirmed[item.id])
          return (
            <li key={item.id} className="htp-row" data-owned={isOwned ? 'true' : undefined}>
              <div className="htp-row-info">
                <strong>{item.title}</strong>
                <span>{item.ownerLabel} · Due {item.due}</span>
              </div>
              {isOwned ? (
                <button
                  type="button"
                  className="htp-action-btn"
                  aria-pressed={isDone}
                  onClick={() => setConfirmed((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                >
                  {isDone ? item.confirmedLabel : item.actionLabel}
                </button>
              ) : (
                <span className="htp-owner-note">Owned by {item.ownerLabel.toLowerCase()}</span>
              )}
            </li>
          )
        })}
      </ul>

      <div className="htp-foot">
        <a href="#workspace" className="interactive-link">Open full Bergen workspace</a>
        <Link href={href(VELA_NORDIC.href)} className="interactive-link">
          Vela: 150+ Greenland excursions
        </Link>
      </div>
    </div>
  )
}

function EmbarkHeroCard({ href }: { href: (p: string) => string }) {
  const [mode, setMode] = useState<'rib' | 'sauna'>('rib')
  const [checkedDelta, setCheckedDelta] = useState<{ rib: number; sauna: number }>({ rib: 0, sauna: 0 })

  const active = mode === 'rib'
    ? {
        label: 'Maritime departure · Pier 2',
        title: '10.00 Fjord RIB Safari',
        booked: 10,
        capacity: 12,
        checkedIn: 8 + checkedDelta.rib,
        resource: 'RIB Havørn · Marte L.',
      }
    : {
        label: 'Land & shore operator · Dock A',
        title: '11.00 Floating Sauna Session',
        booked: 6,
        capacity: 8,
        checkedIn: 4 + checkedDelta.sauna,
        resource: 'Sauna Fjord 2 · Self check-in',
      }

  const remaining = Math.max(0, active.booked - active.checkedIn)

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
        <div>
          <span className="htp-metric-label">Assigned</span>
          <strong className="htp-metric-val">{active.resource}</strong>
        </div>
      </div>

      <div className="htp-row">
        <div className="htp-row-info">
          <strong>{remaining === 0 ? 'All booked guests arrived' : `${remaining} guest(s) still to check in`}</strong>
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

function WheelhouseHeroCard({ href }: { href: (p: string) => string }) {
  const [opened, setOpened] = useState(true)
  const [status, setStatus] = useState<'In review' | 'Confirmed'>('In review')

  return (
    <div className="htp-card" data-theme="light" aria-label="Linked berth task preview">
      <div className="htp-head">
        <div>
          <p className="htp-context">Sample task · Standalone or inside Platform</p>
          <p className="htp-title">Confirm berth allocation · Skolten North 3</p>
        </div>
        <span className={`htp-badge ${status === 'Confirmed' ? 'htp-badge--ok' : 'htp-badge--warn'}`}>
          {status}
        </span>
      </div>

      <div className="htp-metrics">
        <div>
          <span className="htp-metric-label">Linked call</span>
          <strong className="htp-metric-val">MS Aster Brisa · Bergen</strong>
        </div>
        <div>
          <span className="htp-metric-label">Owner</span>
          <strong className="htp-metric-val">M. Solberg</strong>
        </div>
        <div>
          <span className="htp-metric-label">Deadline</span>
          <strong className="htp-metric-val">05.08 kl. 12.00</strong>
        </div>
      </div>

      {opened && (
        <div className="htp-row">
          <div className="htp-row-info">
            <strong>Berth confirmation #BGO-2026-104</strong>
            <span>Linked to port call arrival (06.08 kl. 08.00). Shift the call and due dates follow.</span>
          </div>
          <button
            type="button"
            className="htp-action-btn"
            aria-pressed={status === 'Confirmed'}
            onClick={() => setStatus((s) => (s === 'Confirmed' ? 'In review' : 'Confirmed'))}
          >
            {status === 'Confirmed' ? 'Reopen task' : 'Confirm berth'}
          </button>
        </div>
      )}

      <div className="htp-foot">
        <button
          type="button"
          className="htp-link-btn"
          aria-expanded={opened}
          onClick={() => setOpened((v) => !v)}
        >
          {opened ? 'Hide task detail' : 'Open task detail'}
        </button>
        <Link href={href(VELA_NORDIC.href)} className="interactive-link">
          Vela uses Wheelhouse boards
        </Link>
      </div>
    </div>
  )
}
