'use client'

/**
 * Wheelhouse departure example (visual contract 3.6, "Automation").
 * Deterministic and illustrative: it shows how tasks linked to a departure line up when the
 * departure moves. Starboard's accepted copy boundary (docs/UNIFIED-LANDING-TRUTH.md) requires
 * the "Illustrative workflow" label beside the controls in every state, and no claim that this
 * is a shipped Platform Wheelhouse automation. Dates are computed in UTC, formatted dd.mm.yyyy.
 */
import { useState } from 'react'
import { useBrand } from '@/components/brand/useBrand'
import { brandScope } from '@/lib/customer-brand'

const DEPARTURE = Date.UTC(2026, 5, 9) // 09.06.2026
const DAY = 86_400_000
const TASKS = [
  { title: 'Confirm boat and skipper', owner: 'Operations', offset: -2 },
  { title: 'Send the guest list to the quay', owner: 'Bookings', offset: -1 },
  { title: 'Brief the guide', owner: 'Guide lead', offset: 0 },
  { title: 'Invoice the cruise DMC', owner: 'Finance', offset: 7 },
] as const
const SHIFTS = [
  { days: 0, label: 'Planned date' },
  { days: 1, label: 'One day later' },
  { days: 2, label: 'Two days later' },
] as const

function date(ms: number): string {
  const d = new Date(ms)
  return `${String(d.getUTCDate()).padStart(2, '0')}.${String(d.getUTCMonth() + 1).padStart(2, '0')}.${d.getUTCFullYear()}`
}
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10)

export function WheelhouseAutomationSample() {
  const [shift, setShift] = useState(0)
  const departure = DEPARTURE + shift * DAY
  const { brand } = useBrand()
  const scope = brandScope(brand.brandColor)

  return (
    <div className="wh-sample" data-ui data-testid="wheelhouse-departure-example" data-brand={scope ? '' : undefined} style={scope as React.CSSProperties | undefined}>
      <div className="wh-controls">
        <span className="wh-label">Illustrative workflow</span>
        <p>Departure</p>
        <p className="wh-departure">{brand.companyName ? `${brand.companyName}: ` : ''}RIB safari, <time dateTime={iso(departure)}>{date(departure)}</time></p>
        <div className="wh-buttons" role="group" aria-label="Move the departure">
          {SHIFTS.map(option => (
            <button key={option.days} type="button" aria-pressed={shift === option.days} onClick={() => setShift(option.days)}>{option.label}</button>
          ))}
        </div>
        <p aria-live="polite">{shift === 0 ? 'Departure on its planned date.' : `Departure moved ${shift} day${shift > 1 ? 's' : ''}. Linked due dates shown against the new date.`}</p>
      </div>
      <ul className="wh-tasks" aria-label="Tasks linked to this departure">
        {TASKS.map(task => {
          const due = departure + task.offset * DAY
          return (
            <li key={task.title} data-moved={shift !== 0}>
              <strong>{task.title}</strong>
              <time dateTime={iso(due)}>{date(due)}</time>
              <span>{task.owner}</span>
              <span>{task.offset === 0 ? 'Departure day' : task.offset < 0 ? `${-task.offset} day${task.offset < -1 ? 's' : ''} before` : `${task.offset} days after`}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
