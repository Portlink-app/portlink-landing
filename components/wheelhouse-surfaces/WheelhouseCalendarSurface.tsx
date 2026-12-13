'use client'

import { useState } from 'react'
import PlatformAppShell from '@/components/platform-surfaces/PlatformAppShell'
import {
  WHEELHOUSE_CALENDAR_SEPTEMBER,
  WHEELHOUSE_VIEW_TABS,
} from '@/components/platform-surfaces/platform-data'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

function formatIsoDate(iso: string): string {
  const [y, m, d] = iso.split('-')
  return `${d}.${m}.${y}`
}

export default function WheelhouseCalendarSurface({
  compact = false,
}: {
  compact?: boolean
}) {
  const [selectedIso, setSelectedIso] = useState<string>('2026-09-03')

  const selectedDay =
    WHEELHOUSE_CALENDAR_SEPTEMBER.find((day) => day.iso === selectedIso) ??
    WHEELHOUSE_CALENDAR_SEPTEMBER[3]

  return (
    <PlatformAppShell
      product="wheelhouse"
      activeNav="wheelhouse"
      sectionLabel="Wheelhouse"
      contextLabel="Calendar"
      pageTitle="September 2026"
      pageSubtitle="Board cards plotted by due date across the month"
      statusBadge={<span className="pls-chip pls-chip--info">Today · Thu 03.09</span>}
      compact={compact}
      testId="wheelhouse-calendar-surface"
    >
      <div className="wh-subnav" data-ui="" aria-label="Wheelhouse views">
        {WHEELHOUSE_VIEW_TABS.map((view) => (
          <span
            key={view}
            className="wh-subnav-item"
            data-active={view === 'Calendar' ? 'true' : undefined}
          >
            {view}
          </span>
        ))}
      </div>

      <div className="pl-card" data-ui="">
        <div className="pl-card-head">
          <span className="pl-card-title">September 2026</span>
          <span className="pl-card-meta">Weeks 36 to 38 · Select a date to inspect</span>
        </div>

        <div className="wh-cal-weekdays" aria-hidden="true">
          {WEEKDAYS.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>

        <div className="wh-cal-grid">
          {WHEELHOUSE_CALENDAR_SEPTEMBER.map((cell) => (
            <button
              key={cell.iso}
              type="button"
              className="wh-cal-cell"
              data-outside={cell.outsideMonth ? 'true' : undefined}
              data-today={cell.isToday ? 'true' : undefined}
              data-selected={cell.iso === selectedDay.iso ? 'true' : undefined}
              onClick={() => setSelectedIso(cell.iso)}
            >
              <span className="wh-cal-daynum">{cell.dayNum}</span>
              <span className="sr-only">
                {' '}({formatIsoDate(cell.iso)}, {cell.events.length} scheduled items)
              </span>
              {cell.events.map((ev) => (
                <span key={ev.id} className="wh-cal-event" data-tone={ev.tone}>
                  {ev.title}
                </span>
              ))}
            </button>
          ))}
        </div>

        <div className="pl-row-detail">
          <span>
            <strong>{formatIsoDate(selectedDay.iso)}</strong>:{' '}
            {selectedDay.events.length > 0
              ? selectedDay.events
                  .map((ev) => `${ev.title} (${ev.record})`)
                  .join(' · ')
              : 'No cards due on this date.'}
          </span>
          <span className="pl-mono">
            {selectedDay.events.length} {selectedDay.events.length === 1 ? 'card' : 'cards'}
          </span>
        </div>
      </div>
    </PlatformAppShell>
  )
}
