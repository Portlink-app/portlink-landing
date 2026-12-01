import type { Metadata } from 'next'
import PlatformPage from '@/components/unified/PlatformPage'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'
import { buildCoreAlternates, ogLocaleFor } from '@/lib/i18n/alternates'
import { getServerTranslator } from '@/lib/i18n/request-locale'

const enMeta = getServerTranslator('meta', 'en')
const title = enMeta('platformTitle')
const description = enMeta('platformDescription')

export const metadata: Metadata = {
  title,
  description,
  alternates: buildCoreAlternates('/platform/', 'en'),
  robots: robotsFor('/platform/'),
  openGraph: { ...ogDefaults, locale: ogLocaleFor('en'), url: '/platform/', title, description },
  twitter: { ...twitterDefaults, title, description },
}
export default PlatformPage
