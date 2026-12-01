import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import DocIndex from '@/components/embark-docs/DocIndex'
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
  const title = t('embarkHelpTitle')
  const description = t('embarkHelpDescription')
  return {
    title,
    description,
    alternates: buildContentAlternates('/embark/help/', locale),
    robots: robotsForLocalized(locale, '/embark/help/'),
    openGraph: { ...ogDefaults, locale: ogLocaleFor(locale), title, description, url: localizePath('/embark/help/', locale) },
    twitter: { ...twitterDefaults, title, description },
  }
}

export default async function LocalizedHelpIndex({ params }: Params) {
  const { locale } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) notFound()
  setActiveLocale(locale)
  return <DocIndex kind="help" />
}
