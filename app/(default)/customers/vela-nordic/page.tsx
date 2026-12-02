import type { Metadata } from 'next'
import VelaNordicStoryPage from '@/components/customers/VelaNordicStoryPage'
import { VELA_NORDIC } from '@/lib/customers/vela-nordic'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'
import { buildContentAlternates, ogLocaleFor } from '@/lib/i18n/alternates'

const { title, description } = VELA_NORDIC.meta

export const metadata: Metadata = {
  title,
  description,
  alternates: buildContentAlternates(VELA_NORDIC.href, 'en'),
  robots: robotsFor(VELA_NORDIC.href),
  openGraph: {
    ...ogDefaults,
    locale: ogLocaleFor('en'),
    title,
    description,
    url: VELA_NORDIC.href,
  },
  twitter: {
    ...twitterDefaults,
    title,
    description,
  },
}

export default VelaNordicStoryPage
