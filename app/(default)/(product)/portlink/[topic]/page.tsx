import { notFound } from 'next/navigation'
import TopicPage from '@/components/unified/TopicPage'
import { topics } from '@/components/acquisition/journey-content'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'
export function generateStaticParams() { return topics.platform.map(t => ({ topic: t.id })) }
export default async function Topic({ params }: { params: Promise<{ topic: string }> }) { const { topic } = await params; if (!topics.platform.some(t => t.id === topic)) notFound(); return <TopicPage product="platform" topicId={topic} /> }

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }) { const { topic } = await params; const record = topics.platform.find(t => t.id === topic)
  // An unknown topic has no route entry, so robotsFor would throw and the 404 would become a 500.
  if (!record) return {}
  const title = `${record.title} · Portlink Platform`
  const description = record.metaDescription
  const url = `/portlink/${topic}/`
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: robotsFor(url),
    openGraph: { ...ogDefaults, title, description, url },
    twitter: { ...twitterDefaults, title, description },
  }
}
