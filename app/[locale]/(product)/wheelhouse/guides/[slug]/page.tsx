import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import DocArticle from '@/components/embark-docs/DocArticle'
import { findDoc, findLocalizedDoc, firstShotSrc, rssAlternateTypes } from '@/lib/guides'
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

type Params = { params: Promise<{ locale: string; slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) return {}
  const doc = findLocalizedDoc(`/wheelhouse/guides/${slug}/`, locale) ?? findDoc(`/wheelhouse/guides/${slug}/`)
  if (!doc) return {}
  const shot = firstShotSrc(doc.body)
  const images = shot ? [{ url: shot, alt: doc.title }] : ogDefaults.images
  return {
    title: `${doc.title} · Wheelhouse`,
    description: doc.description,
    alternates: { ...buildContentAlternates(doc.href, locale), types: rssAlternateTypes(locale) },
    robots: robotsForLocalized(locale, doc.href),
    openGraph: {
      ...ogDefaults,
      locale: ogLocaleFor(locale),
      title: doc.title,
      description: doc.description,
      type: 'article',
      url: localizePath(doc.href, locale),
      images,
    },
    twitter: { ...twitterDefaults, title: doc.title, description: doc.description, images: shot ? [shot] : twitterDefaults.images },
  }
}

export default async function LocalizedWheelhouseGuidePage({ params }: Params) {
  const { locale, slug } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) notFound()
  const doc = findLocalizedDoc(`/wheelhouse/guides/${slug}/`, locale) ?? findDoc(`/wheelhouse/guides/${slug}/`)
  if (!doc) notFound()
  setActiveLocale(locale)
  return <DocArticle doc={doc} />
}
