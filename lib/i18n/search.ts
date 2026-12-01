const CJK_RE = /[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF]/
const COMBINING_MARKS_RE = /[\u0300-\u036f\u064B-\u065F\u0670]/g
const INVISIBLE_RE = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g

/**
 * Normalises text across Latin, Greek, Cyrillic, Arabic, Turkish, Devanagari and CJK scripts
 * for client-side search without altering display copy.
 */
export function normalizeSearchText(text: string, locale = 'en'): string {
  if (!text) return ''
  const lowered = locale.startsWith('tr') ? text.toLocaleLowerCase('tr') : text.toLocaleLowerCase()
  const cleaned = lowered
    .replace(INVISIBLE_RE, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0640/g, '')

  // Preserve Hangul syllable composition while folding Latin/Greek/Arabic diacritics.
  const folded = CJK_RE.test(cleaned)
    ? cleaned.normalize('NFC').replace(COMBINING_MARKS_RE, '')
    : cleaned.normalize('NFKD').replace(COMBINING_MARKS_RE, '')

  return folded.replace(/\s+/g, ' ').trim()
}

export function matchesMultiScriptQuery(haystack: string, rawQuery: string, locale = 'en'): boolean {
  const q = normalizeSearchText(rawQuery, locale)
  if (!q) return true
  const h = normalizeSearchText(haystack, locale)
  if (!h) return false

  const tokens = q.split(' ').filter(Boolean)
  if (tokens.every((token) => h.includes(token))) return true

  const compactQ = q.replace(/[\s\-_/]+/g, '')
  if (CJK_RE.test(q) || compactQ.length >= 4) {
    const compactH = h.replace(/[\s\-_/]+/g, '')
    if (compactH.includes(compactQ)) return true
  }

  return false
}

export function isImeComposing(event: {
  isComposing?: boolean
  nativeEvent?: { isComposing?: boolean }
  keyCode?: number
}): boolean {
  return Boolean(event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229)
}

export function compareLocalized(a: string, b: string, locale = 'en'): number {
  try {
    return new Intl.Collator(locale, { sensitivity: 'base', numeric: true }).compare(a, b)
  } catch {
    return new Intl.Collator('en', { sensitivity: 'base', numeric: true }).compare(a, b)
  }
}
