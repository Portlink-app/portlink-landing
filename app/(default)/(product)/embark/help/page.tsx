import type { Metadata } from 'next'
import DocIndex from '@/components/embark-docs/DocIndex'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'

const title = 'Help center for tour operators · Embark'
const description =
  'Step-by-step help for running tours, departures, bookings, payments and gift cards in Embark by Portlink.'

export function generateMetadata(): Metadata {
  return {
    title,
    description,
    alternates: { canonical: '/embark/help/' },
    robots: robotsFor('/embark/help/'),
    openGraph: { ...ogDefaults, title, description, url: '/embark/help/' },
    twitter: { ...twitterDefaults, title, description },
  }
}

export default function HelpIndex() {
  return <DocIndex kind="help" />
}
