import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import VerticalHubPage from '@/components/embark-verticals/VerticalHubPage'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsForLocalized } from '@/lib/routes'
import { buildContentAlternates, ogLocaleFor } from '@/lib/i18n/alternates'
import { DEFAULT_LOCALE, isRenderableLocale } from '@/lib/i18n/locales'
import { getServerTranslator, setActiveLocale } from '@/lib/i18n/request-locale'
import { localizePath } from '@/lib/i18n/routing'

export const dynamicParams = true
export const revalidate = 3600

export function generateStaticParams() {
  return []
}

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) return {}
  const t = getServerTranslator('meta', locale)
  const title = t('embarkForTitle')
  const description = t('embarkForDescription')
  return {
    title,
    description,
    alternates: buildContentAlternates('/embark/for/', locale),
    robots: robotsForLocalized(locale, '/embark/for/'),
    openGraph: { ...ogDefaults, locale: ogLocaleFor(locale), title, description, url: localizePath('/embark/for/', locale) },
    twitter: { ...twitterDefaults, title, description },
  }
}

export default async function LocalizedEmbarkForHubPage({ params }: Params) {
  const { locale } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) notFound()
  setActiveLocale(locale)
  return <VerticalHubPage />
}
