'use client'

/**
 * S5: Wheelhouse work management. Matches portlink-platform's Wheelhouse
 * (src/modules/wheelhouse/components/wheelhouse-tabs.tsx, card-actions.ts):
 * real views (Board, Pipeline, Calendar, Timeline, Table, To-do) and cards
 * linked directly to operational records (Call, Voyage, Vessel, Deal, Contact).
 *
 * Strictly honours docs/UNIFIED-LANDING-TRUTH.md: no Gantt spans claimed on
 * Timeline and no departure-moved automation or external imports implied.
 */

import { AppFrame, Caps, Dot, Narrow, Num, Wide, type Tone } from './ui'

type Task = { title: string; record: string; due: string; tone: Tone }

const board: { column: string; tone: Tone; tasks: Task[] }[] = [
  {
    column: 'To do',
    tone: 'neutral',
    tasks: [
      { title: 'Confirm berth window, Bergen', record: 'Call · Bergen',            due: 'Today kl. 16.00', tone: 'warning' },
      { title: 'Send shore programme brief',   record: 'Voyage · Norwegian Fjords', due: 'Tomorrow',    tone: 'neutral' },
    ],
  },
  {
    column: 'In progress',
    tone: 'primary',
    tasks: [
      { title: 'Review draft FDA variance',    record: 'Call · Oslo',              due: 'Today kl. 12.00', tone: 'warning' },
      { title: 'Check vessel P&I renewal',     record: 'Vessel · Nordvik Aurora',  due: '22.09',       tone: 'neutral' },
    ],
  },
  {
    column: 'Done',
    tone: 'success',
    tasks: [
      { title: 'Appoint agent, Ålesund',       record: 'Call · Ålesund',           due: '17.09',       tone: 'success' },
      { title: 'Confirm pilot boarding time',  record: 'Call · Oslo',              due: '17.09',      tone: 'success' },
    ],
  },
]

const views = ['Board', 'Pipeline', 'Calendar', 'Timeline', 'Table', 'To-do']

const byDay = [
  {
    day: 'Today · 19.09',
    tasks: [
      { title: 'Review draft FDA variance',    record: 'Call · Oslo',              due: 'kl. 12.00', tone: 'warning' as Tone },
      { title: 'Confirm berth window, Bergen', record: 'Call · Bergen',            due: 'kl. 16.00', tone: 'warning' as Tone },
    ],
  },
  {
    day: 'Tomorrow · 20.09',
    tasks: [
      { title: 'Send shore programme brief',   record: 'Voyage · Norwegian Fjords', due: 'kl. 09.00', tone: 'neutral' as Tone },
      { title: 'Check vessel P&I renewal',     record: 'Vessel · Nordvik Aurora',  due: 'kl. 14.30', tone: 'neutral' as Tone },
    ],
  },
]

function TaskCard({ t }: { t: Task }) {
  return (
    <div
      style={{
        background: 'var(--ds-surface-2)',
        border: '1px solid var(--ds-border-1)',
        borderRadius: 'var(--ds-radius-md)',
        padding: '10px 12px',
      }}
    >
      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ds-text-1)', lineHeight: 1.35, display: 'block' }}>
        {t.title}
      </span>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12, fontWeight: 600, padding: '2px 7px', borderRadius: 'var(--ds-radius-sm)', background: 'var(--ds-surface-1)', border: '1px solid var(--ds-border-1)', color: 'var(--ds-text-2)' }}>
          {t.record}
        </span>
        <Num style={{ fontSize: 12, color: t.tone === 'warning' ? 'color-mix(in srgb, var(--ds-warning) 30%, var(--ds-text-1))' : 'var(--ds-text-2)', fontWeight: t.tone === 'warning' ? 700 : 400 }}>
          {t.due}
        </Num>
      </div>
    </div>
  )
}

function ViewSwitch({ active, compact = false }: { active: string; compact?: boolean }) {
  const shown = compact ? ['Board', 'Calendar', 'Table', 'To-do'] : views
  return (
    <div style={{ display: 'inline-flex', flexWrap: 'wrap', padding: 3, gap: 2, background: 'var(--ds-surface-1)', border: '1px solid var(--ds-border-1)', borderRadius: 'var(--ds-radius-md)' }}>
      {shown.map((v) => (
        <span
          key={v}
          style={{
            fontSize: 12,
            fontWeight: 600,
            padding: '4px 9px',
            borderRadius: 'var(--ds-radius-sm)',
            background: v === active ? 'var(--demo-brand)' : 'transparent',
            color: v === active ? 'var(--demo-on-brand)' : 'var(--ds-text-2)',
          }}
        >
          {v}
        </span>
      ))}
    </div>
  )
}

export default function S5Work() {
  return (
    <>
      <Wide>
        <AppFrame title="Wheelhouse" meta={<ViewSwitch active="Board" />} padded={false}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, padding: 14 }}>
            {board.map((col) => (
              <div key={col.column}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10 }}>
                  <Dot tone={col.tone} size={7} />
                  <Caps>{col.column}</Caps>
                  <Num style={{ fontSize: 13, color: 'var(--ds-text-2)' }}>{col.tasks.length}</Num>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {col.tasks.map((t) => <TaskCard key={t.title} t={t} />)}
                </div>
              </div>
            ))}
          </div>
        </AppFrame>
      </Wide>

      <Narrow>
        <AppFrame title="Wheelhouse" padded={false}>
          <div style={{ padding: '12px 12px 0' }}>
            <ViewSwitch active="To-do" compact />
          </div>
          <div style={{ padding: 12 }}>
            {byDay.map((group, gi) => (
              <div key={group.day} style={{ marginTop: gi === 0 ? 4 : 18 }}>
                <Caps>{group.day}</Caps>
                <div style={{ marginTop: 8 }}>
                  {group.tasks.map((t, i) => (
                    <div
                      key={t.title}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 10,
                        padding: '11px 0',
                        borderTop: i === 0 ? 'none' : '1px solid var(--ds-border-1)',
                      }}
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          width: 16,
                          height: 16,
                          borderRadius: 4,
                          border: '1.5px solid var(--ds-border-2)',
                          flexShrink: 0,
                          marginTop: 2,
                        }}
                      />
                      <span style={{ minWidth: 0, flex: 1 }}>
                        <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ds-text-1)', display: 'block', lineHeight: 1.35 }}>
                          {t.title}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 5, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ds-text-2)' }}>{t.record}</span>
                          <span style={{ color: 'var(--ds-text-3)', fontSize: 12 }}>·</span>
                          <Num style={{ fontSize: 12, color: t.tone === 'warning' ? 'color-mix(in srgb, var(--ds-warning) 30%, var(--ds-text-1))' : 'var(--ds-text-2)', fontWeight: t.tone === 'warning' ? 700 : 400 }}>
                            {t.due}
                          </Num>
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </AppFrame>
      </Narrow>
    </>
  )
}
