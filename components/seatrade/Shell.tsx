import { EVENT } from '@/lib/seatrade/config'
import UnifiedShell from '@/components/unified/UnifiedShell'

/**
 * The one-column page frame shared by the Seatrade pages (/seatrade/, /seatrade/me/,
 * /seatrade/report/, /seatrade/terms/ and /seatrade/unsubscribed/). Server component. Since fix plan
 * step 5 (H16, H17) it is the new design's shell with motion left out (no Lenis or GSAP on a page
 * scanned from a badge at the stand), the event line on column 1 and the campaign's own column
 * width kept: 560 px, or 760 px for `wide` pages, both on the spacing scale's container rule.
 */
export default function SeatradeShell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <UnifiedShell access="/#access" motion={false}>
      <section className="u-chapter u-chapter--first">
        <div className="unified-wrap">
          <div className={`u-column${wide ? ' u-column--wide' : ''}`}>
            <p className="u-event">{EVENT.name.replace('Cruise ', '')} · {EVENT.city.split(' de ')[0]} · {EVENT.dates}</p>
            {children}
          </div>
        </div>
      </section>
    </UnifiedShell>
  )
}
