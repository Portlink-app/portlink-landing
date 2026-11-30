import UnifiedShell from '@/components/unified/UnifiedShell'

/**
 * The page frame for portlink.app/portlink+griegconnect. Server component. Since fix plan step 5
 * (H18) it is the new design's shell. Two marks still open the page on purpose, ours and Grieg
 * Connect's, in the hero's co-brand line (Hero.tsx), because the page is about how the two systems
 * live side by side; the footer carries the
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
      {children}
    </UnifiedShell>
  )
}
