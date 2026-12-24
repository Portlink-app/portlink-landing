import type { Metadata } from 'next'
import VerticalHubPage from '@/components/embark-verticals/VerticalHubPage'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'
import { EMBARK_FOR_META } from '@/lib/i18n/en-overrides'

/* The same strings the /[locale]/ route reads through EN_OVERRIDES.meta. */
const title = EMBARK_FOR_META.title
const description = EMBARK_FOR_META.description

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/embark/for/' },
  robots: robotsFor('/embark/for/'),
  openGraph: { ...ogDefaults, title, description, url: '/embark/for/' },
  twitter: { ...twitterDefaults, title, description },
}

export default VerticalHubPage
