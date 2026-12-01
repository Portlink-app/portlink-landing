import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import EmbarkPage from '@/components/unified/EmbarkPage'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsForLocalized } from '@/lib/routes'
import { buildCoreAlternates, ogLocaleFor } from '@/lib/i18n/alternates'
import { DEFAULT_LOCALE, isRenderableLocale } from '@/lib/i18n/locales'
import { getServerTranslator, setActiveLocale } from '@/lib/i18n/request-locale'
import { localizePath } from '@/lib/i18n/routing'

export const dynamicParams = false

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) return {}
  const t = getServerTranslator('meta', locale)
  const title = t('embarkTitle')
  const description = t('embarkDescription')
  return {
    title,
    description,
    alternates: buildCoreAlternates('/embark/', locale),
    robots: robotsForLocalized(locale, '/embark/'),
    openGraph: { ...ogDefaults, locale: ogLocaleFor(locale), url: localizePath('/embark/', locale), title, description },
    twitter: { ...twitterDefaults, title, description },
  }
}

export default async function LocalizedEmbarkPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) notFound()
  setActiveLocale(locale)
  return <EmbarkPage />
}
