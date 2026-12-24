'use client'

/**
 * Wheelhouse departure example (visual contract 3.6, "Automation").
 * Deterministic and illustrative: it shows how tasks linked to a departure line up when the
 * departure moves. Starboard's accepted copy boundary requires the "Illustrative workflow" label.
 */
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import VisitorName from '@/components/brand/VisitorName'

const DEPARTURE = Date.UTC(2026, 5, 9) // 09.06.2026
const DAY = 86_400_000
const ILLUSTRATIVE_FALLBACK = 'Illustrative workflow'

const TASKS = [
  { id: 't1', titleKey: 'whTask1', ownerKey: 'whOwnerOps', offset: -2 },
  { id: 't2', titleKey: 'whTask2', ownerKey: 'whOwnerBookings', offset: -1 },
  { id: 't3', titleKey: 'whTask3', ownerKey: 'whOwnerGuideLead', offset: 0 },
  { id: 't4', titleKey: 'whTask4', ownerKey: 'whOwnerFinance', offset: 7 },
] as const

const SHIFTS = [
  { days: 0, labelKey: 'whPlannedDate' },
  { days: 1, labelKey: 'whOneDayLater' },
  { days: 2, labelKey: 'whTwoDaysLater' },
] as const

function date(ms: number): string {
  const d = new Date(ms)
  return `${String(d.getUTCDate()).padStart(2, '0')}.${String(d.getUTCMonth() + 1).padStart(2, '0')}.${d.getUTCFullYear()}`
}
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10)

export function WheelhouseAutomationSample() {
  const tDemos = useTranslations('demos')
  const tCommon = useTranslations('common')
  const [shift, setShift] = useState(0)
  const departure = DEPARTURE + shift * DAY

  return (
    <div className="wh-sample" data-ui data-testid="wheelhouse-departure-example" data-brand-scope="">
      <div className="wh-controls">
        <span className="wh-label">{tCommon('illustrativeWorkflow') || ILLUSTRATIVE_FALLBACK}</span>
        <p>{tDemos('whDepartureLabel')}</p>
        {/* A8: the visitor's name, as on every other product; the sample operator until one is set. */}
        <p className="wh-departure">
          <VisitorName fallback="Vestkyst Maritime Agency" />: RIB safari,{' '}
          <time dateTime={iso(departure)}>{date(departure)}</time>
        </p>
        <div className="wh-buttons" role="group" aria-label={tDemos('whMoveDepartureAria')}>
          {SHIFTS.map((option) => (
            <button
              key={option.days}
              type="button"
              aria-pressed={shift === option.days}
              onClick={() => setShift(option.days)}
            >
              {tDemos(option.labelKey)}
            </button>
          ))}
        </div>
        <p aria-live="polite">
          {shift === 0
            ? tDemos('whOnPlannedDate')
            : tDemos('whMovedDays', { days: shift })}
        </p>
      </div>
      <ul className="wh-tasks" aria-label={tDemos('whTasksAria')}>
        {TASKS.map((task) => {
          const due = departure + task.offset * DAY
          return (
            <li key={task.id} data-moved={shift !== 0}>
              <strong>{tDemos(task.titleKey)}</strong>
              <time dateTime={iso(due)}>{date(due)}</time>
              <span>{tDemos(task.ownerKey)}</span>
              <span>
                {task.offset === 0
                  ? tDemos('whDepartureDay')
                  : task.offset < 0
                    ? tDemos('whDaysBefore', { days: -task.offset })
                    : tDemos('whDaysAfter', { days: task.offset })}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
