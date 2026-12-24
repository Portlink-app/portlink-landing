import type { Metadata } from 'next'
import PlatformPage from '@/components/unified/PlatformPage'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'
import { ogLocaleFor } from '@/lib/i18n/alternates'
import { getServerTranslator } from '@/lib/i18n/request-locale'

/* A duplicate of /platform/ (noindex, canonical there): it carries the same title, description and
   share card as the page it points to, so nothing inherits the site-wide card with url "/". */
const enMeta = getServerTranslator('meta', 'en')
const title = enMeta('platformTitle')
const description = enMeta('platformDescription')

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/platform/' },
  robots: robotsFor('/portlink/'),
  openGraph: { ...ogDefaults, locale: ogLocaleFor('en'), url: '/platform/', title, description },
  twitter: { ...twitterDefaults, title, description },
}
export default PlatformPage
