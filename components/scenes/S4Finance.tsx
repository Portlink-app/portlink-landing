'use client'

/**
 * S4: finance / PDA to FDA reconciliation. Matches portlink-platform's finance
 * flow (src/modules/finance/components/finance-view.tsx, fda-drivers.tsx,
 * departure-report.helpers.ts): PDA estimate -> dual-signed departure report ->
 * draft FDA reconciliation with operational drivers beside each variance line.
 *
 * Figures are illustrative and internally consistent: line items sum to totals.
 */

import { AppFrame, Caps, Narrow, Num, Pill, Wide } from './ui'

type Line = { item: string; driver?: string; pda: number; fda: number }

const lines: Line[] = [
  { item: 'Port dues',       pda: 186400, fda: 186400 },
  { item: 'Pilotage',        driver: 'Night sailing window (+1,5 h)', pda: 64200, fda: 68950 },
  { item: 'Mooring',         pda: 28500,  fda: 28500 },
  { item: 'Waste reception', driver: 'Actual offload +1,4 m³ on departure report', pda: 12900, fda: 14190 },
  { item: 'Agency fee',      pda: 21000,  fda: 21000 },
]

const pdaTotal = lines.reduce((s, l) => s + l.pda, 0)
const fdaTotal = lines.reduce((s, l) => s + l.fda, 0)
const delta = fdaTotal - pdaTotal
const pct = ((delta / pdaTotal) * 100).toFixed(1).replace('.', ',')

/** Norwegian number form: non-breaking thousands separator, so a sum never wraps mid-number. */
const kr = (n: number) => `${n.toLocaleString('nb-NO')}\u00A0kr`
const signed = (n: number) => (n === 0 ? '0\u00A0kr' : `${n > 0 ? '+' : '-'}${kr(Math.abs(n))}`)

function LifecycleStrip() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
      <Pill tone="neutral">1. PDA approved</Pill>
      <span aria-hidden="true" style={{ color: 'var(--ds-text-3)', fontSize: 13 }}>·</span>
      <Pill tone="success">2. Departure report dual-signed</Pill>
      <span aria-hidden="true" style={{ color: 'var(--ds-text-3)', fontSize: 13 }}>·</span>
      <Pill tone="primary">3. Draft FDA reconciliation</Pill>
    </div>
  )
}

function TotalBar() {
  return (
    <div style={{ marginTop: 14, padding: '12px 14px', background: 'var(--ds-surface-2)', borderRadius: 'var(--ds-radius-md)', border: '1px solid var(--ds-border-1)' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
        <Caps>Draft FDA against PDA estimate</Caps>
        <span style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--ds-text-1)', fontVariantNumeric: 'tabular-nums' }}>{kr(fdaTotal)}</span>
          <Pill tone="warning">+{pct} %</Pill>
        </span>
      </div>
      <div style={{ marginTop: 10, height: 6, borderRadius: 'var(--ds-radius-pill)', background: 'var(--ds-border-1)', overflow: 'hidden', display: 'flex' }}>
        <span style={{ width: `${(pdaTotal / fdaTotal) * 100}%`, background: 'var(--demo-brand)' }} />
        <span style={{ flex: 1, background: 'var(--ds-warning)' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginTop: 7 }}>
        <Num style={{ fontSize: 13, color: 'var(--ds-text-2)' }}>PDA estimate {kr(pdaTotal)}</Num>
        <Num style={{ fontSize: 13, color: 'var(--ds-text-2)' }}>Variance +{kr(delta)} (2 drivers)</Num>
      </div>
    </div>
  )
}

export default function S4Finance() {
  return (
    <>
      <Wide>
        <AppFrame title="Nordvik Aurora · Oslo · 19.09" meta={<Caps>PDA to FDA</Caps>}>
          <LifecycleStrip />
          <div style={{ border: '1px solid var(--ds-border-1)', background: 'var(--ds-surface-2)', borderRadius: 'var(--ds-radius-md)', overflow: 'hidden' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr 1fr 1fr', padding: '9px 14px', background: 'var(--ds-surface-2)', borderBottom: '1px solid var(--ds-border-1)' }}>
              <Caps>Cost line &amp; driver</Caps>
              <Caps style={{ textAlign: 'right' }}>Estimate (PDA)</Caps>
              <Caps style={{ textAlign: 'right' }}>Draft final (FDA)</Caps>
              <Caps style={{ textAlign: 'right' }}>Variance</Caps>
            </div>
            {lines.map((l, i) => {
              const d = l.fda - l.pda
              return (
                <div
                  key={l.item}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1.8fr 1fr 1fr 1fr',
                    alignItems: 'center',
                    padding: '10px 14px',
                    borderBottom: i === lines.length - 1 ? 'none' : '1px solid var(--ds-border-1)',
                    background: d > 0 ? 'var(--ds-surface-1)' : 'transparent',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13, color: 'var(--ds-text-1)', fontWeight: 600 }}>{l.item}</div>
                    {l.driver ? <div style={{ fontSize: 12, color: 'var(--ds-text-2)', marginTop: 2 }}>{l.driver}</div> : null}
                  </div>
                  <Num style={{ textAlign: 'right', color: 'var(--ds-text-2)' }}>{kr(l.pda)}</Num>
                  <Num style={{ textAlign: 'right', fontWeight: 600 }}>{kr(l.fda)}</Num>
                  <Num style={{ textAlign: 'right', color: d > 0 ? 'color-mix(in srgb, var(--ds-warning) 30%, var(--ds-text-1))' : 'var(--ds-text-2)', fontWeight: d > 0 ? 700 : 400 }}>
                    {signed(d)}
                  </Num>
                </div>
              )
            })}
          </div>
          <TotalBar />
        </AppFrame>
      </Wide>

      <Narrow>
        <AppFrame title="Nordvik Aurora · Oslo" meta={<Caps>PDA to FDA</Caps>}>
          <LifecycleStrip />
          <TotalBar />
          <div style={{ marginTop: 14 }}>
            {lines.map((l, i) => {
              const d = l.fda - l.pda
              return (
                <div
                  key={l.item}
                  style={{
                    padding: '11px 0',
                    borderTop: i === 0 ? 'none' : '1px solid var(--ds-border-1)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ds-text-1)' }}>{l.item}</span>
                    <Num style={{ fontSize: 13, fontWeight: 600 }}>{kr(l.fda)}</Num>
                  </div>
                  {l.driver ? <div style={{ fontSize: 12, color: 'var(--ds-text-2)', marginTop: 3 }}>{l.driver}</div> : null}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
                    <Num style={{ fontSize: 13, color: 'var(--ds-text-2)' }}>PDA {kr(l.pda)}</Num>
                    {d !== 0 && (
                      <Num style={{ fontSize: 13, color: 'color-mix(in srgb, var(--ds-warning) 30%, var(--ds-text-1))', fontWeight: 700 }}>{signed(d)}</Num>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </AppFrame>
      </Narrow>
    </>
  )
}
