import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import DocArticle from '@/components/embark-docs/DocArticle'
import { articleImage, EDITORIAL_AUTHORS, findDoc, findLocalizedDoc, metaDescription, rssAlternateTypes } from '@/lib/guides'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsForLocalized } from '@/lib/routes'
import { buildContentAlternates, ogLocaleFor } from '@/lib/i18n/alternates'
import { DEFAULT_LOCALE, isRenderableLocale } from '@/lib/i18n/locales'
import { setActiveLocale } from '@/lib/i18n/request-locale'
import { localizePath } from '@/lib/i18n/routing'
import { siteUrl } from '@/lib/site'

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
  const description = metaDescription(doc)
  const image = articleImage(doc)
  return {
    title: `${doc.title} · Wheelhouse`,
    description,
    alternates: { ...buildContentAlternates(doc.href, locale), types: rssAlternateTypes(locale) },
    robots: robotsForLocalized(locale, doc.href),
    openGraph: {
      ...ogDefaults,
      locale: ogLocaleFor(locale),
      title: doc.title,
      description,
      type: 'article',
      url: localizePath(doc.href, locale),
      images: [image],
      publishedTime: doc.published,
      modifiedTime: doc.updated,
      authors: [`${siteUrl}${EDITORIAL_AUTHORS[doc.author].href}`],
    },
    twitter: { ...twitterDefaults, title: doc.title, description, images: [image.url] },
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
