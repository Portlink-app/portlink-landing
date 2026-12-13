import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import TopicPageView from '@/components/resources/TopicPageView'
import { isResourceTopic, RESOURCE_TOPICS, rssAlternateTypes } from '@/lib/guides'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsForLocalized } from '@/lib/routes'
import { buildContentAlternates, ogLocaleFor } from '@/lib/i18n/alternates'
import { DEFAULT_LOCALE, isRenderableLocale } from '@/lib/i18n/locales'
import { setActiveLocale } from '@/lib/i18n/request-locale'
import { localizePath } from '@/lib/i18n/routing'

export const dynamicParams = true
export const revalidate = 3600

export function generateStaticParams() {
  return []
}

type Params = { params: Promise<{ locale: string; topic: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, topic } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE || !isResourceTopic(topic)) return {}
  const meta = RESOURCE_TOPICS[topic]
  return {
    title: meta.metaTitle,
    description: meta.description,
    alternates: { ...buildContentAlternates(meta.href, locale), types: rssAlternateTypes(locale) },
    robots: robotsForLocalized(locale, meta.href),
    openGraph: {
      ...ogDefaults,
      locale: ogLocaleFor(locale),
      title: meta.metaTitle,
      description: meta.description,
      url: localizePath(meta.href, locale),
    },
    twitter: { ...twitterDefaults, title: meta.metaTitle, description: meta.description },
  }
}

export default async function LocalizedResourceTopicPage({ params }: Params) {
  const { locale, topic } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE || !isResourceTopic(topic)) notFound()
  setActiveLocale(locale)
  return <TopicPageView topicId={topic} />
}
