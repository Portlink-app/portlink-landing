import type { Metadata } from 'next'
import EmbarkPage from '@/components/unified/EmbarkPage'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'
import { buildCoreAlternates, ogLocaleFor } from '@/lib/i18n/alternates'
import { getServerTranslator } from '@/lib/i18n/request-locale'

const enMeta = getServerTranslator('meta', 'en')
const title = enMeta('embarkTitle')
const description = enMeta('embarkDescription')

export const metadata: Metadata = {
  title,
  description,
  alternates: buildCoreAlternates('/embark/', 'en'),
  robots: robotsFor('/embark/'),
  openGraph: { ...ogDefaults, locale: ogLocaleFor('en'), url: '/embark/', title, description },
  twitter: { ...twitterDefaults, title, description },
}
export default EmbarkPage
