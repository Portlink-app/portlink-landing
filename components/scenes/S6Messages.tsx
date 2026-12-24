'use client'

/**
 * S6: per-call messages. Matches portlink-platform's ChatView and CallFacts
 * (src/modules/chat/components/chat-view.tsx, call-facts.tsx, actions.ts):
 * shared counterpart threads alongside live Call facts (Berth, ETA, ETD, Guests),
 * file attachments, and internal workspace-only notes.
 *
 * Wide: call facts + participants on the left, conversation + composer on the right.
 * Narrow: compact call header above the thread so context stays on screen.
 */

import { AppFrame, Caps, Narrow, Num, Pill, Wide } from './ui'
import { useBrand } from '@/components/brand/useBrand'
import VisitorName from '@/components/brand/VisitorName'

/** The visitor's own organisation in the sample thread: their company name from Your brand, or the sample line. */
const useOwnOrg = () => useBrand().brand.companyName || 'Nordvik Line'

type Message = { org: string; who: string; when: string; body: string; attachment?: string; own?: boolean; internal?: boolean }

const threadFor = (OWN_ORG: string): Message[] => [
  {
    org: 'Havnegata Agency',
    who: 'Agent desk',
    when: '18.09 kl. 09.14',
    body: 'Berth 4 is held for kl. 08.00. Pilot boards at the pilot station, kl. 06.40.',
  },
  {
    org: OWN_ORG,
    who: 'Marine Ops',
    when: '18.09 kl. 09.31',
    body: 'Understood. Passenger count is up 140 on the last manifest. Does that change the gangway plan?',
    own: true,
  },
  {
    org: 'Havnegata Agency',
    who: 'Agent desk',
    when: '18.09 kl. 10.02',
    body: 'Second gangway ordered. Updated port call sheet attached.',
    attachment: 'port-call-sheet-oslo-19sep.pdf',
  },
  {
    org: OWN_ORG,
    who: 'Port Ops',
    when: '18.09 kl. 10.11',
    body: 'Internal note: hold final gangway check until revised manifest is signed.',
    own: true,
    internal: true,
  },
]

const facts = [
  ['Berth', 'Pier 4, Oslo'],
  ['ETA / ETD', '19.09 kl. 08.00 to 18.00'],
  ['Guests', '1 240 pax'],
]

const participantsFor = (OWN_ORG: string) => [`${OWN_ORG} · Marine Ops`, 'Havnegata Agency', 'Fjord Excursions AS']

function ContextCard({ compact = false }: { compact?: boolean }) {
  const ownOrg = useOwnOrg()
  return (
    <div
      style={{
        border: '1px solid var(--ds-border-1)',
        borderRadius: 'var(--ds-radius-md)',
        padding: compact ? '10px 12px' : '12px 14px',
        background: 'var(--ds-surface-2)',
      }}
    >
      <Caps>Call facts</Caps>
      <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ds-text-1)', marginTop: 6 }}>Nordvik Aurora</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 4, flexWrap: 'wrap' }}>
        <Num style={{ color: 'var(--ds-text-2)' }}>Oslo · 19.09 kl. 08.00</Num>
        <Pill tone="success">In port</Pill>
      </div>

      {!compact && (
        <>
          <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--ds-border-1)', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {facts.map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 12 }}>
                <span style={{ color: 'var(--ds-text-2)' }}>{k}</span>
                <Num style={{ fontSize: 12, fontWeight: 600 }}>{v}</Num>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--ds-border-1)' }}>
            <Caps>Participants</Caps>
            <div style={{ marginTop: 7, display: 'flex', flexDirection: 'column', gap: 7 }}>
              {participantsFor(ownOrg).map((p) => (
                <span key={p} style={{ fontSize: 13, color: 'var(--ds-text-2)', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span
                    aria-hidden="true"
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: 'var(--demo-brand-faint)',
                      color: 'var(--demo-brand)',
                      fontSize: 12,
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {p.slice(0, 2).toUpperCase()}
                  </span>
                  {p.startsWith(`${ownOrg} · `) ? <span style={{ minWidth: 0 }}><VisitorName fallback="Nordvik Line" /> · Marine Ops</span> : p}
                </span>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function Thread() {
  const ownOrg = useOwnOrg()
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {threadFor(ownOrg).map((m) => (
        <div
          key={m.when}
          style={{
            border: '1px solid var(--ds-border-1)',
            borderLeft: `3px solid ${m.internal ? 'var(--ds-warning)' : m.own ? 'var(--demo-brand)' : 'var(--ds-border-2)'}`,
            borderRadius: 'var(--ds-radius-md)',
            padding: '10px 12px',
            background: m.internal ? 'color-mix(in srgb, var(--ds-warning) 10%, var(--ds-surface-2))' : 'var(--ds-surface-2)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ds-text-1)', display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span>
                {m.own ? <VisitorName fallback="Nordvik Line" /> : m.org}
                <span style={{ fontWeight: 500, color: 'var(--ds-text-2)' }}> · {m.who}</span>
              </span>
              {m.internal ? <Pill tone="warning">Internal only</Pill> : null}
            </span>
            <Num style={{ fontSize: 12, color: 'var(--ds-text-2)' }}>{m.when}</Num>
          </div>
          <p style={{ fontSize: 13, color: 'var(--ds-text-2)', lineHeight: 1.5, margin: '6px 0 0' }}>{m.body}</p>
          {m.attachment && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                marginTop: 8,
                padding: '4px 10px',
                borderRadius: 'var(--ds-radius-sm)',
                border: '1px solid var(--ds-border-1)',
                background: 'var(--ds-surface-1)',
                fontSize: 13,
                color: 'var(--ds-text-1)',
                maxWidth: '100%',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              <span style={{ color: 'var(--demo-brand)', fontWeight: 700 }}>PDF</span>
              {m.attachment}
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

function Composer() {
  return (
    <div
      style={{
        marginTop: 10,
        border: '1px solid var(--ds-border-1)',
        borderRadius: 'var(--ds-radius-md)',
        padding: '8px 12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        background: 'var(--ds-surface-1)',
      }}
    >
      <span style={{ fontSize: 13, color: 'var(--ds-text-2)' }}>Reply on this port call...</span>
      <span
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: 'var(--demo-on-brand)',
          background: 'var(--demo-brand)',
          padding: '5px 12px',
          borderRadius: 'var(--ds-radius-md)',
          flexShrink: 0,
        }}
      >
        Send
      </span>
    </div>
  )
}

export default function S6Messages() {
  return (
    <>
      <Wide>
        <AppFrame title="Port call · messages" meta={<Caps>Shared thread · Files</Caps>}>
          <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 14, alignItems: 'start' }}>
            <ContextCard />
            <div>
              <Thread />
              <Composer />
            </div>
          </div>
        </AppFrame>
      </Wide>

      <Narrow>
        <AppFrame title="Port call · messages" padded={false}>
          <div style={{ padding: 12 }}>
            <ContextCard compact />
            <div style={{ marginTop: 12 }}>
              <Thread />
              <Composer />
            </div>
          </div>
        </AppFrame>
      </Narrow>
    </>
  )
}
