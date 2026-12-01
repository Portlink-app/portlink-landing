/**
 * A readable product surface (lib/product-surfaces.ts) for portrait and small containers: the hero
 * panel, the carousel cards, the phone rail cards and the Products menu. Server-safe, no script.
 *
 * It is always the light product, also inside navy brand scopes (data-theme="light"). It fills its box, sets its type from the box width (container units) and never below 12 px, and
 * cuts rows that do not fit behind a short fade instead of shrinking them. Decorative copies pass
 * `decorative` so assistive technology reads the page's own text once. `data-ui` marks it as a product
 * interface fragment (design-taste-frontend imagery §7): the product's own 12 px rows and 1px rules apply inside.
 */
import ProductMark from '@/components/brand/ProductMark'
import VisitorName from '@/components/brand/VisitorName'
import { PRODUCT_SURFACES, type ProductSurfaceData, type SurfaceKey } from '@/lib/product-surfaces'
import './product-surface.css'

const EMBARK_SAMPLE_COMPANY = 'Fjordland Adventures AS'

export default function ProductSurface({ surface, data, decorative = true, compact = false, phone = false, className }: {
  surface?: SurfaceKey; data?: ProductSurfaceData; decorative?: boolean; compact?: boolean; phone?: boolean; className?: string
}) {
  const s = data ?? (surface ? PRODUCT_SURFACES[surface] : undefined)
  if (!s) return null
  const dynamicEmbarkContext = s.context.startsWith(EMBARK_SAMPLE_COMPANY)
  return (
    <div className={['ps', className].filter(Boolean).join(' ')} data-ui="" data-surface={surface ?? 'custom'} data-product={s.product} data-theme="light" data-compact={compact ? '' : undefined} data-phone={phone ? '' : undefined} aria-hidden={decorative ? true : undefined}>
      <div className="ps-in">
        <p className="ps-context">
          <ProductMark product={s.product} size={16} showName={false} />
          {dynamicEmbarkContext ? (
            <>
              <VisitorName fallback={EMBARK_SAMPLE_COMPANY} />
              {s.context.slice(EMBARK_SAMPLE_COMPANY.length)}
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
          {s.rows.map((row, i) => (
            <li key={i}>
              <span className="ps-row-text"><span className="ps-row-lead">{row.lead}</span>{row.sub && <span className="ps-row-sub">{row.sub}</span>}</span>
              <span className="ps-chip" data-tone={row.tone}>{row.status}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
