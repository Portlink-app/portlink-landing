/**
 * A readable product surface (lib/product-surfaces.ts) for portrait and small containers: the hero
 * panel, the carousel cards, the phone rail cards and the Products menu. Server-safe, no script.
 *
 * Platform and Embark render on light product chrome (data-theme="light"). Wheelhouse renders on its
 * native dark-slate workspace chrome (data-theme="dark") for board, timeline, calendar and pipeline
 * views so desktop and mobile frames mirror the live dark Wheelhouse product. Decorative copies pass
 * `decorative` so assistive technology reads the page's own text once. `data-ui` marks it as a product
 * interface fragment (design-taste-frontend imagery §7).
 */
import ProductMark from '@/components/brand/ProductMark'
import VisitorName from '@/components/brand/VisitorName'
import {
  PRODUCT_SURFACES,
  WHEELHOUSE_BOARD_LANES,
  WHEELHOUSE_CALENDAR_DAYS,
  WHEELHOUSE_MOBILE_CARDS,
  WHEELHOUSE_PIPELINE_COLUMNS,
  WHEELHOUSE_PIPELINE_KPIS,
  WHEELHOUSE_TIMELINE_ROWS,
  WHEELHOUSE_TIMELINE_WEEKS,
  WHEELHOUSE_VIEWS,
  type ProductSurfaceData,
  type SurfaceKey,
  type WheelhouseView,
} from '@/lib/product-surfaces'
import './product-surface.css'

const EMBARK_SAMPLE_COMPANY = 'Fjordland Adventures AS'
const PLATFORM_SAMPLE_COMPANY = 'Nordkyst Cruise Line'

function isWheelhouseView(surface?: SurfaceKey): surface is WheelhouseView {
  return surface === 'board' || surface === 'timeline' || surface === 'calendar' || surface === 'pipeline'
}

function WheelhouseHeader({ active, chip }: { active: WheelhouseView; chip: string }) {
  return (
    <div className="whs-head">
      <div className="whs-top">
        <div className="whs-brand">
          <ProductMark product="wheelhouse" ground="navy" size={16} showName={false} />
          <span className="whs-title">Wheelhouse</span>
          <span className="whs-sep" aria-hidden="true">/</span>
          <span className="whs-scope">Port Operations</span>
        </div>
        <span className="whs-call-chip">{chip}</span>
      </div>
      <div className="whs-tabs" aria-hidden="true">
        {WHEELHOUSE_VIEWS.map(tab => (
          <span key={tab.id} className="whs-tab" data-active={tab.id === active ? '' : undefined}>{tab.label}</span>
        ))}
      </div>
    </div>
  )
}

