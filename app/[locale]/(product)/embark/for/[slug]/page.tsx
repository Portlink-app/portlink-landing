import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import VerticalLandingPage from '@/components/embark-verticals/VerticalLandingPage'
import { getVertical, verticalHref } from '@/lib/embark-verticals/registry'
import { getVerticalPhoto } from '@/lib/embark-verticals/media'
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
  const vertical = getVertical(slug)
  if (!vertical) return {}
  const basePath = verticalHref(vertical.slug)
  const heroPhoto = getVerticalPhoto(vertical.hero.photoKey)
  // The card points at the served derivative, so it must declare that file's size, not the original's.
  const served = heroPhoto.derivatives.find((d) => d.src === heroPhoto.src) ?? heroPhoto
  const images = [{ url: heroPhoto.src, width: served.width, height: served.height, alt: heroPhoto.alt }]
  return {
    title: vertical.seo.title,
    description: vertical.seo.description,
    keywords: [...vertical.seo.keywords],
    alternates: buildContentAlternates(basePath, locale),
    robots: robotsForLocalized(locale, basePath),
    openGraph: {
      ...ogDefaults,
      locale: ogLocaleFor(locale),
      title: vertical.seo.title,
      description: vertical.seo.description,
      url: localizePath(basePath, locale),
      images,
    },
    twitter: { ...twitterDefaults, title: vertical.seo.title, description: vertical.seo.description, images: [heroPhoto.src] },
  }
}

export default async function LocalizedEmbarkVerticalPage({ params }: Params) {
  const { locale, slug } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) notFound()
  const vertical = getVertical(slug)
  if (!vertical) notFound()
  setActiveLocale(locale)
  return <VerticalLandingPage vertical={vertical} />
}
