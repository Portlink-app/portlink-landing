'use client'

/**
 * S2: port calls queue. Matches portlink-platform's CallsListParley and queue helpers
 * (src/modules/port-calls/components/calls-list-parley.tsx, src/lib/port-calls/queue.helpers.ts,
 * src/lib/port-calls/list-metrics.ts): real queue filters (All, Needs agent, Berth pending, Ready),
 * separate Berth status, 5-point Readiness tally, real call Status (In port, Confirmed, Planned),
 * and Agent appointment.
 *
 * Fictional lines, vessels and agencies; public Norwegian ports.
 */

import { AppFrame, Caps, Narrow, Num, Pill, Wide, type Tone } from './ui'
import VisitorName from '@/components/brand/VisitorName'

type Call = {
  vessel: string
  line: string
  port: string
  eta: string
  berth: string
  berthTone: Tone
  readiness: string
  status: 'In port' | 'Confirmed' | 'Planned'
  statusTone: Tone
  agent: string
}

const calls: Call[] = [
  { vessel: 'Nordvik Aurora',  line: 'Nordvik Line',    port: 'Oslo',      eta: '19.09 kl. 08.00', berth: 'Confirmed',     berthTone: 'success', readiness: '5/5', status: 'In port',   statusTone: 'success', agent: 'Havnegata Agency' },
  { vessel: 'Saltvik Serena',  line: 'Saltvik Cruises', port: 'Arendal',   eta: '20.09 kl. 08.00', berth: 'Confirmed',     berthTone: 'success', readiness: '5/5', status: 'Confirmed', statusTone: 'primary', agent: 'Sørlandet Shipping' },
  { vessel: 'Fjordway Maris',  line: 'Fjordway',        port: 'Bergen',    eta: '21.09 kl. 12.00', berth: 'Tentative',     berthTone: 'warning', readiness: '4/5', status: 'Confirmed', statusTone: 'primary', agent: 'Vestkyst Agency' },
  { vessel: 'Nordvik Polaris', line: 'Nordvik Line',    port: 'Ålesund',   eta: '22.09 kl. 07.30', berth: 'Confirmed',     berthTone: 'success', readiness: '4/5', status: 'Confirmed', statusTone: 'primary', agent: 'Nordvest Agency' },
  { vessel: 'Saltvik Polaris',    line: 'Saltvik Cruises', port: 'Trondheim', eta: '23.09 kl. 09.00', berth: 'Requested',     berthTone: 'warning', readiness: '2/5', status: 'Confirmed', statusTone: 'primary', agent: 'Needs agent' },
  { vessel: 'Fjordway Lyra',   line: 'Fjordway',        port: 'Stavanger', eta: '24.09 kl. 06.45', berth: 'Not requested', berthTone: 'neutral', readiness: '1/5', status: 'Planned',   statusTone: 'neutral', agent: 'Rogaland Port Services' },
]

const filters = [
  { label: 'All', count: 6, active: true },
  { label: 'Needs agent', count: 1 },
  { label: 'Berth pending', count: 2 },
  { label: 'Ready', count: 2 },
]

function Filters() {
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {filters.map((f) => (
        <span
          key={f.label}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
            fontWeight: 600,
            padding: '4px 10px',
            borderRadius: 'var(--ds-radius-md)',
            background: f.active ? 'var(--demo-brand)' : 'var(--ds-surface-2)',
            color: f.active ? 'var(--demo-on-brand)' : 'var(--ds-text-2)',
            whiteSpace: 'nowrap',
          }}
        >
          <span>{f.label}</span>
          <span style={{ opacity: f.active ? 0.85 : 0.7, fontVariantNumeric: 'tabular-nums' }}>{f.count}</span>
        </span>
      ))}
    </div>
  )
}

