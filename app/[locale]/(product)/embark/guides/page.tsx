import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import DocIndex from '@/components/embark-docs/DocIndex'
import { rssAlternateTypes } from '@/lib/guides'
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
  const title = t('embarkGuidesTitle')
  const description = t('embarkGuidesDescription')
  return {
    title,
    description,
    alternates: { ...buildContentAlternates('/embark/guides/', locale), types: rssAlternateTypes(locale) },
    robots: robotsForLocalized(locale, '/embark/guides/'),
    openGraph: { ...ogDefaults, locale: ogLocaleFor(locale), title, description, url: localizePath('/embark/guides/', locale) },
    twitter: { ...twitterDefaults, title, description },
  }
}

export default async function LocalizedGuidesIndex({ params }: Params) {
  const { locale } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) notFound()
  setActiveLocale(locale)
  return <DocIndex kind="guides" product="embark" />
}
