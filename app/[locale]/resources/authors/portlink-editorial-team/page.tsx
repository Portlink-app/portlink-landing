import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import AuthorPageView from '@/components/resources/AuthorPageView'
import { DEFAULT_AUTHOR, EDITORIAL_AUTHORS, rssAlternateTypes } from '@/lib/guides'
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

const author = EDITORIAL_AUTHORS[DEFAULT_AUTHOR]
const title = `${author.name} · Portlink Resources`

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) return {}
  return {
    title,
    description: author.description,
    alternates: { ...buildContentAlternates(author.href, locale), types: rssAlternateTypes(locale) },
    robots: robotsForLocalized(locale, author.href),
    openGraph: {
      ...ogDefaults,
      locale: ogLocaleFor(locale),
      title,
      description: author.description,
      url: localizePath(author.href, locale),
    },
    twitter: { ...twitterDefaults, title, description: author.description },
  }
}

export default async function LocalizedEditorialAuthorPage({ params }: Params) {
  const { locale } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) notFound()
  setActiveLocale(locale)
  return <AuthorPageView />
}
