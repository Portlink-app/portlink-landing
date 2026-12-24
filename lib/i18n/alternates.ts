import type { Metadata } from 'next'
import { siteUrl } from '@/lib/site'
import {
  CANONICAL_LOCALES,
  DEFAULT_LOCALE,
  isPseudoLocale,
  toOgLocale,
  type AppLocale,
} from './locales'
import { indexableArticleLocales } from './content-locales'
import { ensureTrailingSlash, localizePath } from './routing'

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

/**
 * hreflang for a content page: English, every locale whose copy passed the Language Hub's quality
 * gate (reciprocal: each listed page lists the same set, itself included), and x-default English.
 * Pages without a verified translation list English only.
 */
export function contentLanguages(basePath: string): Record<string, string> {
  const cleanBase = ensureTrailingSlash(basePath)
  const languages: Record<string, string> = { [DEFAULT_LOCALE]: `${siteUrl}${cleanBase}` }
  for (const tag of indexableArticleLocales(cleanBase)) languages[tag] = `${siteUrl}/${tag}${cleanBase}`
  languages['x-default'] = `${siteUrl}${cleanBase}`
  return languages
}

export function buildContentAlternates(
  basePath: string,
  locale: AppLocale = DEFAULT_LOCALE,
): NonNullable<Metadata['alternates']> {
  const cleanBase = ensureTrailingSlash(basePath)
  const canonical = isPseudoLocale(locale) ? cleanBase : localizePath(cleanBase, locale)
  /* A locale copy the Hub has not verified renders English with noindex, and the English page does
     not list it, so hreflang from it would be one-way: it carries its canonical and nothing else. */
  if (locale !== DEFAULT_LOCALE && !isPseudoLocale(locale) && !indexableArticleLocales(cleanBase).includes(locale)) {
    return { canonical }
  }
  return { canonical, languages: contentLanguages(cleanBase) }
}

export function ogLocaleFor(locale: AppLocale = DEFAULT_LOCALE): string {
  return toOgLocale(locale)
}
