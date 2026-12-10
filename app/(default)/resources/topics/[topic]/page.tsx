import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import TopicPageView from '@/components/resources/TopicPageView'
import { isResourceTopic, RESOURCE_TOPIC_IDS, RESOURCE_TOPICS, rssAlternateTypes } from '@/lib/guides'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'

export const dynamicParams = false

export function generateStaticParams() {
  return RESOURCE_TOPIC_IDS.map((topic) => ({ topic }))
}

type Params = { params: Promise<{ topic: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { topic } = await params
  if (!isResourceTopic(topic)) return {}
  const meta = RESOURCE_TOPICS[topic]
  return {
    title: meta.metaTitle,
    description: meta.description,
    alternates: { canonical: meta.href, types: rssAlternateTypes('en') },
    robots: robotsFor(meta.href),
    openGraph: { ...ogDefaults, title: meta.metaTitle, description: meta.description, url: meta.href },
    twitter: { ...twitterDefaults, title: meta.metaTitle, description: meta.description },
  }
}

export default async function ResourceTopicPage({ params }: Params) {
  const { topic } = await params
  if (!isResourceTopic(topic)) notFound()
  return <TopicPageView topicId={topic} />
}
