import { isRenderableLocale, resolveLocaleAlias, type AppLocale } from './locales'

export const LOCALE_COOKIE_NAME = 'pl-locale'
export const LOCALE_COOKIE_MAX_AGE = 365 * 24 * 60 * 60

function isPortlinkApexOrSubdomain(hostname: string | null | undefined): boolean {
  if (!hostname) return false
  const clean = hostname.toLowerCase().split(':')[0]
  return clean === 'portlink.app' || clean.endsWith('.portlink.app')
}

export function buildLocaleCookieHeader(
  locale: string,
  options?: { hostname?: string | null; secure?: boolean },
): string | null {
  const resolved = resolveLocaleAlias(locale)
  if (!resolved || !isRenderableLocale(resolved)) return null
  const parts = [
    `${LOCALE_COOKIE_NAME}=${encodeURIComponent(resolved)}`,
    'Path=/',
    `Max-Age=${LOCALE_COOKIE_MAX_AGE}`,
    'SameSite=Lax',
  ]
  if (isPortlinkApexOrSubdomain(options?.hostname)) {
    parts.push('Domain=.portlink.app')
  }
  if (options?.secure || isPortlinkApexOrSubdomain(options?.hostname)) {
    parts.push('Secure')
  }
  return parts.join('; ')
}

export function parseLocaleCookie(cookieHeader: string | null | undefined): AppLocale | null {
  if (!cookieHeader) return null
  for (const part of cookieHeader.split(';')) {
    const trimmed = part.trim()
    if (!trimmed.startsWith(`${LOCALE_COOKIE_NAME}=`)) continue
    const raw = trimmed.slice(LOCALE_COOKIE_NAME.length + 1)
    try {
      const decoded = decodeURIComponent(raw)
      return resolveLocaleAlias(decoded)
    } catch {
      return resolveLocaleAlias(raw)
    }
  }
  return null
}

export function setLocaleCookieClient(locale: AppLocale): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return
  const header = buildLocaleCookieHeader(locale, {
    hostname: window.location.hostname,
    secure: window.location.protocol === 'https:',
  })
  if (header) {
    document.cookie = header
  }
}

export function readLocaleCookieClient(): AppLocale | null {
  if (typeof document === 'undefined') return null
  return parseLocaleCookie(document.cookie)
}
