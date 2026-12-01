import type { Metadata } from 'next'
import VerticalHubPage from '@/components/embark-verticals/VerticalHubPage'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'

const title = 'Embark for Tour Operators · Built for Every Vertical'
const description =
  'Explore Embark booking, departures, guide check-in and Nordic payments configured for RIB safaris, floating saunas, food tours and more.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/embark/for/' },
  robots: robotsFor('/embark/for/'),
  openGraph: { ...ogDefaults, title, description, url: '/embark/for/' },
  twitter: { ...twitterDefaults, title, description },
}

export default VerticalHubPage
