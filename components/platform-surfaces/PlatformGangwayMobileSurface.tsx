'use client'

import { useState } from 'react'
import { Check, ChevronLeft } from 'lucide-react'
import VisitorName from '@/components/brand/VisitorName'
import {
  GANGWAY_APPROVED_PDA_NOK,
  GANGWAY_SERVICES,
  formatNokDecimal,
  formatNokWhole,
} from './platform-data'
import './platform-surfaces.css'

const SIGNED_TOTAL_NOK = GANGWAY_SERVICES.reduce((sum, s) => sum + s.amountNok, 0)

export default function PlatformGangwayMobileSurface() {
  const [masterSigned, setMasterSigned] = useState(true)
  const [synced, setSynced] = useState(false)

  return (
    <div
      className="pl-phone"
      data-ui=""
      data-theme="light"
      data-testid="platform-gangway-mobile-surface"
    >
      <div className="pl-phone-topbar">
        <span className="pl-phone-back">
          <ChevronLeft size={16} aria-hidden="true" />
          Port calls / Bergen
        </span>
        <span className="pls-chip pls-chip--ok">6 / 6 reviewed</span>
      </div>

      <div className="pl-phone-card">
        <div>
          <p className="pl-phone-title">On-board departure report</p>
          <p>
            <VisitorName fallback="Nordkyst Cruise Line" /> · MS Aster Brisa · Skolten 3 · 06.08.2026 kl. 17.30
          </p>
        </div>

        <div className="pl-phone-kpis">
          <div className="pl-phone-kpi">
            <span>Approved PDA</span>
            <strong>{formatNokDecimal(GANGWAY_APPROVED_PDA_NOK)}</strong>
          </div>
          <div className="pl-phone-kpi pl-phone-kpi--ok">
            <span>Signed alongside</span>
            <strong>{formatNokDecimal(SIGNED_TOTAL_NOK)}</strong>
          </div>
        </div>

        <div className="pl-phone-services">
          {GANGWAY_SERVICES.map((svc) => (
            <div key={svc.id} className="pl-phone-service-row">
              <div className="pl-phone-service-info">
                <strong>{svc.name}</strong>
                <span>{svc.detail}</span>
              </div>
              <span className={`pls-chip pls-chip--${svc.tone} pl-mono`}>
                {formatNokWhole(svc.amountNok)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="pl-sig-card" data-signed="true">
        <span className="pl-sig-label">
          Port agent · H. Lindqvist (Vestkyst Maritime) · Signed kl. 17.24
        </span>
        <svg className="pl-sig-svg" viewBox="0 0 260 32" aria-hidden="true">
          <path
            d="M12,24 C24,6 34,26 48,18 C58,12 68,24 82,16 C96,8 108,22 128,15 C144,10 162,20 184,14"
            fill="none"
            stroke="var(--landing-brand-raised)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <button
        type="button"
        className="pl-sig-card"
        data-signed={masterSigned ? 'true' : undefined}
        aria-pressed={masterSigned}
        onClick={() => {
          setMasterSigned((prev) => !prev)
          setSynced(false)
        }}
      >
        <span className="pl-sig-label">
          Master · Capt. E. Solberg (MS Aster Brisa) ·{' '}
          {masterSigned ? 'Signed kl. 17.30' : 'Tap to sign alongside'}
        </span>
        {masterSigned ? (
          <svg className="pl-sig-svg" viewBox="0 0 260 32" aria-hidden="true">
            <path
              d="M14,22 C28,10 42,26 58,14 C72,6 84,25 104,17 C124,10 144,24 166,12 C180,6 196,19 216,15"
              fill="none"
              stroke="var(--ds-success)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <p>Tap here to add the master signature before locking the call.</p>
        )}
      </button>

      <button
        type="button"
        className="pl-phone-cta"
        disabled={!masterSigned}
        onClick={() => setSynced(true)}
      >
        {synced ? (
          <>
            <Check size={16} aria-hidden="true" />
            Draft FDA synced · {formatNokDecimal(SIGNED_TOTAL_NOK)}
          </>
        ) : masterSigned ? (
          'Lock departure report & feed draft FDA'
        ) : (
          'Awaiting master signature'
        )}
      </button>
    </div>
  )
}
