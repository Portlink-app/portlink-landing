import type { Metadata } from 'next'
import ResourcesIndexView from '@/components/resources/ResourcesIndexView'
import { rssAlternateTypes } from '@/lib/guides'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'

const title = 'Resources · Portlink'
const description =
  'Operational guides across Portlink Platform, Wheelhouse and Embark for cruise lines, port agents, maritime agencies and tour operators.'

export function generateMetadata(): Metadata {
  return {
    title,
    description,
    alternates: { canonical: '/resources/', types: rssAlternateTypes('en') },
    robots: robotsFor('/resources/'),
    openGraph: { ...ogDefaults, title, description, url: '/resources/' },
    twitter: { ...twitterDefaults, title, description },
  }
}

export default function ResourcesPage() {
  return <ResourcesIndexView />
}
