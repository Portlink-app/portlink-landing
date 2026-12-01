import type { Metadata } from 'next'
import WheelhousePage from '@/components/unified/WheelhousePage'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'
import { buildCoreAlternates, ogLocaleFor } from '@/lib/i18n/alternates'
import { getServerTranslator } from '@/lib/i18n/request-locale'

const enMeta = getServerTranslator('meta', 'en')
const title = enMeta('wheelhouseTitle')
const description = enMeta('wheelhouseDescription')

export const metadata: Metadata = {
  title,
  description,
  alternates: buildCoreAlternates('/wheelhouse/', 'en'),
  robots: robotsFor('/wheelhouse/'),
  openGraph: { ...ogDefaults, locale: ogLocaleFor('en'), url: '/wheelhouse/', title, description },
  twitter: { ...twitterDefaults, title, description },
}
export default WheelhousePage
