import type { Metadata } from 'next'
import AuthorPageView from '@/components/resources/AuthorPageView'
import { DEFAULT_AUTHOR, EDITORIAL_AUTHORS, rssAlternateTypes } from '@/lib/guides'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'

const author = EDITORIAL_AUTHORS[DEFAULT_AUTHOR]
const title = `${author.name} · Portlink Resources`

export function generateMetadata(): Metadata {
  return {
    title,
    description: author.description,
    alternates: { canonical: author.href, types: rssAlternateTypes('en') },
    robots: robotsFor(author.href),
    openGraph: { ...ogDefaults, title, description: author.description, url: author.href },
    twitter: { ...twitterDefaults, title, description: author.description },
  }
}

export default function EditorialAuthorPage() {
  return <AuthorPageView />
}
