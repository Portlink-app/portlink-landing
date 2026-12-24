'use client'

/**
 * S3: voyage review flow. Matches portlink-platform's VoyageHero StageLine +
 * StageReviewPanel check box (src/lib/review-flow/preset.ts DEFAULT_FLOW_PRESET,
 * src/components/ui/stage-line.tsx, src/modules/voyages/components/stage-review-panel.tsx).
 *
 * Key product facts reflected here:
 * - Only internal workspace roles sign voyage review stages (never an external port agency).
 * - Default preset ("Department chain"): Draft -> MO review -> Shorex review -> Commercial review -> Publish.
 * - No sign-off timestamps or dwell-time column are rendered in the review UI.
 * - Clicking a stage opens its check-gated review drawer: segmented meter, failing/waiting checks
 *   with Fix / Waive / Chase, folded passing checks, and Sign off / Request a change / Block.
 */

import { Check, Clock, X } from 'lucide-react'
import { AppFrame, Caps, Narrow, Num, Pill, Wide } from './ui'

type StageStep = {
  name: string
  owner: string
  initials: string
  state: 'done' | 'current' | 'future'
  you?: boolean
}

const steps: StageStep[] = [
  { name: 'Draft',             owner: 'Itinerary Planner',        initials: 'IP', state: 'done' },
  { name: 'MO review',         owner: 'Marine Operations',        initials: 'MO', state: 'done' },
  { name: 'Shorex review',     owner: 'Shore Excursions Manager', initials: 'SE', state: 'current', you: true },
  { name: 'Commercial review', owner: 'Commercial',               initials: 'CO', state: 'future' },
  { name: 'Publish',           owner: 'Itinerary Planner',        initials: 'IP', state: 'future' },
]

type GateCheck = {
  label: string
  detail: string
  state: 'fail' | 'waiting' | 'pass'
  action?: string
  waivable?: boolean
}

const checks: GateCheck[] = [
  {
    label: 'Tour capacity fits the booked pax',
    detail: '18 pax over capacity · Bergen',
    state: 'fail',
    action: 'Fix',
    waivable: true,
  },
  {
    label: 'Supplier contract, insurance and licence valid for every tour',
    detail: 'Insurance renewal pending · Ålesund',
    state: 'waiting',
    action: 'Chase',
  },
  {
    label: 'Every port day has a confirmed tour (or is intentionally without)',
    detail: '6 of 6 ports confirmed',
    state: 'pass',
  },
  {
    label: 'Tour margin meets the workspace target',
    detail: 'Target met across voyage',
    state: 'pass',
  },
]

const signedCount = steps.filter((s) => s.state === 'done').length
const openChecks = checks.filter((c) => c.state !== 'pass')
const passingCount = checks.filter((c) => c.state === 'pass').length

function avatarColors(state: StageStep['state'], index: number): { bg: string; fg: string } {
  if (state === 'done') return { bg: 'var(--ds-accent-subtle)', fg: 'var(--ds-accent)' }
  const tones = [
    { bg: 'color-mix(in srgb, var(--ds-info) 16%, var(--ds-surface-1))', fg: 'var(--ds-info)' },
    { bg: 'color-mix(in srgb, var(--ds-accent) 16%, var(--ds-surface-1))', fg: 'var(--ds-accent)' },
    { bg: 'color-mix(in srgb, var(--ds-success) 16%, var(--ds-surface-1))', fg: 'var(--ds-success)' },
    { bg: 'var(--ds-surface-3, var(--ds-surface-2))', fg: 'var(--ds-text-2)' },
    { bg: 'var(--ds-surface-3, var(--ds-surface-2))', fg: 'var(--ds-text-2)' },
  ]
  return tones[index % tones.length]
}

function VoyageHead() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <Num style={{ fontWeight: 700, color: 'var(--ds-text-2)' }}>VOY-2026-14</Num>
        <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--ds-text-1)' }}>Norwegian Fjords</span>
        <Pill tone="warning">Shorex review · your turn</Pill>
      </div>
      <Num style={{ color: 'var(--ds-text-2)' }}>6 ports · 19.09 to 24.09.2026</Num>
    </div>
  )
}

