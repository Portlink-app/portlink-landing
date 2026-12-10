import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import DocIndex from '@/components/embark-docs/DocIndex'
import { PRODUCT_GUIDE_META, rssAlternateTypes } from '@/lib/guides'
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

const meta = PRODUCT_GUIDE_META.wheelhouse

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) return {}
  return {
    title: meta.indexMetaTitle,
    description: meta.indexDescription,
    alternates: { ...buildContentAlternates(meta.guidesHref, locale), types: rssAlternateTypes(locale) },
    robots: robotsForLocalized(locale, meta.guidesHref),
    openGraph: {
      ...ogDefaults,
      locale: ogLocaleFor(locale),
      title: meta.indexMetaTitle,
      description: meta.indexDescription,
      url: localizePath(meta.guidesHref, locale),
    },
    twitter: { ...twitterDefaults, title: meta.indexMetaTitle, description: meta.indexDescription },
  }
}

export default async function LocalizedWheelhouseGuidesIndex({ params }: Params) {
  const { locale } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) notFound()
  setActiveLocale(locale)
  return <DocIndex kind="guides" product="wheelhouse" />
}
