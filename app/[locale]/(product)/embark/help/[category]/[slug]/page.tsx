import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import DocArticle from '@/components/embark-docs/DocArticle'
import { findDoc, findLocalizedDoc, firstShotSrc } from '@/lib/embark-docs'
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

type Params = { params: Promise<{ locale: string; category: string; slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, category, slug } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) return {}
  const doc = findLocalizedDoc(`/embark/help/${category}/${slug}/`, locale) ?? findDoc(`/embark/help/${category}/${slug}/`)
  if (!doc) return {}
  const shot = firstShotSrc(doc.body)
  const images = shot ? [{ url: shot, alt: doc.title }] : ogDefaults.images
  return {
    title: `${doc.title} · Embark help`,
    description: doc.description,
    alternates: buildContentAlternates(doc.href, locale),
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

export default async function LocalizedHelpArticlePage({ params }: Params) {
  const { locale, category, slug } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) notFound()
  const doc = findLocalizedDoc(`/embark/help/${category}/${slug}/`, locale) ?? findDoc(`/embark/help/${category}/${slug}/`)
  if (!doc) notFound()
  setActiveLocale(locale)
  return <DocArticle doc={doc} />
}
