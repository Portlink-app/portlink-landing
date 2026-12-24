'use client'

import { useState } from 'react'
import Link from 'next/link'
import { VELA_NORDIC } from '@/lib/customers/vela-nordic'

const OPEN_ITEMS = [
  {
    id: 'towage',
    title: 'Towage slot · Nordhav Towage',
    owner: 'agent' as const,
    ownerLabel: 'Port agent',
    due: '05.08 kl. 12.00',
    actionLabel: 'Confirm tug slot',
    confirmedLabel: 'Tug slot confirmed',
  },
  {
    id: 'fal',
    title: 'Crew & guest manifest (FAL 5 & 6)',
    owner: 'line' as const,
    ownerLabel: 'Cruise line',
    due: '05.08 kl. 16.00',
    actionLabel: 'Mark uploaded',
    confirmedLabel: 'Manifest uploaded',
  },
] as const

export default function PlatformHeroCard({ href }: { href: (p: string) => string }) {
  const [role, setRole] = useState<'agent' | 'line'>('agent')
  const [confirmed, setConfirmed] = useState<Record<string, boolean>>({})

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
        {OPEN_ITEMS.map((item) => {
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
