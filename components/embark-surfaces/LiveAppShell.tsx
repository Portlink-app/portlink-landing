'use client'

import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import {
  CalendarCheck,
  ChartColumnIncreasing,
  Compass,
  Contact,
  Gauge,
  Globe,
  LayoutGrid,
  ListChecks,
  Mailbox,
  Play,
  Receipt,
  SquareKanban,
  Users,
} from 'lucide-react'
import ProductMark from '@/components/brand/ProductMark'
import VisitorName from '@/components/brand/VisitorName'
import './embark-surfaces.css'

export type EmbarkNavKey =
  | 'overview'
  | 'inbox'
  | 'cards'
  | 'departures'
  | 'crew'
  | 'boards'
  | 'tours'
  | 'channels'
  | 'bookings'
  | 'customers'
  | 'invoices'
  | 'reports'

export interface ShellTab {
  id: string
  label: string
  count?: number
}

interface NavEntry {
  key: EmbarkNavKey
  label: string
  badge?: number
  Icon: typeof LayoutGrid
}

const TOP_NAV: readonly NavEntry[] = [
  { key: 'overview', label: 'Overview', Icon: LayoutGrid },
  { key: 'inbox', label: 'Inbox', badge: 3, Icon: Mailbox },
  { key: 'cards', label: 'Cards', Icon: ListChecks },
]

const NAV_GROUPS: readonly {
  label: string
  tone: 'operate' | 'sales' | 'finance'
  items: readonly NavEntry[]
}[] = [
  {
    label: 'Operations',
    tone: 'operate',
    items: [
      { key: 'departures', label: 'Departures', Icon: CalendarCheck },
      { key: 'crew', label: 'Crew & Equipment', Icon: Gauge },
      { key: 'boards', label: 'Boards', Icon: SquareKanban },
    ],
  },
  {
    label: 'Sales',
    tone: 'sales',
    items: [
      { key: 'tours', label: 'Tours', Icon: Compass },
      { key: 'channels', label: 'Channels', Icon: Globe },
      { key: 'bookings', label: 'Bookings', Icon: Users },
      { key: 'customers', label: 'Customers', Icon: Contact },
    ],
  },
  {
    label: 'Finance',
    tone: 'finance',
    items: [
      { key: 'invoices', label: 'Invoices', Icon: Receipt },
      { key: 'reports', label: 'Reports', Icon: ChartColumnIncreasing },
    ],
  },
]

export default function LiveAppShell({
  activeNav,
  sectionLabel,
  pageTitle,
  tabs,
  activeTab,
  onTabChange,
  headerAction,
  activeRegion,
  compact = false,
  testId,
  children,
}: {
  activeNav: EmbarkNavKey
  sectionLabel: string
  pageTitle: string
  tabs?: readonly ShellTab[]
  activeTab?: string
  onTabChange?: (id: string) => void
  headerAction?: ReactNode
  activeRegion?: 'checkin' | 'fleet' | 'manifest'
  compact?: boolean
  testId?: string
  children: ReactNode
}) {
  // APG tabs: one tab stop, arrows move and select, the panel names its tab.
  const tabsId = useId()
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const hasTabs = Boolean(tabs && tabs.length > 0 && onTabChange)
  const selectedIndex = tabs ? Math.max(0, tabs.findIndex((tab) => tab.id === activeTab)) : 0
  const panelId = `${tabsId}-panel`
  const tabId = (id: string) => `${tabsId}-tab-${id}`

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!tabs || !onTabChange) return
    let next: number
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = tabs.length - 1
    else return
    event.preventDefault()
    onTabChange(tabs[next].id)
    tabRefs.current[next]?.focus()
  }

  return (
    <div
      className="es-shell"
      dir="ltr"
      data-ui=""
      data-theme="light"
      data-compact={compact ? '' : undefined}
      data-active-region={activeRegion}
      data-testid={testId}
    >
      <div className="es-layout">
      <div className="es-sidebar">
        <div className="es-workspace">
          <ProductMark product="embark" ground="navy" size={20} showName={false} />
          <div className="es-workspace-text">
            <span className="es-workspace-name">
              <VisitorName fallback="Fjordland Adventures AS" />
            </span>
            <span className="es-workspace-sub">Bergen · kr</span>
          </div>
        </div>

        <div className="es-nav-groups">
          <ul className="es-nav-list">
            {TOP_NAV.map(({ key, label, badge, Icon }) => (
              <li key={key} className="es-nav-item" data-active={activeNav === key ? 'true' : undefined}>
                <span className="es-nav-item-left">
                  <Icon size={14} aria-hidden="true" />
                  <span>{label}</span>
                </span>
                {badge !== undefined && <span className="es-nav-badge">{badge}</span>}
              </li>
            ))}
          </ul>

          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="es-nav-group">
              <span className="es-nav-group-label">
                <span className={`es-nav-dot es-nav-dot--${group.tone}`} aria-hidden="true" />
                {group.label}
              </span>
              <ul className="es-nav-list">
                {group.items.map(({ key, label, Icon }) => (
                  <li key={key} className="es-nav-item" data-active={activeNav === key ? 'true' : undefined}>
                    <span className="es-nav-item-left">
                      <Icon size={14} aria-hidden="true" />
                      <span>{label}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="es-sidebar-user">
          <span className="es-user-avatar" aria-hidden="true">ML</span>
          <div className="es-user-meta">
            <strong>Marte Lind</strong>
            <span>Operations · Bergen</span>
          </div>
        </div>
      </div>

      <div className="es-main">
        <div className="es-topbar">
          <div className="es-breadcrumb">
            <span className="es-mobile-mark">
              <ProductMark product="embark" size={18} showName={false} />
            </span>
            <span className="es-breadcrumb-company">
              <VisitorName fallback="Fjordland Adventures AS" />
            </span>
            <span className="es-breadcrumb-sep" aria-hidden="true">/</span>
            <span className="es-breadcrumb-section">{sectionLabel}</span>
          </div>

          <div className="es-topbar-right">
            <span className="es-ontour-pill">
              <Play size={11} fill="currentColor" aria-hidden="true" />
              On Tour · kl. 10.00
            </span>
            <span className="es-sample-pill">Sample data</span>
          </div>
        </div>

        <div className="es-body">
          <div className="es-page-header">
            <div className="es-page-header-left">
              <p className="es-page-title">{pageTitle}</p>
              {hasTabs && tabs && (
                <div className="es-tabs" role="tablist" aria-label={pageTitle}>
                  {tabs.map((tab, index) => (
                    <button
                      key={tab.id}
                      ref={(node) => { tabRefs.current[index] = node }}
                      id={tabId(tab.id)}
                      type="button"
                      role="tab"
                      className="es-tab"
                      aria-selected={activeTab === tab.id}
                      aria-controls={panelId}
                      tabIndex={index === selectedIndex ? 0 : -1}
                      onClick={() => onTabChange?.(tab.id)}
                      onKeyDown={(event) => onTabKeyDown(event, index)}
                    >
                      <span>{tab.label}</span>
                      {tab.count !== undefined && <span className="es-tab-count">{tab.count}</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {headerAction}
          </div>

          {hasTabs && tabs ? (
            <div
              role="tabpanel"
              id={panelId}
              aria-labelledby={tabId(tabs[selectedIndex].id)}
              className="es-tabpanel"
            >
              {children}
            </div>
          ) : (
            children
          )}
        </div>
      </div>
      </div>
    </div>
  )
}
