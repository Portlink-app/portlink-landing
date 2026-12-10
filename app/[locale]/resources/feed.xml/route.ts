import { buildRssFeedXml, indexableGuidesForLocale } from '@/lib/guides'
import { DEFAULT_LOCALE, isCanonicalLocale } from '@/lib/i18n/locales'

export const revalidate = 3600

type Params = { params: Promise<{ locale: string }> }

export async function GET(_request: Request, { params }: Params) {
  const { locale } = await params
  if (!isCanonicalLocale(locale) || locale === DEFAULT_LOCALE) {
    return new Response('Not found', { status: 404 })
  }
  if (indexableGuidesForLocale(locale).length === 0) {
    return new Response('Not found', { status: 404 })
  }
  const xml = buildRssFeedXml(locale)
  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}