function WheelhouseBoardBody() {
  return (
    <>
      <div className="whs-lanes">
        {WHEELHOUSE_BOARD_LANES.map(lane => (
          <div key={lane.name} className="whs-lane">
            <div className="whs-lane-head">
              <span className="whs-lane-title">
                <span className="whs-dot" data-dot={lane.dot} aria-hidden="true" />
                {lane.name}
              </span>
              <span className="whs-count">{lane.count}</span>
            </div>
            <div className="whs-cards">
              {lane.cards.map(card => (
                <div key={card.title} className="whs-card">
                  <div className="whs-card-top">
                    <span className="whs-pill" data-tone={card.tone}>{card.priority}</span>
                    <span className="whs-avatar">{card.owner}</span>
                  </div>
                  <p className="whs-card-title">{card.title}</p>
                  <div className="whs-card-foot">
                    <span className="whs-call-tag">{card.call}</span>
                    <span className="whs-due">{card.due}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="whs-mobile-board">
        <div className="whs-mobile-lanes" aria-hidden="true">
          <span className="whs-mobile-pill" data-active="">In progress · 9</span>
          <span className="whs-mobile-pill">Backlog · 10</span>
          <span className="whs-mobile-pill">Review · 11</span>
        </div>
        <div className="whs-mobile-cards">
          {WHEELHOUSE_MOBILE_CARDS.map(card => (
            <div key={card.title} className="whs-card">
              <div className="whs-card-top">
                <span className="whs-pill" data-tone={card.tone}>{card.priority}</span>
                <span className="whs-due">{card.due}</span>
              </div>
              <p className="whs-card-title">{card.title}</p>
              <div className="whs-card-foot">
                <span className="whs-call-tag">{card.call}</span>
                <span className="whs-avatar">{card.owner}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

function WheelhouseTimelineBody() {
  return (
    <div className="whs-tl">
      <div className="whs-tl-head">
        <span className="whs-tl-col-label">Task &amp; lane</span>
        <div className="whs-tl-weeks">
          {WHEELHOUSE_TIMELINE_WEEKS.map((w, i) => (
            <span key={w} className="whs-tl-week" data-today={i === 2 ? '' : undefined}>{w}</span>
          ))}
        </div>
      </div>
      <div className="whs-tl-rows">
        {WHEELHOUSE_TIMELINE_ROWS.map(row => (
          <div key={row.title} className="whs-tl-row">
            <div className="whs-tl-meta">
              <span className="whs-tl-title">{row.title}</span>
              <span className="whs-tl-lane">{row.lane}</span>
            </div>
            <div className="whs-tl-track">
              <span className="whs-tl-marker" aria-hidden="true" />
              <span
                className="whs-tl-bar"
                data-tone={row.tone}
                data-point={row.end - row.start === 1 ? '' : undefined}
                style={{ gridColumn: `${row.start} / ${row.end}` }}
              >
                {row.dates}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function WheelhouseCalendarBody() {
  return (
    <div className="whs-cal">
      <div className="whs-cal-meta">
        <span className="whs-cal-period">Week 36 · 31.08 to 04.09.2026</span>
        <span className="whs-pill" data-tone="info">Today · Thu 03.09</span>
      </div>
      <div className="whs-cal-grid">
        {WHEELHOUSE_CALENDAR_DAYS.map(col => (
          <div key={col.date} className="whs-cal-col" data-today={col.today ? '' : undefined}>
            <div className="whs-cal-day-head">
              <span className="whs-cal-day">{col.day}</span>
              <span className="whs-cal-date">{col.date}</span>
            </div>
            <div className="whs-cal-events">
              {col.events.map(ev => (
                <div key={ev.title} className="whs-cal-event" data-tone={ev.tone}>
                  <span className="whs-cal-ev-title">{ev.title}</span>
                  <span className="whs-cal-ev-port">{ev.port}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function WheelhousePipelineBody() {
  return (
    <div className="whs-pipe">
      <div className="whs-pipe-kpis">
        {WHEELHOUSE_PIPELINE_KPIS.map(kpi => (
          <div key={kpi.label} className="whs-pipe-kpi">
            <span className="whs-pipe-kpi-label">{kpi.label}</span>
            <span className="whs-pipe-kpi-val">{kpi.value}</span>
          </div>
        ))}
      </div>
      <div className="whs-pipe-cols">
        {WHEELHOUSE_PIPELINE_COLUMNS.map(col => (
          <div key={col.stage} className="whs-pipe-col">
            <div className="whs-lane-head">
              <span className="whs-lane-title">
                <span className="whs-dot" data-dot={col.dot} aria-hidden="true" />
                {col.stage}
              </span>
              <span className="whs-count">{col.count}</span>
            </div>
            <p className="whs-pipe-total">{col.total}</p>
            <div className="whs-cards">
              {col.deals.map(deal => (
                <div key={deal.name} className="whs-card">
                  <p className="whs-card-title">{deal.name}</p>
                  <div className="whs-card-foot">
                    <span className="whs-deal-val">{deal.value}</span>
                    <span className="whs-due">{deal.scope}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ProductSurface({ surface, data, decorative = true, compact = false, phone = false, maxRows, className }: {
  surface?: SurfaceKey; data?: ProductSurfaceData; decorative?: boolean; compact?: boolean; phone?: boolean; maxRows?: number; className?: string
}) {
  const s = data ?? (surface ? PRODUCT_SURFACES[surface] : undefined)
  if (!s) return null

  if (!data && isWheelhouseView(surface)) {
    const chip =
      surface === 'board' ? 'MS Aster Brisa · Active'
        : surface === 'timeline' ? '17.08 to 13.09'
          : surface === 'calendar' ? 'Founding Pilots'
            : '20 open deals'

    return (
      <div
        className={['ps', 'ps--wheelhouse', className].filter(Boolean).join(' ')}
        data-ui=""
        data-surface={surface}
        data-product="wheelhouse"
        data-theme="dark"
        data-compact={compact ? '' : undefined}
        data-phone={phone ? '' : undefined}
        aria-hidden={decorative ? true : undefined}
      >
        <div className="whs-in">
          <WheelhouseHeader active={surface} chip={chip} />
          <div className="whs-body">
            {surface === 'board' && <WheelhouseBoardBody />}
            {surface === 'timeline' && <WheelhouseTimelineBody />}
            {surface === 'calendar' && <WheelhouseCalendarBody />}
            {surface === 'pipeline' && <WheelhousePipelineBody />}
          </div>
        </div>
      </div>
    )
  }

  const dynamicCompany = s.context.startsWith(EMBARK_SAMPLE_COMPANY)
    ? EMBARK_SAMPLE_COMPANY
    : s.context.startsWith(PLATFORM_SAMPLE_COMPANY)
      ? PLATFORM_SAMPLE_COMPANY
      : null
  const rows = maxRows != null ? s.rows.slice(0, maxRows) : s.rows
  const hiddenCount = s.rows.length - rows.length
  return (
    <div
      className={['ps', className].filter(Boolean).join(' ')}
      data-ui=""
      data-surface={surface ?? 'custom'}
      data-product={s.product}
      data-theme="light"
      data-compact={compact ? '' : undefined}
      data-phone={phone ? '' : undefined}
      data-capped={maxRows != null ? '' : undefined}
      aria-hidden={decorative ? true : undefined}
    >
      <div className="ps-in">
        <p className="ps-context">
          <ProductMark product={s.product} size={16} showName={false} />
          {dynamicCompany ? (
            <>
              <VisitorName fallback={dynamicCompany} />
              {s.context.slice(dynamicCompany.length)}
            </>
          ) : (
            s.context
          )}
        </p>
        <p className="ps-title">{s.title}</p>
        {s.meta && <p className="ps-meta">{s.meta}</p>}
        {'kpi' in s && s.kpi && (
          <div className="ps-kpi">
            <p className="ps-kpi-label">{s.kpi.label}</p>
            <p className="ps-kpi-value">{s.kpi.value}</p>
            {'bar' in s.kpi && s.kpi.bar && <p className="ps-bar">{s.kpi.bar.map((tone, i) => <span key={i} data-tone={tone} />)}</p>}
            {s.kpi.note && <p className="ps-kpi-note">{s.kpi.note}</p>}
          </div>
        )}
        <p className="ps-list-title">{s.listTitle}</p>
        <ul className="ps-rows">
          {rows.map((row, i) => (
            <li key={i}>
              <span className="ps-row-text"><span className="ps-row-lead">{row.lead}</span>{row.sub && <span className="ps-row-sub">{row.sub}</span>}</span>
              <span className="ps-chip" data-tone={row.tone}>{row.status}</span>
            </li>
          ))}
        </ul>
        {hiddenCount > 0 && <p className="ps-more">+{hiddenCount} more</p>}
      </div>
    </div>
  )
}
