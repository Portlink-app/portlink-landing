import type { Metadata } from 'next'
import DocIndex from '@/components/embark-docs/DocIndex'
import { rssAlternateTypes } from '@/lib/guides'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'

const title = 'Guides for tour and boat operators · Embark'
const description =
  'Practical guides for small tour and boat operators: cruise passengers, no-shows, overbooking, gift cards and direct bookings.'

export function generateMetadata(): Metadata {
  return {
    title,
    description,
    alternates: { canonical: '/embark/guides/', types: rssAlternateTypes('en') },
    robots: robotsFor('/embark/guides/'),
    openGraph: { ...ogDefaults, title, description, url: '/embark/guides/' },
    twitter: { ...twitterDefaults, title, description },
  }
}

export default function GuidesIndex() {
  return <DocIndex kind="guides" product="embark" />
}
