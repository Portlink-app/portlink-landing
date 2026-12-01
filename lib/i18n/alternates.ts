import type { Metadata } from 'next'
import { siteUrl } from '@/lib/site'
import {
  CANONICAL_LOCALES,
  DEFAULT_LOCALE,
  isPseudoLocale,
  toOgLocale,
  type AppLocale,
} from './locales'
import { ensureTrailingSlash, INDEXED_CONTENT_LOCALES, localizePath } from './routing'

export function buildCoreAlternates(
  basePath: string,
  locale: AppLocale = DEFAULT_LOCALE,
): NonNullable<Metadata['alternates']> {
  const cleanBase = ensureTrailingSlash(basePath)
  const languages: Record<string, string> = {}
  for (const tag of CANONICAL_LOCALES) {
    const localized = tag === DEFAULT_LOCALE ? cleanBase : `/${tag}${cleanBase}`
    languages[tag] = `${siteUrl}${localized}`
  }
  languages['x-default'] = `${siteUrl}${cleanBase}`

  return {
    canonical: localizePath(cleanBase, locale),
    languages,
  }
}

export function buildContentAlternates(
  basePath: string,
  locale: AppLocale = DEFAULT_LOCALE,
): NonNullable<Metadata['alternates']> {
  const cleanBase = ensureTrailingSlash(basePath)
  const languages: Record<string, string> = {}
  for (const tag of CANONICAL_LOCALES) {
    if (!INDEXED_CONTENT_LOCALES.has(tag)) continue
    const localized = tag === DEFAULT_LOCALE ? cleanBase : `/${tag}${cleanBase}`
    languages[tag] = `${siteUrl}${localized}`
  }
  languages['x-default'] = `${siteUrl}${cleanBase}`

  return {
    canonical: isPseudoLocale(locale) ? cleanBase : localizePath(cleanBase, locale),
    languages,
  }
}

export function ogLocaleFor(locale: AppLocale = DEFAULT_LOCALE): string {
  return toOgLocale(locale)
}
