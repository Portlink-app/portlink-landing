import { buildRssFeedXml } from '@/lib/guides'
import { DEFAULT_LOCALE } from '@/lib/i18n/locales'

export const revalidate = 3600

export function GET() {
  const xml = buildRssFeedXml(DEFAULT_LOCALE)
  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}
