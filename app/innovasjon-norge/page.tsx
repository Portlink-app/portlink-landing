import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import UnifiedShell from '@/components/unified/UnifiedShell'
import InnovasjonNorgeSection from '@/components/sections/InnovasjonNorgeSection'
import { robotsFor } from '@/lib/routes'

const title = 'Det unike ved løsningen · Portlink'
const description =
  'Portlink AS til Innovasjon Norge: hva som er nytt, konkurranseanalysen og status i klartekst, som vedlegg til søknaden om Oppstartstilskudd 1.'

/* Spread, never declared fresh: Next REPLACES openGraph and twitter rather than merging them, so
   a page that sets only title and description silently loses og:image and the large share card.
   Measured on /team, 16.09.2026, and documented in lib/metadata.ts. */
export const metadata = {
  title,
  description,
  alternates: { canonical: '/innovasjon-norge/' },
  robots: robotsFor('/innovasjon-norge/'),
  openGraph: { ...ogDefaults, title, description, url: '/innovasjon-norge/', locale: 'nb_NO' },
  twitter: { ...twitterDefaults, title, description },
}

/* A standalone route, linked from the Oppstartstilskudd 1 application rather than from the site's
   own navigation. Its shell is the new design's (fix plan step 5, H15); the body is the application
   text as submitted. Indexing stays as it is: noindex is a founders' decision (assessment decision 3). */
export default function InnovasjonNorgePage() {
  return (
    <UnifiedShell access="/#access" lang="nb">
      <InnovasjonNorgeSection />
    </UnifiedShell>
  )
}
