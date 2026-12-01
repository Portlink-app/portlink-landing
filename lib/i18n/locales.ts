import registry from '@/vendor/portlink-l10n/locales.json'

export type LocaleDir = 'ltr' | 'rtl'

export interface LocaleMeta {
  tag: string
  englishName: string
  nativeName: string
  script: string
  dir: LocaleDir
  pluralCategories: readonly string[]
  disableUppercase?: boolean
  zeroLetterSpacing?: boolean
  lineHeightMin?: number
  isPseudo?: boolean
}

export const DEFAULT_LOCALE = 'en' as const

export const CANONICAL_LOCALES = registry.locales.map((l) => l.tag) as readonly string[]
export const NON_DEFAULT_LOCALES = CANONICAL_LOCALES.filter((tag) => tag !== DEFAULT_LOCALE)
export const PSEUDO_LOCALES = (registry.pseudoLocales ?? []).map((l) => l.tag) as readonly string[]
export const ALL_RENDERABLE_LOCALES = [...CANONICAL_LOCALES, ...PSEUDO_LOCALES] as const

export type AppLocale = string

export const EXCLUDED_LOCALES: ReadonlySet<string> = new Set(registry.excludedLocales ?? [])
export const LOCALE_ALIASES: Readonly<Record<string, string>> = registry.aliases ?? {}

export const LOCALE_META: readonly LocaleMeta[] = [
  ...registry.locales.map((l) => ({
    tag: l.tag,
    englishName: l.englishName,
    nativeName: l.nativeName,
    script: l.script,
    dir: (l.dir === 'rtl' ? 'rtl' : 'ltr') as LocaleDir,
    pluralCategories: l.pluralCategories,
    disableUppercase: l.disableUppercase,
    zeroLetterSpacing: l.zeroLetterSpacing,
    lineHeightMin: l.lineHeightMin,
    isPseudo: false,
  })),
  ...(registry.pseudoLocales ?? []).map((p) => ({
    tag: p.tag,
    englishName: p.name,
    nativeName: p.nativeName,
    script: p.script,
    dir: (p.dir === 'rtl' ? 'rtl' : 'ltr') as LocaleDir,
    pluralCategories: p.pluralCategories,
    disableUppercase: p.dir === 'rtl',
    zeroLetterSpacing: p.dir === 'rtl',
    lineHeightMin: p.dir === 'rtl' ? 1.65 : 1.45,
    isPseudo: true,
  })),
]

export const PUBLIC_LOCALES: readonly LocaleMeta[] = LOCALE_META.filter((l) => !l.isPseudo)

const META_BY_TAG = new Map<string, LocaleMeta>(LOCALE_META.map((m) => [m.tag, m]))
const CANONICAL_SET = new Set<string>(CANONICAL_LOCALES)
const PSEUDO_SET = new Set<string>(PSEUDO_LOCALES)

export function isCanonicalLocale(tag: string): boolean {
  return CANONICAL_SET.has(tag)
}

export function isPseudoLocale(tag: string): boolean {
  return PSEUDO_SET.has(tag)
}

export function isRenderableLocale(tag: string): boolean {
  return META_BY_TAG.has(tag)
}

export function resolveLocaleAlias(input: string | null | undefined): AppLocale | null {
  if (typeof input !== 'string' || !input.trim()) return null
  const cleaned = input.trim().replace(/_/g, '-')
  const lower = cleaned.toLowerCase()

  for (const meta of LOCALE_META) {
    if (meta.tag.toLowerCase() === lower) return meta.tag
  }
  for (const [alias, target] of Object.entries(LOCALE_ALIASES)) {
    if (alias.toLowerCase() === lower) return target
  }

  const primary = lower.split('-')[0]
  if (!primary || EXCLUDED_LOCALES.has(primary)) return null

  for (const [alias, target] of Object.entries(LOCALE_ALIASES)) {
    if (alias.toLowerCase() === primary) return target
  }
  for (const meta of LOCALE_META) {
    if (!meta.isPseudo && meta.tag.toLowerCase() === primary) return meta.tag
  }
  return null
}

/** Strict alias resolution for URL path segments (only exact aliases or case variants, never broad primary fallback on arbitrary slugs). */
export function resolveUrlLocaleSegment(segment: string): { canonical: AppLocale; needsRedirect: boolean } | null {
  if (!segment) return null
  const lower = segment.toLowerCase()
  if (lower === DEFAULT_LOCALE) {
    return { canonical: DEFAULT_LOCALE, needsRedirect: true }
  }
  for (const meta of LOCALE_META) {
    if (meta.tag.toLowerCase() === lower) {
      return { canonical: meta.tag, needsRedirect: meta.tag !== segment }
    }
  }
  for (const [alias, target] of Object.entries(LOCALE_ALIASES)) {
    if (alias.toLowerCase() === lower) {
      return { canonical: target, needsRedirect: true }
    }
  }
  return null
}

export function getLocaleMeta(tag: string): LocaleMeta {
  return META_BY_TAG.get(tag) ?? META_BY_TAG.get(DEFAULT_LOCALE)!
}

export function getLocaleDir(tag: string): LocaleDir {
  return getLocaleMeta(tag).dir
}

export function isRtlLocale(tag: string): boolean {
  return getLocaleDir(tag) === 'rtl'
}

/** Scripts where per-codepoint <span> splitting breaks cursive joining or ligature shaping. */
export function isShapedScriptLocale(tag: string): boolean {
  const script = getLocaleMeta(tag).script
  return script === 'Arab' || script === 'Deva'
}

const OG_LOCALE_MAP: Record<string, string> = {
  en: 'en_GB',
  nb: 'nb_NO',
  sv: 'sv_SE',
  da: 'da_DK',
  is: 'is_IS',
  fi: 'fi_FI',
  de: 'de_DE',
  fr: 'fr_FR',
  es: 'es_ES',
  it: 'it_IT',
  pt: 'pt_PT',
  nl: 'nl_NL',
  el: 'el_GR',
  pl: 'pl_PL',
  hr: 'hr_HR',
  tr: 'tr_TR',
  uk: 'uk_UA',
  ar: 'ar_AE',
  'zh-Hans': 'zh_CN',
  'zh-Hant': 'zh_TW',
  ja: 'ja_JP',
  ko: 'ko_KR',
  hi: 'hi_IN',
  id: 'id_ID',
  fil: 'tl_PH',
  'en-XA': 'en_GB',
  'ar-XB': 'ar_AE',
}

export function toOgLocale(tag: string): string {
  return OG_LOCALE_MAP[tag] ?? 'en_GB'
}
