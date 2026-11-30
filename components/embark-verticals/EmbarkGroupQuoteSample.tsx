'use client'

import { useMemo, useState } from 'react'
import { Check } from 'lucide-react'
import VisitorName from '@/components/brand/VisitorName'
import { customerBrand } from '@/lib/customer-brand'
import type { VerticalGroupQuoteScenario } from '@/lib/embark-verticals/types'

type QuoteStage = 'inquiry' | 'sent' | 'paid'

const STAGES: readonly { id: QuoteStage; label: string }[] = [
  { id: 'inquiry', label: '1. Group inquiry' },
  { id: 'sent', label: '2. Quote & payment link sent' },
  { id: 'paid', label: '3. Paid & locked on schedule' },
]

export default function EmbarkGroupQuoteSample({ scenario }: { scenario: VerticalGroupQuoteScenario }) {
  const defaultBrand = useMemo(() => customerBrand(scenario.defaultAccentHex), [scenario.defaultAccentHex])
  const [stage, setStage] = useState<QuoteStage>('paid')

  const statusBadge =
    stage === 'inquiry'
      ? { text: 'New Inquiry', cls: 'pp-chip--warn' }
      : stage === 'sent'
        ? { text: 'Quote Sent', cls: 'pp-chip--info' }
        : { text: 'Paid & Locked', cls: 'pp-chip--ok' }

  const nextActionLabel =
    stage === 'inquiry'
      ? 'Send quote & invoice link'
      : stage === 'sent'
        ? 'Mark paid & lock resource'
        : 'Reset example'

  function advanceStage() {
    if (stage === 'inquiry') setStage('sent')
    else if (stage === 'sent') setStage('paid')
    else setStage('inquiry')
  }

  return (
    <div className="pp-bridge-shell" data-testid="embark-group-quote-sample" data-brand-scope="">
      <div className="pp-bridge-controls">
        <span className="pp-control-label">Workflow stage</span>
        <div className="pp-segmented" role="group" aria-label="Group quote workflow stage">
          {STAGES.map((st) => (
            <button
              key={st.id}
              type="button"
              className={`pp-seg-btn ${stage === st.id ? 'is-active' : ''}`}
              aria-pressed={stage === st.id}
              onClick={() => setStage(st.id)}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      <div className="pp-bridge-grid">
        <div
          className="pp-ui-card pp-bridge-card"
          data-ui
          style={{ borderTop: `4px solid var(--visitor-surface, ${defaultBrand.surface})` }}
        >
          <div className="pp-ui-hd">
            <div>
              <div className="pp-ui-meta pp-mono">
                <span>{scenario.channelLabel}</span>
                <span className="pp-sep" aria-hidden="true">·</span>
                <span
                  className="pp-brand-badge"
                  style={{
                    backgroundColor: `var(--visitor-fill, ${defaultBrand.fill})`,
                    color: `var(--visitor-on-fill, ${defaultBrand.onFill})`,
                  }}
                >
                  <VisitorName fallback={scenario.operatorFallback} />
                </span>
              </div>
              <h3 className="pp-ui-title">{scenario.inquiryTitle}</h3>
            </div>
            <span className={`pp-chip ${statusBadge.cls}`}>{statusBadge.text}</span>
          </div>

          <div className="pp-ui-rows">
            <div className="pp-ui-row">
              <div className="pp-ui-row-main">
                <strong className="pp-ui-row-title">{scenario.inquiryClient}</strong>
                <span className="pp-ui-row-sub">{scenario.inquiryMeta}</span>
              </div>
              <span className="pp-mono pp-ui-row-metric">{scenario.guestCount}</span>
            </div>
            <div className="pp-ui-row">
              <div className="pp-ui-row-main">
                <strong className="pp-ui-row-title">{scenario.sessionTitle}</strong>
                <span className="pp-ui-row-sub">
                  {scenario.sessionSlot} · {scenario.resourceName}
                </span>
              </div>
              <span className={`pp-chip ${stage === 'paid' ? 'pp-chip--ok' : 'pp-chip--info'}`}>
                {stage === 'paid' ? 'Resource Locked' : stage === 'sent' ? 'Soft Hold' : 'Open Slot'}
              </span>
            </div>
            <div className="pp-ui-row">
              <div className="pp-ui-row-main">
                <strong className="pp-ui-row-title">Quote total ({scenario.subtotal} subtotal)</strong>
                <span className="pp-ui-row-sub">{scenario.vatNote}</span>
              </div>
              <span className="pp-mono pp-ui-row-metric">{scenario.totalAmount}</span>
            </div>
          </div>

          <div className="pp-ui-footer-bar">
            <span className="pp-ui-footer-note">
              {stage === 'paid'
                ? 'Payment settled and departure locked on your calendar, closing overlapping public slots.'
                : stage === 'sent'
                  ? 'Customer can pay by Stripe link, Vipps or corporate invoice directly from the quote once configured for your account.'
                  : 'Incoming private inquiries stay tied to live resource availability instead of email threads.'}
            </span>
            <button type="button" className="pp-action-primary" onClick={advanceStage}>
              {stage === 'paid' ? (
                <>
                  Locked <Check className="pp-inline-icon" size={14} strokeWidth={2.5} aria-hidden="true" /> {nextActionLabel}
                </>
              ) : (
                nextActionLabel
              )}
            </button>
          </div>
        </div>

        <div className="pp-ui-card pp-bridge-card" data-ui>
          <div className="pp-ui-hd">
            <div>
              <span className="pp-ui-meta pp-mono">Always-On Direct Channels</span>
              <h3 className="pp-ui-title">Gift Cards &amp; Local Partners</h3>
            </div>
            <span className="pp-chip pp-chip--ok">Included Online</span>
          </div>

          <div className="pp-ui-rows">
            <div className="pp-ui-row">
              <div className="pp-ui-row-main">
                <strong className="pp-ui-row-title">{scenario.giftCardTitle}</strong>
                <span className="pp-ui-row-sub">{scenario.giftCardMeta}</span>
              </div>
              <span className="pp-mono pp-ui-row-metric">{scenario.giftCardValue}</span>
            </div>
            <div className="pp-ui-row">
              <div className="pp-ui-row-main">
                <strong className="pp-ui-row-title">Hotel &amp; Concierge Referrals</strong>
                <span className="pp-ui-row-sub">{scenario.partnerPortalNote}</span>
              </div>
              <span className="pp-chip pp-chip--info">Live Capacity</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
