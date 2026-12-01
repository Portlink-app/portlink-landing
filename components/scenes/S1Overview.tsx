'use client'

/**
 * S1: overview / widget board. Matches portlink-platform's WidgetBoard
 * (src/modules/dashboard/widget-dashboard.tsx, widgets/registry.ts): role-aware
 * operational widgets that users drag-reorder and add from the widget catalogue.
 *
 * Wide: active widget board with one tile picked up in layout edit mode beside
 * the real Add widget catalogue. Narrow: single-column reorder view for phones.
 */

import { AppFrame, Caps, Narrow, Num, Pill, Wide } from './ui'

type Widget = { title: string; value: string; note: string; span: number }

const widgets: Widget[] = [
  { title: 'Arrivals, next 72 h',      value: '6',     note: '4 ready · 2 need action', span: 2 },
  { title: 'Your tasks today',         value: '9',     note: '3 due today',             span: 1 },
  { title: 'PDAs by status',           value: '4',     note: '2 awaiting approval',     span: 1 },
  { title: 'Arrival readiness',        value: '84 %',  note: 'across next 7 days',      span: 1 },
  { title: 'The fleet, next 14 days',  value: '5',     note: 'vessels scheduled',       span: 1 },
]

const catalog = [
  'Certificates',
  'The season ahead',
  'Where PDA money goes',
  'Departure reports to sign',
  'Your next move',
]

function Tile({ w, picked = false }: { w: Widget; picked?: boolean }) {
  return (
    <div
      style={{
        gridColumn: `span ${w.span}`,
        background: picked ? 'var(--ds-primary-faint)' : 'var(--ds-surface-2)',
        border: picked ? '1px solid var(--ds-primary)' : '1px solid var(--ds-border-1)',
        borderRadius: 'var(--ds-radius-md)',
        padding: '12px 14px',
        transform: picked ? 'translateY(-2px)' : 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <Caps>{w.title}</Caps>
        <span aria-hidden="true" style={{ color: picked ? 'var(--ds-primary)' : 'var(--ds-text-3)', fontSize: 13, letterSpacing: '0.12em', lineHeight: 1 }}>
          ⠿
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 22, fontWeight: 700, color: 'var(--ds-text-1)', letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>{w.value}</span>
        <span style={{ fontSize: 13, color: 'var(--ds-text-2)' }}>{w.note}</span>
      </div>
    </div>
  )
}

export default function S1Overview() {
  return (
    <>
      <Wide>
        <AppFrame
          title="Overview · widget board"
          meta={
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Pill tone="primary">Editing layout</Pill>
              <Caps>Drag to reorder</Caps>
            </span>
          }
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 240px', gap: 14, alignItems: 'start' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              {widgets.map((w, i) => (
                <Tile key={w.title} w={w} picked={i === 2} />
              ))}
              <div
                style={{
                  gridColumn: 'span 1',
                  border: '1px dashed var(--ds-border-2)',
                  borderRadius: 'var(--ds-radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 76,
                  color: 'var(--ds-text-2)',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                Drop here
              </div>
            </div>

            <div style={{ border: '1px solid var(--ds-border-1)', background: 'var(--ds-surface-2)', borderRadius: 'var(--ds-radius-md)', overflow: 'hidden' }}>
              <div style={{ padding: '9px 12px', borderBottom: '1px solid var(--ds-border-1)', background: 'var(--ds-surface-2)' }}>
                <Caps>Add widget</Caps>
              </div>
              <div style={{ padding: '4px 12px 8px' }}>
                {catalog.map((item, i) => (
                  <div
                    key={item}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      padding: '9px 0',
                      borderTop: i === 0 ? 'none' : '1px solid var(--ds-border-1)',
                      fontSize: 13,
                      color: 'var(--ds-text-1)',
                    }}
                  >
                    <span>{item}</span>
                    <span aria-hidden="true" style={{ color: 'var(--ds-primary)', fontSize: 15, fontWeight: 600, lineHeight: 1 }}>+</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </AppFrame>
      </Wide>

      <Narrow>
        <AppFrame title="Overview · widget board" meta={<Caps>Editing</Caps>} padded={false}>
          <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {widgets.slice(0, 4).map((w, i) => (
              <div
                key={w.title}
                style={{
                  background: i === 2 ? 'var(--ds-primary-faint)' : 'var(--ds-surface-2)',
                  border: i === 2 ? '1px solid var(--ds-primary)' : '1px solid var(--ds-border-1)',
                  borderRadius: 'var(--ds-radius-md)',
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <span style={{ minWidth: 0 }}>
                  <Caps>{w.title}</Caps>
                  <span style={{ display: 'flex', alignItems: 'baseline', gap: 7, marginTop: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--ds-text-1)', fontVariantNumeric: 'tabular-nums' }}>{w.value}</span>
                    <span style={{ fontSize: 13, color: 'var(--ds-text-2)' }}>{w.note}</span>
                  </span>
                </span>
                <span aria-hidden="true" style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center', color: i === 2 ? 'var(--ds-primary)' : 'var(--ds-text-3)', flexShrink: 0 }}>
                  <span style={{ fontSize: 13, lineHeight: 1 }}>▲</span>
                  <span style={{ fontSize: 13, lineHeight: 1 }}>▼</span>
                </span>
              </div>
            ))}

            <div
              style={{
                border: '1px dashed var(--ds-border-2)',
                borderRadius: 'var(--ds-radius-md)',
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                color: 'var(--ds-text-1)',
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              Add widget
              <Num style={{ color: 'var(--ds-text-2)' }}>5 available</Num>
            </div>
          </div>
        </AppFrame>
      </Narrow>
    </>
  )
}
