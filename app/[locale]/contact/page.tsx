import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ContactPage from '@/app/(default)/contact/page'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsForLocalized } from '@/lib/routes'
import { buildCoreAlternates, ogLocaleFor } from '@/lib/i18n/alternates'
import { DEFAULT_LOCALE, isRenderableLocale } from '@/lib/i18n/locales'
import { getServerTranslator, setActiveLocale } from '@/lib/i18n/request-locale'
import { localizePath } from '@/lib/i18n/routing'

export const dynamicParams = false

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) return {}
  const t = getServerTranslator('meta', locale)
  const title = t('contactTitle')
  const description = t('contactDescription')
  return {
    title,
    description,
    alternates: buildCoreAlternates('/contact/', locale),
    robots: robotsForLocalized(locale, '/contact/'),
    openGraph: { ...ogDefaults, locale: ogLocaleFor(locale), url: localizePath('/contact/', locale), title, description },
    twitter: { ...twitterDefaults, title, description },
  }
}

export default async function LocalizedContactPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isRenderableLocale(locale) || locale === DEFAULT_LOCALE) notFound()
  setActiveLocale(locale)
  return <ContactPage />
}
