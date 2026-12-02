import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import VelaNordicStoryPage from '@/components/customers/VelaNordicStoryPage'
import { VELA_NORDIC } from '@/lib/customers/vela-nordic'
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

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) return {}
  const { title, description } = VELA_NORDIC.meta
  return {
    title,
    description,
    alternates: buildContentAlternates(VELA_NORDIC.href, locale),
    robots: robotsForLocalized(locale, VELA_NORDIC.href),
    openGraph: {
      ...ogDefaults,
      locale: ogLocaleFor(locale),
      title,
      description,
      url: localizePath(VELA_NORDIC.href, locale),
    },
    twitter: {
      ...twitterDefaults,
      title,
      description,
    },
  }
}

export default async function LocalizedVelaNordicStoryPage({ params }: Params) {
  const { locale } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) notFound()
  setActiveLocale(locale)
  return <VelaNordicStoryPage />
}