function StageLineWide() {
  return (
    <ol
      aria-label={`Review stages, ${signedCount} of ${steps.length} signed`}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))`,
        gap: 10,
        margin: '0 0 16px',
        padding: 0,
        listStyle: 'none',
      }}
    >
      {steps.map((s, i) => {
        const av = avatarColors(s.state, i)
        return (
          <li key={s.name} style={{ minWidth: 0 }}>
            <span
              aria-hidden="true"
              style={{
                display: 'block',
                height: 4,
                borderRadius: 'var(--ds-radius-pill)',
                background:
                  s.state === 'current'
                    ? 'var(--ds-accent)'
                    : s.state === 'done'
                      ? 'var(--ds-accent-subtle)'
                      : 'var(--ds-surface-3, var(--ds-border-1))',
              }}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, minWidth: 0 }}>
              <span
                aria-hidden="true"
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: av.bg,
                  color: av.fg,
                  fontSize: 12,
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {s.state === 'done' ? <Check size={12} strokeWidth={2.5} /> : s.initials}
              </span>
              <span style={{ minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: s.state === 'future' ? 'var(--ds-text-2)' : 'var(--ds-text-1)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {s.name}
                </span>
                <span style={{ fontSize: 12, color: 'var(--ds-text-2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {s.you ? 'You · Shorex' : s.owner}
                </span>
              </span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function CheckBox({ compact = false }: { compact?: boolean }) {
  return (
    <div style={{ border: '1px solid var(--ds-border-1)', background: 'var(--ds-surface-2)', borderRadius: 'var(--ds-radius-md)', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '10px 14px', borderBottom: '1px solid var(--ds-border-1)' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ds-text-1)' }}>Shorex review</div>
          <div style={{ fontSize: 13, color: 'var(--ds-text-2)' }}>You sign this stage · Department chain preset</div>
        </div>
        <Num style={{ fontWeight: 700, color: 'var(--ds-text-1)', flexShrink: 0 }}>{passingCount} / {checks.length}</Num>
      </div>

      {/* Segmented check meter */}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${checks.length}, 1fr)`, gap: 4, padding: '10px 14px 4px' }}>
        {checks.map((c) => (
          <span
            key={c.label}
            style={{
              height: 5,
              borderRadius: 'var(--ds-radius-pill)',
              background:
                c.state === 'pass'
                  ? 'var(--ds-success)'
                  : c.state === 'fail'
                    ? 'var(--ds-danger)'
                    : 'var(--ds-warning)',
            }}
          />
        ))}
      </div>

      {/* Failing and waiting checks */}
      <div style={{ padding: '6px 14px 10px' }}>
        {openChecks.map((c, i) => (
          <div
            key={c.label}
            style={{
              display: 'flex',
              alignItems: compact ? 'flex-start' : 'center',
              justifyContent: 'space-between',
              flexDirection: compact ? 'column' : 'row',
              gap: 10,
              padding: '10px 0',
              borderTop: i === 0 ? 'none' : '1px solid var(--ds-border-1)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, minWidth: 0 }}>
              <span
                aria-hidden="true"
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 'var(--ds-radius-sm)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: 1,
                  background: c.state === 'fail'
                    ? 'color-mix(in srgb, var(--ds-danger) 14%, var(--ds-surface-1))'
                    : 'color-mix(in srgb, var(--ds-warning) 20%, var(--ds-surface-1))',
                  color: c.state === 'fail'
                    ? 'var(--ds-danger)'
                    : 'color-mix(in srgb, var(--ds-warning) 30%, var(--ds-text-1))',
                }}
              >
                {c.state === 'fail' ? <X size={13} strokeWidth={2.5} /> : <Clock size={13} strokeWidth={2.2} />}
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ds-text-1)', lineHeight: 1.35 }}>{c.label}</div>
                <div style={{ fontSize: 13, color: 'var(--ds-text-2)', marginTop: 2 }}>{c.detail}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              <span style={{ fontSize: 13, fontWeight: 600, padding: '4px 10px', borderRadius: 'var(--ds-radius-sm)', border: '1px solid var(--ds-border-1)', background: 'var(--ds-surface-1)', color: 'var(--ds-text-1)' }}>
                {c.action}
              </span>
              {c.waivable ? (
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ds-text-2)' }}>Waive</span>
              ) : null}
            </div>
          </div>
        ))}

        {/* Folded passing checks row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 0 4px', borderTop: '1px solid var(--ds-border-1)' }}>
          <span
            aria-hidden="true"
            style={{
              width: 22,
              height: 22,
              borderRadius: 'var(--ds-radius-sm)',
              background: 'color-mix(in srgb, var(--ds-success) 14%, var(--ds-surface-1))',
              color: 'var(--ds-success)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Check size={13} strokeWidth={2.5} />
          </span>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ds-text-1)' }}>{passingCount} checks passing</span>
        </div>
      </div>

      {/* Review actions footer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', padding: '10px 14px', background: 'var(--ds-surface-1)', borderTop: '1px solid var(--ds-border-1)' }}>
        <span style={{ fontSize: 13, color: 'var(--ds-text-2)' }}>An edit after sign-off reopens it.</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ds-text-2)' }}>Request a change</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ds-text-2)' }}>Block</span>
          <span style={{ fontSize: 13, fontWeight: 600, padding: '5px 12px', borderRadius: 'var(--ds-radius-md)', background: 'var(--ds-surface-3, var(--ds-surface-2))', color: 'var(--ds-text-2)' }}>
            Sign off (2 checks left)
          </span>
        </div>
      </div>
    </div>
  )
}

export default function S3Review() {
  return (
    <>
      <Wide>
        <AppFrame title="Voyage · review flow" meta={<Caps>{signedCount} of {steps.length} signed</Caps>}>
          <VoyageHead />
          <StageLineWide />
          <CheckBox />
        </AppFrame>
      </Wide>

      <Narrow>
        <AppFrame title="Voyage · review flow" meta={<Caps>{signedCount} of {steps.length}</Caps>}>
          <VoyageHead />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8, marginBottom: 14 }}>
            {steps.map((s, i) => {
              const av = avatarColors(s.state, i)
              return (
                <div
                  key={s.name}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 'var(--ds-radius-md)',
                    background: s.state === 'current' ? 'var(--demo-brand-faint)' : 'var(--ds-surface-2)',
                    border: s.state === 'current' ? '1px solid var(--demo-brand)' : '1px solid var(--ds-border-1)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    minWidth: 0,
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      background: av.bg,
                      color: av.fg,
                      fontSize: 12,
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {s.state === 'done' ? <Check size={12} strokeWidth={2.5} /> : s.initials}
                  </span>
                  <span style={{ minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.25, color: s.state === 'future' ? 'var(--ds-text-2)' : 'var(--ds-text-1)' }}>
                      {s.name}
                    </span>
                    <span style={{ fontSize: 12, lineHeight: 1.25, color: 'var(--ds-text-2)' }}>
                      {s.you ? 'You' : s.owner}
                    </span>
                  </span>
                </div>
              )
            })}
          </div>
          <CheckBox compact />
        </AppFrame>
      </Narrow>
    </>
  )
}
