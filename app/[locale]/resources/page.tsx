import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ResourcesIndexView from '@/components/resources/ResourcesIndexView'
import { rssAlternateTypes } from '@/lib/guides'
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

const title = 'Resources · Portlink'
const description =
  'Operational guides across Portlink Platform, Wheelhouse and Embark for cruise lines, port agents, maritime agencies and tour operators.'

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) return {}
  return {
    title,
    description,
    alternates: { ...buildContentAlternates('/resources/', locale), types: rssAlternateTypes(locale) },
    robots: robotsForLocalized(locale, '/resources/'),
    openGraph: { ...ogDefaults, locale: ogLocaleFor(locale), title, description, url: localizePath('/resources/', locale) },
    twitter: { ...twitterDefaults, title, description },
  }
}

export default async function LocalizedResourcesPage({ params }: Params) {
  const { locale } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) notFound()
  setActiveLocale(locale)
  return <ResourcesIndexView />
}
