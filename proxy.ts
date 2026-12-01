import { NextResponse, type NextRequest } from 'next/server'
import { DEFAULT_LOCALE, resolveUrlLocaleSegment } from '@/lib/i18n/locales'
import { UNLOCALIZED_PREFIXES } from '@/lib/i18n/routing'

function isUnlocalizedPath(pathname: string): boolean {
  for (const prefix of UNLOCALIZED_PREFIXES) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return true
  }
  return false
}

function isStaticAsset(pathname: string): boolean {
  const lastSegment = pathname.split('/').filter(Boolean).pop() ?? ''
  return lastSegment.includes('.')
}

/**
 * Next.js 16 proxy: deterministic 308 alias & case-normalisation redirects only.
 * Never reads Accept-Language, cookies, or GeoIP, and never emits Vary: Cookie.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  if (pathname === '/' || isUnlocalizedPath(pathname) || isStaticAsset(pathname)) {
    return NextResponse.next()
  }

  const segments = pathname.split('/').filter(Boolean)
  if (segments.length === 0) return NextResponse.next()

  const first = segments[0]
  const resolved = resolveUrlLocaleSegment(first)
  if (!resolved || !resolved.needsRedirect) {
    return NextResponse.next()
  }

  const rest = segments.slice(1)
  const targetPath =
    resolved.canonical === DEFAULT_LOCALE
      ? rest.length === 0
        ? '/'
        : `/${rest.join('/')}/`
      : rest.length === 0
        ? `/${resolved.canonical}/`
        : `/${resolved.canonical}/${rest.join('/')}/`

  const destination = new URL(`${targetPath}${search}`, request.url)
  return NextResponse.redirect(destination, 308)
}

export const config = {
  matcher: [
    '/((?!_next/|_ds/|api/|seatrade(?:/|$)|innovasjon-norge(?:/|$)|harbour(?:/|$)|start(?:/|$)|leads(?:/|$)|portlink\\+griegconnect(?:/|$)|favicon\\.ico$|robots\\.txt$|sitemap\\.xml$|manifest\\.webmanifest$).*)',
  ],
}
