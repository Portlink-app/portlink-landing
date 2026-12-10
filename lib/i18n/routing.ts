import { DEFAULT_LOCALE, isRenderableLocale, type AppLocale } from './locales'

export const CORE_LOCALIZED_ROUTES = [
  '/',
  '/platform/',
  '/embark/',
  '/wheelhouse/',
  '/contact/',
  '/privacy/',
  '/team/',
  '/help/',
] as const

export const LOCALIZED_CONTENT_PREFIXES = [
  '/customers/',
  '/embark/for/',
  '/embark/help/',
  '/embark/guides/',
  '/platform/guides/',
  '/wheelhouse/guides/',
  '/resources/',
] as const

// Which non-English content pages are indexed is decided per article and per locale by the
// Language Hub's quality gate: lib/i18n/content-locales.ts (server-only). Everything else under
// LOCALIZED_CONTENT_PREFIXES stays noindex, follow on non-English.

export const UNLOCALIZED_PREFIXES = [
  '/api',
  '/seatrade',
  '/innovasjon-norge',
  '/harbour',
  '/start',
  '/leads',
  '/portlink+griegconnect',
  '/_next',
  '/_ds',
] as const

export function ensureTrailingSlash(pathname: string): string {
  if (!pathname || pathname === '/') return '/'
  return pathname.endsWith('/') ? pathname : `${pathname}/`
}

export function stripLocalePrefix(pathname: string): {
  locale: AppLocale
  basePath: string
  hadPrefix: boolean
} {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`
  const segments = normalized.split('/').filter(Boolean)
  if (segments.length > 0 && isRenderableLocale(segments[0]) && segments[0] !== DEFAULT_LOCALE) {
    const rest = segments.slice(1)
    const basePath = rest.length === 0 ? '/' : `/${rest.join('/')}/`
    return { locale: segments[0], basePath, hadPrefix: true }
  }
  return { locale: DEFAULT_LOCALE, basePath: ensureTrailingSlash(normalized), hadPrefix: false }
}

const CORE_ROUTE_SET = new Set<string>(CORE_LOCALIZED_ROUTES)

export function isCoreLocalizedRoute(basePath: string): boolean {
  return CORE_ROUTE_SET.has(ensureTrailingSlash(basePath))
}

export function isLocalizedContentRoute(basePath: string): boolean {
  const clean = ensureTrailingSlash(basePath)
  return LOCALIZED_CONTENT_PREFIXES.some((prefix) => clean === prefix || clean.startsWith(prefix))
}

export function isLocalizedPathSupported(basePath: string): boolean {
  return isCoreLocalizedRoute(basePath) || isLocalizedContentRoute(basePath)
}

export function localizePath(pathname: string, locale: AppLocale): string {
  const { basePath } = stripLocalePrefix(pathname)
  if (locale === DEFAULT_LOCALE || !isRenderableLocale(locale)) return basePath
  if (!isLocalizedPathSupported(basePath)) return basePath
  return basePath === '/' ? `/${locale}/` : `/${locale}${basePath}`
}

/**
 * Localises an internal href (preserving query strings and #fragments) when the destination
 * has a localised route. Leaves external URLs, bare fragments, and unlocalised routes intact.
 */
export function localizeHref(href: string, locale: AppLocale): string {
  if (!href || locale === DEFAULT_LOCALE || !isRenderableLocale(locale)) return href
  if (
    href.startsWith('#') ||
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:')
  ) {
    return href
  }
  if (!href.startsWith('/')) return href

  const hashIdx = href.indexOf('#')
  const hash = hashIdx >= 0 ? href.slice(hashIdx) : ''
  const withoutHash = hashIdx >= 0 ? href.slice(0, hashIdx) : href

  const queryIdx = withoutHash.indexOf('?')
  const query = queryIdx >= 0 ? withoutHash.slice(queryIdx) : ''
  const rawPath = queryIdx >= 0 ? withoutHash.slice(0, queryIdx) : withoutHash

  const { basePath } = stripLocalePrefix(rawPath)
  if (!isLocalizedPathSupported(basePath)) {
    return href
  }

  const targetPath = basePath === '/' ? `/${locale}/` : `/${locale}${basePath}`
  return `${targetPath}${query}${hash}`
}

/** Switches the current URL pathname to a new locale, falling back to the locale home if unsupported. */
export function switchLocalePath(currentPathname: string, targetLocale: AppLocale): string {
  const { basePath } = stripLocalePrefix(currentPathname)
  if (targetLocale === DEFAULT_LOCALE) return basePath
  if (isLocalizedPathSupported(basePath)) {
    return basePath === '/' ? `/${targetLocale}/` : `/${targetLocale}${basePath}`
  }
  return `/${targetLocale}/`
}
