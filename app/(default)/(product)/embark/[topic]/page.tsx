import { notFound } from 'next/navigation'
import TopicPage from '@/components/unified/TopicPage'
import { topics } from '@/components/acquisition/journey-content'
import { robotsFor } from '@/lib/routes'
export function generateStaticParams() { return topics.embark.map(t => ({ topic: t.id })) }
export default async function Topic({ params }: { params: Promise<{ topic: string }> }) { const { topic } = await params; if (!topics.embark.some(t => t.id === topic)) notFound(); return <TopicPage product="embark" topicId={topic} /> }

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }) { const { topic } = await params; const record = topics.embark.find(t => t.id === topic)
  // An unknown topic has no route entry, so robotsFor would throw and the 404 would become a 500.
  if (!record) return {}
  return { title: record.title, description: record.outcome, alternates: { canonical: `/embark/${topic}/` }, robots: robotsFor(`/embark/${topic}/`) }
}
