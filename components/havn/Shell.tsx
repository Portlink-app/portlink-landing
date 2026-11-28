/* eslint-disable @next/next/no-img-element */
import UnifiedShell from '@/components/unified/UnifiedShell'
import PortlinkWordmark from '@/components/brand/PortlinkWordmark'

/**
 * The page frame for portlink.app/portlink+griegconnect. Server component. Since fix plan step 5
 * (H18) it is the new design's shell. Two marks still open the page on purpose, ours and Grieg
 * Connect's, because the page is about how the two systems live side by side; the footer carries the
 * trademark line that makes that pairing honest: we are not affiliated with Grieg Connect, and the
 * page says so.
 */
export default function HavnShell({ children }: { children: React.ReactNode }) {
  return (
    <UnifiedShell access="/#access" lang="nb" footerNote={<>
      <p>© {new Date().getFullYear()} Portlink AS, Oslo.</p>
      <p>
        Grieg Connect, Port, Port Community og Port GO er varemerker som tilhører Grieg Connect AS.
        Portlink er ikke tilknyttet Grieg Connect. Skjermbildene fra Grieg Connect er hentet fra
        griegconnect.com og vises kun for å forklare hvordan vi ser for oss at de to systemene kan
        leve sammen.
      </p>
    </>}>
      <div className="unified-wrap u-pairing">
        <span className="u-pairing-marks">
          <PortlinkWordmark height={20} />
          <span aria-hidden="true">×</span>
          <span className="u-pairing-port"><img src="/havn/grieg-connect.png" alt="" width={20} height={20} />Grieg Connect</span>
        </span>
        <a href="#sporsmal" className="interactive-link">Til spørsmålene</a>
      </div>
      {children}
    </UnifiedShell>
  )
}
