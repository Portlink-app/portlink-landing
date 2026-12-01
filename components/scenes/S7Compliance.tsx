'use client'

/**
 * S7: compliance / vessel certificates register. Matches portlink-platform's
 * CertificatesView and certificate queries (src/modules/fleet/components/certificates-view.tsx,
 * src/lib/queries/certificates.ts): schema-backed vessel_certificates register with
 * SMC, ISSC, PSSC, MARPOL and flagged P&I rows, sorted soonest-expiry-first, with
 * computed Expired / Expires in Nd (<=30d) / Valid / Replaced states.
 *
 * No fabricated counter-signature workflow or automated renewal filing is shown.
 */

import { AppFrame, Caps, Narrow, Num, Pill, Wide, type Tone } from './ui'

type CertRow = {
  name: string
  vessel: string
  issuer: string
  expires: string
  status: string
  tone: Tone
  isPandI?: boolean
}

const certs: CertRow[] = [
  { name: 'P&I Certificate of Entry',                 vessel: 'Nordvik Aurora',  issuer: 'Gard P&I',     expires: '15 Sep 2026', status: 'Expired 4d ago', tone: 'danger',  isPandI: true },
  { name: 'Safety Management Certificate (SMC)',      vessel: 'Nordvik Aurora',  issuer: 'DNV',          expires: '07 Oct 2026', status: 'Expires in 18d', tone: 'warning' },
  { name: 'International Ship Security Cert (ISSC)',  vessel: 'Nordvik Polaris', issuer: 'DNV',          expires: '14 Mar 2027', status: 'Valid',          tone: 'success' },
  { name: 'Passenger Ship Safety Cert (PSSC)',        vessel: 'Nordvik Aurora',  issuer: 'NMA',          expires: '19 May 2027', status: 'Valid',          tone: 'success' },
  { name: 'IOPP Certificate (MARPOL Annex I)',        vessel: 'Nordvik Aurora',  issuer: 'DNV',          expires: '12 Aug 2026', status: 'Replaced',       tone: 'neutral' },
]

const counts = [
  { label: 'Valid',              value: 2, tone: 'success' as Tone },
  { label: 'Expiring in 30 days', value: 1, tone: 'warning' as Tone },
  { label: 'Expired',            value: 1, tone: 'danger'  as Tone },
]

function Summary({ stacked = false }: { stacked?: boolean }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: stacked ? '1fr' : 'repeat(3, 1fr)',
        gap: stacked ? 8 : 10,
      }}
    >
      {counts.map((c) => (
        <div
          key={c.label}
          style={{
            border: '1px solid var(--ds-border-1)',
            borderRadius: 'var(--ds-radius-md)',
            padding: '10px 12px',
            background: 'var(--ds-surface-2)',
            display: stacked ? 'flex' : 'block',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <Caps>{c.label}</Caps>
          <div style={{ marginTop: stacked ? 0 : 6 }}>
            <Pill tone={c.tone}>{c.value}</Pill>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function S7Compliance() {
  return (
    <>
      <Wide>
        <AppFrame title="Compliance · Vessel certificates" meta={<Caps>Soonest expiry first</Caps>}>
          <Summary />
          <div style={{ marginTop: 14, border: '1px solid var(--ds-border-1)', background: 'var(--ds-surface-2)', borderRadius: 'var(--ds-radius-md)', overflow: 'hidden' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.1fr 0.85fr 0.95fr 1.1fr', gap: 8, padding: '9px 14px', background: 'var(--ds-surface-2)', borderBottom: '1px solid var(--ds-border-1)' }}>
              {['Certificate', 'Vessel', 'Issuer', 'Expires', 'Status'].map((h) => <Caps key={h}>{h}</Caps>)}
            </div>
            {certs.map((c, i) => (
              <div
                key={`${c.name}-${c.expires}`}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1.1fr 0.85fr 0.95fr 1.1fr',
                  gap: 8,
                  alignItems: 'center',
                  padding: '10px 14px',
                  paddingLeft: c.tone === 'danger' || c.tone === 'warning' ? 11 : 14,
                  borderBottom: i === certs.length - 1 ? 'none' : '1px solid var(--ds-border-1)',
                  borderLeft: c.tone === 'danger' ? '3px solid var(--ds-danger)' : c.tone === 'warning' ? '3px solid var(--ds-warning)' : 'none',
                  opacity: c.tone === 'neutral' ? 0.72 : 1,
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ds-text-1)', display: 'inline-flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</span>
                  {c.isPandI ? <Pill tone="info">P&amp;I</Pill> : null}
                </span>
                <span style={{ fontSize: 13, color: 'var(--ds-text-2)' }}>{c.vessel}</span>
                <span style={{ fontSize: 13, color: 'var(--ds-text-2)' }}>{c.issuer}</span>
                <Num style={{ color: 'var(--ds-text-2)' }}>{c.expires}</Num>
                <span><Pill tone={c.tone}>{c.status}</Pill></span>
              </div>
            ))}
          </div>
        </AppFrame>
      </Wide>

      <Narrow>
        <AppFrame title="Compliance · Certificates" meta={<Caps>Soonest first</Caps>}>
          <Summary stacked />
          <div style={{ marginTop: 14 }}>
            {certs.map((c, i) => (
              <div
                key={`${c.name}-${c.expires}`}
                style={{
                  padding: '12px 0',
                  borderTop: i === 0 ? 'none' : '1px solid var(--ds-border-1)',
                  opacity: c.tone === 'neutral' ? 0.72 : 1,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ds-text-1)', lineHeight: 1.35, display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span>{c.name}</span>
                    {c.isPandI ? <Pill tone="info">P&amp;I</Pill> : null}
                  </span>
                  <span style={{ flexShrink: 0 }}><Pill tone={c.tone}>{c.status}</Pill></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 7, marginTop: 5, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 13, color: 'var(--ds-text-2)' }}>{c.vessel}</span>
                  <span style={{ color: 'var(--ds-text-3)', fontSize: 13 }}>·</span>
                  <span style={{ fontSize: 13, color: 'var(--ds-text-2)' }}>{c.issuer}</span>
                  <span style={{ color: 'var(--ds-text-3)', fontSize: 13 }}>·</span>
                  <Num style={{ fontSize: 13, color: c.tone === 'danger' ? 'var(--ds-danger)' : 'var(--ds-text-2)', fontWeight: c.tone === 'danger' ? 600 : 400 }}>
                    {c.expires}
                  </Num>
                </div>
              </div>
            ))}
          </div>
        </AppFrame>
      </Narrow>
    </>
  )
}
