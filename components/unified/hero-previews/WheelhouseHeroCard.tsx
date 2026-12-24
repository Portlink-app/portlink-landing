'use client'

import { useState } from 'react'
import Link from 'next/link'
import { VELA_NORDIC } from '@/lib/customers/vela-nordic'

export default function WheelhouseHeroCard({ href }: { href: (p: string) => string }) {
  const [opened, setOpened] = useState(true)
  const [status, setStatus] = useState<'In review' | 'Confirmed'>('In review')

  return (
    <div className="htp-card" data-theme="light" aria-label="Linked berth task preview">
      <div className="htp-head">
        <div>
          <p className="htp-context">Sample task · Standalone or inside Platform</p>
          <p className="htp-title">Confirm tug slot · Skolten North 3</p>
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
          <strong className="htp-metric-val">H. Lindqvist</strong>
        </div>
        <div className="htp-metric-wide">
          <span className="htp-metric-label">Deadline</span>
          <strong className="htp-metric-val">05.08 kl. 12.00</strong>
        </div>
      </div>

      {opened && (
        <div className="htp-row">
          <div className="htp-row-info">
            <strong>Towage slot · 2 x ASD tugs (Nordhav Towage)</strong>
            <span>Linked to the MS Aster Brisa call, Bergen, arrival 06.08.2026 kl. 08.00.</span>
          </div>
          <button
            type="button"
            className="htp-action-btn"
            aria-pressed={status === 'Confirmed'}
            onClick={() => setStatus((s) => (s === 'Confirmed' ? 'In review' : 'Confirmed'))}
          >
            {status === 'Confirmed' ? 'Reopen task' : 'Confirm tug slot'}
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
