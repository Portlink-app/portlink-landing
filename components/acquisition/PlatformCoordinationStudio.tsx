'use client'

import { useState } from 'react'
import { Check, ClipboardCheck, FileCheck2, Ship } from 'lucide-react'
import VisitorName from '@/components/brand/VisitorName'
import { customerBrand } from '@/lib/customer-brand'
import type { AcquisitionAudience } from '@/lib/acquisition-preferences'
import styles from './ProductJourney.module.css'

const PLATFORM_DEFAULT = customerBrand('#0a2342')

interface ServiceLine {
  id: string
  service: string
  recorded: string
  variance: string
  defaultVerified: boolean
}

const SERVICE_LINES: readonly ServiceLine[] = [
  { id: 'tug', service: 'Harbour towage (2 ASD tugs)', recorded: 'Base window · 0 min overtime', variance: '-11 130,00 kr vs PDA', defaultVerified: false },
  { id: 'water', service: 'Fresh water bunkering', recorded: '180,0 t · Quay hydrant #3', variance: 'Matches PDA', defaultVerified: true },
  { id: 'waste', service: 'MARPOL waste & sludge offload', recorded: '6,0 m3 segregated', variance: 'Matches PDA', defaultVerified: true },
]

interface QuoteCheck {
  id: string
  item: string
  detail: string
  defaultReady: boolean
}

const QUOTE_CHECKS: readonly QuoteCheck[] = [
  { id: 'coach', item: 'Coach staging on Skolten Quay', detail: 'Zone B clearance confirmed for kl. 09.15', defaultReady: true },
  { id: 'operator', item: 'Embark operator seat allocation', detail: '12 coastal kayaking seats held pending confirmation', defaultReady: false },
  { id: 'guide', item: 'Licensed DE / EN excursion guide', detail: 'Assigned for 12 guests from MS Aster Brisa', defaultReady: true },
]