export default function S2Calls() {
  // The visitor's company (Your brand) stands in for the sample's own line, Nordvik Line.
  const lineOf = (c: Call) => (c.line === 'Nordvik Line' ? <VisitorName fallback="Nordvik Line" /> : c.line)
  return (
    <>
      <Wide>
        <AppFrame title="Port calls · Next 14 days" meta={<Caps>6 calls · 3 lines</Caps>} padded={false}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--ds-border-1)' }}>
            <Filters />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 1.65fr 1fr 0.7fr 0.95fr 1.25fr', gap: 8, alignItems: 'center', padding: '10px 16px', borderBottom: '1px solid var(--ds-border-1)', background: 'var(--ds-surface-2)' }}>
            {['Arrives', 'Call', 'Berth', 'Ready', 'Status', 'Agent'].map((h) => (
              <Caps key={h}>{h}</Caps>
            ))}
          </div>

          {calls.map((c, i) => (
            <div
              key={c.vessel}
              style={{
                display: 'grid',
                gridTemplateColumns: '1.15fr 1.65fr 1fr 0.7fr 0.95fr 1.25fr',
                gap: 8,
                alignItems: 'center',
                padding: '11px 16px',
                borderBottom: i === calls.length - 1 ? 'none' : '1px solid var(--ds-border-1)',
                background: i === 0 ? 'var(--demo-brand-faint)' : 'transparent',
              }}
            >
              <Num>{c.eta}</Num>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ds-text-1)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {c.vessel} · {c.port}
                </div>
                <div style={{ fontSize: 13, color: 'var(--ds-text-2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {lineOf(c)}
                </div>
              </div>
              <span><Pill tone={c.berthTone}>{c.berth}</Pill></span>
              <Num style={{ fontWeight: 600, color: c.readiness === '5/5' ? 'var(--ds-success)' : 'var(--ds-text-2)' }}>{c.readiness}</Num>
              <span><Pill tone={c.statusTone}>{c.status}</Pill></span>
              <span style={{ fontSize: 13, color: c.agent === 'Needs agent' ? 'var(--ds-danger)' : 'var(--ds-text-2)', fontWeight: c.agent === 'Needs agent' ? 600 : 400 }}>
                {c.agent}
              </span>
            </div>
          ))}
        </AppFrame>
      </Wide>

      <Narrow>
        <AppFrame title="Port calls · Next 14 days" meta={<Caps>6 calls</Caps>} padded={false}>
          <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--ds-border-1)' }}>
            <Filters />
          </div>

          <div style={{ padding: '4px 12px 12px' }}>
            {calls.map((c, i) => (
              <div
                key={c.vessel}
                style={{
                  borderTop: i === 0 ? 'none' : '1px solid var(--ds-border-1)',
                  padding: '12px 0',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ds-text-1)' }}>{c.vessel}</span>
                  <Pill tone={c.statusTone}>{c.status}</Pill>
                </div>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 13, color: 'var(--ds-text-2)' }}>{c.port}</span>
                  <span style={{ color: 'var(--ds-text-3)', fontSize: 13 }}>·</span>
                  <Num style={{ fontSize: 13 }}>{c.eta}</Num>
                  <span style={{ color: 'var(--ds-text-3)', fontSize: 13 }}>·</span>
                  <Num style={{ fontSize: 13, fontWeight: 600, color: c.readiness === '5/5' ? 'var(--ds-success)' : 'var(--ds-text-2)' }}>
                    Ready {c.readiness}
                  </Num>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                  <Caps style={{ fontSize: 13 }}>{lineOf(c)}</Caps>
                  <span style={{ color: 'var(--ds-text-3)', fontSize: 13 }}>·</span>
                  <span style={{ fontSize: 13, color: 'var(--ds-text-2)' }}>Berth: {c.berth}</span>
                </div>

                <div style={{ marginTop: 4 }}>
                  <span style={{ fontSize: 13, color: c.agent === 'Needs agent' ? 'var(--ds-danger)' : 'var(--ds-text-2)', fontWeight: c.agent === 'Needs agent' ? 600 : 400 }}>
                    {c.agent}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </AppFrame>
      </Narrow>
    </>
  )
}
