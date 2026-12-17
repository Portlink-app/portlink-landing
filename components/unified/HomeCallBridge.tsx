'use client'

import { useState } from 'react'
import './hero-task-preview.css'

/**
 * Interactive same-call bridge on the homepage: shifting the Bergen arrival time
 * shows how Portlink Platform, Embark and Wheelhouse update together.
 */
export default function HomeCallBridge() {
  const [delayed, setDelayed] = useState(false)

  return (
    <div className="htp-card" style={{ marginTop: 24 }} data-theme="light" aria-label="Connected port call example">
      <div className="htp-head">
        <div>
          <p className="htp-context">Sample call · MS Aster Brisa · Bergen · Skolten North 3</p>
          <p className="htp-title">
            {delayed ? 'Arrival shifted to 09.30 (+90 min)' : 'Scheduled arrival 08.00'}
          </p>
        </div>
        <div className="htp-switch" role="group" aria-label="Simulate arrival change">
          <button
            type="button"
            className="htp-tab"
            aria-pressed={!delayed}
            onClick={() => setDelayed(false)}
          >
            08.00 on time
          </button>
          <button
            type="button"
            className="htp-tab"
            aria-pressed={delayed}
            onClick={() => setDelayed(true)}
          >
            Shift to 09.30
          </button>
        </div>
      </div>

      <div className="htp-metrics">
        <div>
          <span className="htp-metric-label">Platform · Port call</span>
          <strong className="htp-metric-val">
            {delayed ? 'Tug slot moved to 09.00' : '5 of 7 arranged · 08.00'}
          </strong>
        </div>
        <div>
          <span className="htp-metric-label">Embark · Tour departure</span>
          <strong className="htp-metric-val">
            {delayed ? 'RIB Safari shifted to 11.30' : 'RIB Safari at 10.00 (10/12)'}
          </strong>
        </div>
        <div>
          <span className="htp-metric-label">Wheelhouse · Linked task</span>
          <strong className="htp-metric-val">
            {delayed ? 'Berth notice due 08.30' : 'Berth notice due 07.00'}
          </strong>
        </div>
      </div>
    </div>
  )
}