export default function PlatformCoordinationStudio({
  audience,
  onInteract,
}: {
  audience: AcquisitionAudience
  onInteract?: () => void
}) {
  const [verifiedLines, setVerifiedLines] = useState<Record<string, boolean>>({
    tug: false,
    water: true,
    waste: true,
  })
  const [agentSigned, setAgentSigned] = useState(true)
  const [masterSigned, setMasterSigned] = useState(false)
  const [quoteReady, setQuoteReady] = useState<Record<string, boolean>>({
    coach: true,
    operator: false,
    guide: true,
  })

  if (audience === 'tour') {
    const readyCount = Object.values(quoteReady).filter(Boolean).length
    return (
      <div
        className={styles.dispatchCard}
        data-testid="platform-coordination-studio"
        style={{ borderTop: `4px solid var(--visitor-surface, ${PLATFORM_DEFAULT.surface})` }}
      >
        <div className={styles.dispatchCardHead}>
          <div>
            <div className={styles.dispatchMeta}>
              <span className="pp-mono">Bergen · Call BGO-2026-0806</span>
              <span aria-hidden="true">·</span>
              <span
                className={styles.dispatchBrandChip}
                style={{
                  backgroundColor: `var(--visitor-fill, ${PLATFORM_DEFAULT.fill})`,
                  color: `var(--visitor-on-fill, ${PLATFORM_DEFAULT.onFill})`,
                }}
              >
                <VisitorName fallback="Fjordhaven Shorex DMC" />
              </span>
            </div>
            <h4 className={styles.dispatchTitle}>Shore quote intake · Coastal excursion (12 guests)</h4>
          </div>
          <span className={`${styles.statusTag} ${readyCount === QUOTE_CHECKS.length ? styles.statusTagOk : styles.statusTagInfo}`}>
            {readyCount}/{QUOTE_CHECKS.length} checks ready
          </span>
        </div>

        <p className={styles.studioLead}>
          Requests land on the call record as quote intake. Prepare capacity checks here; the cruise line retains confirmation authority.
        </p>

        <div className={styles.manifestRows}>
          {QUOTE_CHECKS.map((check) => {
            const done = Boolean(quoteReady[check.id])
            return (
              <div key={check.id} className={`${styles.manifestRow} ${done ? styles.manifestRowChecked : ''}`}>
                <div className={styles.manifestRowInfo}>
                  <strong>{check.item}</strong>
                  <span>{check.detail}</span>
                </div>
                <button
                  type="button"
                  className={`${styles.checkinBtn} ${done ? styles.checkinBtnDone : ''}`}
                  aria-pressed={done}
                  onClick={() => {
                    setQuoteReady((prev) => ({ ...prev, [check.id]: !prev[check.id] }))
                    onInteract?.()
                  }}
                >
                  {done ? <><Check size={14} strokeWidth={2.5} aria-hidden="true" /> Ready</> : 'Mark ready'}
                </button>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const verifiedCount = Object.values(verifiedLines).filter(Boolean).length
  const bothSigned = agentSigned && masterSigned

  return (
    <div
      className={styles.dispatchCard}
      data-testid="platform-coordination-studio"
      style={{ borderTop: `4px solid var(--visitor-surface, ${PLATFORM_DEFAULT.surface})` }}
    >
      <div className={styles.dispatchCardHead}>
        <div>
          <div className={styles.dispatchMeta}>
            <span className="pp-mono">MS Aster Brisa · Skolten North Berth 3</span>
            <span aria-hidden="true">·</span>
            <span
              className={styles.dispatchBrandChip}
              style={{
                backgroundColor: `var(--visitor-fill, ${PLATFORM_DEFAULT.fill})`,
                color: `var(--visitor-on-fill, ${PLATFORM_DEFAULT.onFill})`,
              }}
            >
              <VisitorName fallback={audience === 'agent' ? 'Vestkyst Maritime Agency' : 'Nordkyst Cruise Line'} />
            </span>
          </div>
          <h4 className={styles.dispatchTitle}>Gangway service record &amp; dual sign-off</h4>
        </div>
        <span className={`${styles.statusTag} ${bothSigned ? styles.statusTagOk : styles.statusTagInfo}`}>
          {bothSigned ? 'Dual signed · Feeds draft FDA' : `${verifiedCount}/${SERVICE_LINES.length} services verified`}
        </span>
      </div>

      <p className={styles.studioLead}>
        Verify recorded quantities alongside before departure. Signing the departure report feeds the draft FDA; final-account approval stays a separate decision.
      </p>

      <div className={styles.manifestRows}>
        {SERVICE_LINES.map((line) => {
          const verified = Boolean(verifiedLines[line.id])
          return (
            <div key={line.id} className={`${styles.manifestRow} ${verified ? styles.manifestRowChecked : ''}`}>
              <div className={styles.manifestRowInfo}>
                <strong>{line.service}</strong>
                <span>{line.recorded}</span>
              </div>
              <span className={`pp-mono ${styles.manifestPax}`}>{line.variance}</span>
              <button
                type="button"
                className={`${styles.checkinBtn} ${verified ? styles.checkinBtnDone : ''}`}
                aria-pressed={verified}
                onClick={() => {
                  setVerifiedLines((prev) => ({ ...prev, [line.id]: !prev[line.id] }))
                  onInteract?.()
                }}
              >
                {verified ? <><Check size={14} strokeWidth={2.5} aria-hidden="true" /> Verified</> : 'Verify quantity'}
              </button>
            </div>
          )
        })}
      </div>

      <div className={styles.signoffBar}>
        <button
          type="button"
          className={`${styles.signoffBtn} ${agentSigned ? styles.signoffBtnActive : ''}`}
          aria-pressed={agentSigned}
          onClick={() => { setAgentSigned((v) => !v); onInteract?.() }}
        >
          <ClipboardCheck size={16} aria-hidden="true" />
          <span>
            <strong>Port Agent</strong>
            <small className="pp-mono">{agentSigned ? 'Signed kl. 17.28' : 'Tap to sign'}</small>
          </span>
        </button>

        <button
          type="button"
          className={`${styles.signoffBtn} ${masterSigned ? styles.signoffBtnActive : ''}`}
          aria-pressed={masterSigned}
          onClick={() => { setMasterSigned((v) => !v); onInteract?.() }}
        >
          <Ship size={16} aria-hidden="true" />
          <span>
            <strong>Ship Master</strong>
            <small className="pp-mono">{masterSigned ? 'Signed kl. 17.31' : 'Tap to sign on board'}</small>
          </span>
        </button>

        <div className={styles.signoffSummary}>
          <FileCheck2 size={16} aria-hidden="true" />
          <span>{bothSigned ? 'Draft FDA updated with -11 130,00 kr credit.' : 'Waiting for both signatures.'}</span>
        </div>
      </div>
    </div>
  )
}
