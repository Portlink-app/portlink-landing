'use client'

import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import {
  Anchor,
  Compass,
  FileCheck2,
  FileSpreadsheet,
  Inbox,
  LayoutDashboard,
  ListChecks,
  Receipt,
  Send,
  Ship,
  SquareKanban,
  Users,
  Waypoints,
} from 'lucide-react'
import PortlinkWordmark from '@/components/brand/PortlinkWordmark'
import ProductMark from '@/components/brand/ProductMark'
import VisitorName from '@/components/brand/VisitorName'
import './platform-surfaces.css'

export type PlatformNavKey =
  | 'dashboard'
  | 'inbox'
  | 'deployment'
  | 'voyages'
  | 'shorex'
  | 'fleet'
  | 'calls'
  | 'requests'
  | 'agents'
  | 'releases'
  | 'pdas'
  | 'fda'
  | 'wheelhouse'
  | 'tasks'

export interface PlatformShellTab {
  id: string
  label: string
  count?: number | string
}

interface NavEntry {
  key: PlatformNavKey
  label: string
  badge?: number
  Icon: typeof LayoutDashboard
}

const TOP_NAV: readonly NavEntry[] = [
  { key: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { key: 'inbox', label: 'Inbox', badge: 4, Icon: Inbox },
]

const NAV_GROUPS: readonly {
  label: string
  tone: 'plan' | 'operate' | 'finance' | 'productivity'
  items: readonly NavEntry[]
}[] = [
  {
    label: 'Plan',
    tone: 'plan',
    items: [
      { key: 'deployment', label: 'Deployment', badge: 42, Icon: FileSpreadsheet },
      { key: 'voyages', label: 'Voyages', badge: 7, Icon: Waypoints },
      { key: 'shorex', label: 'Shorex', badge: 28, Icon: Compass },
      { key: 'fleet', label: 'Fleet & ports', badge: 3, Icon: Ship },
    ],
  },
  {
    label: 'Operate',
    tone: 'operate',
    items: [
      { key: 'calls', label: 'Port calls', badge: 14, Icon: Anchor },
      { key: 'requests', label: 'Sent requests', badge: 5, Icon: Send },
      { key: 'agents', label: 'Agents & DMCs', badge: 8, Icon: Users },
      { key: 'releases', label: 'Releases & permits', badge: 2, Icon: FileCheck2 },
    ],
  },
  {
    label: 'Finance',
    tone: 'finance',
    items: [
      { key: 'pdas', label: 'PDAs & tariffs', badge: 4, Icon: Receipt },
      { key: 'fda', label: 'FDA settlement', badge: 1, Icon: FileSpreadsheet },
    ],
  },
  {
    label: 'Productivity',
    tone: 'productivity',
    items: [
      { key: 'wheelhouse', label: 'Wheelhouse', Icon: SquareKanban },
      { key: 'tasks', label: 'Tasks', badge: 5, Icon: ListChecks },
    ],
  },
]

export default function PlatformAppShell({
  product = 'platform',
  activeNav,
  sectionLabel,
  contextLabel,
  pageTitle,
  pageSubtitle,
  statusBadge,
  tabs,
  activeTab,
  onTabChange,
  topbarRight,
  headerAction,
  activeRegion,
  compact = false,
  testId,
  children,
}: {
  product?: 'platform' | 'wheelhouse'
  activeNav: PlatformNavKey
  sectionLabel: string
  contextLabel?: string
  pageTitle: string
  pageSubtitle?: ReactNode
  statusBadge?: ReactNode
  tabs?: readonly PlatformShellTab[]
  activeTab?: string
  onTabChange?: (id: string) => void
  topbarRight?: ReactNode
  headerAction?: ReactNode
  activeRegion?: string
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
      className="pl-shell"
      dir="ltr"
      data-theme={product === 'wheelhouse' ? 'dark' : 'light'}
      data-compact={compact ? '' : undefined}
      data-active-region={activeRegion}
      data-testid={testId}
    >
      <div className="pl-layout">
        <div className="pl-sidebar" data-ui="">
          <div className="pl-sidebar-brand">
            <PortlinkWordmark height={18} ground="navy" className="pl-wordmark" />
            <span className="pl-workspace-name">
              <VisitorName fallback="Nordkyst Cruise Line" />
            </span>
          </div>

          <div className="pl-nav-groups">
            <ul className="pl-nav-list">
              {TOP_NAV.map(({ key, label, badge, Icon }) => (
                <li key={key} className="pl-nav-item" data-active={activeNav === key ? 'true' : undefined}>
                  <span className="pl-nav-item-left">
                    <Icon size={14} aria-hidden="true" />
                    <span>{label}</span>
                  </span>
                  {badge !== undefined && <span className="pl-nav-badge">{badge}</span>}
                </li>
              ))}
            </ul>

            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="pl-nav-group">
                <span className="pl-nav-group-label">
                  <span className={`pl-nav-dot pl-nav-dot--${group.tone}`} aria-hidden="true" />
                  {group.label}
                </span>
                <ul className="pl-nav-list">
                  {group.items.map(({ key, label, badge, Icon }) => (
                    <li key={key} className="pl-nav-item" data-active={activeNav === key ? 'true' : undefined}>
                      <span className="pl-nav-item-left">
                        <Icon size={14} aria-hidden="true" />
                        <span>{label}</span>
                      </span>
                      {badge !== undefined && <span className="pl-nav-badge">{badge}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="pl-sidebar-user">
            <span className="pl-user-avatar" aria-hidden="true">HL</span>
            <div className="pl-user-meta">
              <strong>Henrik Lind</strong>
              <span>Fleet Operations · live</span>
            </div>
          </div>
        </div>

        <div className="pl-main">
          <div className="pl-topbar" data-ui="">
            <div className="pls-breadcrumb">
              <span className="pl-mobile-mark">
                <ProductMark product={product} ground={product === 'wheelhouse' ? 'navy' : 'light'} size={18} showName={false} />
              </span>
              <span className="pls-breadcrumb-company">
                <VisitorName fallback="Nordkyst Cruise Line" />
              </span>
              <span className="pls-breadcrumb-sep" aria-hidden="true">/</span>
              <span className="pls-breadcrumb-section">{sectionLabel}</span>
              {contextLabel && (
                <>
                  <span className="pls-breadcrumb-sep pls-breadcrumb-ext" aria-hidden="true">/</span>
                  <span className="pls-breadcrumb-context pls-breadcrumb-ext">{contextLabel}</span>
                </>
              )}
            </div>

            <div className="pl-topbar-right">
              {topbarRight}
              <span className="pl-sample-pill">Sample data</span>
            </div>
          </div>

          <div className="pl-body">
            <div className="pl-page-header" data-ui="">
              <div className="pl-page-header-main">
                <div className="pl-page-title-row">
                  <p className="pl-page-title">{pageTitle}</p>
                  {statusBadge}
                </div>
                {pageSubtitle && <p className="pl-page-subtitle">{pageSubtitle}</p>}
              </div>
              {headerAction && <div className="pl-page-header-actions">{headerAction}</div>}
            </div>

            {hasTabs && tabs && (
              <div className="pl-tabs" data-ui="" role="tablist" aria-label={pageTitle}>
                {tabs.map((tab, index) => (
                  <button
                    key={tab.id}
                    ref={(node) => { tabRefs.current[index] = node }}
                    id={tabId(tab.id)}
                    type="button"
                    role="tab"
                    className="pl-tab"
                    aria-selected={activeTab === tab.id}
                    aria-controls={panelId}
                    tabIndex={index === selectedIndex ? 0 : -1}
                    onClick={() => onTabChange?.(tab.id)}
                    onKeyDown={(event) => onTabKeyDown(event, index)}
                  >
                    <span>{tab.label}</span>
                    {tab.count !== undefined && <span className="pl-tab-count">{tab.count}</span>}
                  </button>
                ))}
              </div>
            )}

            {hasTabs && tabs ? (
              <div
                role="tabpanel"
                id={panelId}
                aria-labelledby={tabId(tabs[selectedIndex].id)}
                className="pl-tabpanel"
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
