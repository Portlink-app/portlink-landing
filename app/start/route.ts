import { NextResponse } from 'next/server'
import { resolveAcquisitionEntry } from '@/lib/acquisition'
import { validateLocalePreference } from '@/lib/acquisition-preferences'
import { buildLocaleCookieHeader, parseLocaleCookie } from '@/lib/i18n/cookie'
import { embarkSelfServeUrl, selfServeUrl } from '@/lib/site'

// Keep selection and enablement decisions out of caches, including when trial entry closes.
export const dynamic = 'force-dynamic'

/** Additive acquisition handoff; performs no provisioning, billing or account mutation. */
export function GET(request: Request) {
  const source = new URL(request.url)
  const rawLangs = source.searchParams.getAll('lang')
  const queryLang = rawLangs.length === 1 ? validateLocalePreference(rawLangs[0]) : null
  const cookieLang = parseLocaleCookie(request.headers.get('cookie'))
  const entry = resolveAcquisitionEntry(
    source.searchParams,
    selfServeUrl,
    embarkSelfServeUrl,
    cookieLang,
  )
  // A relative fallback preserves the public hostname even behind a reverse proxy.
  const response = new NextResponse(null, { status: 307, headers: { Location: entry.href } })
  response.headers.set('Cache-Control', 'private, no-store')
  response.headers.set('Referrer-Policy', 'no-referrer')
  response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  if (queryLang) {
    const cookieHeader = buildLocaleCookieHeader(queryLang, {
      hostname: source.hostname,
      secure: source.protocol === 'https:',
    })
    if (cookieHeader) {
      response.headers.append('Set-Cookie', cookieHeader)
    }
  }
  return response
}
