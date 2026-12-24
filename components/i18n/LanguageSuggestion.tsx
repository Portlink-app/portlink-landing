'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import {
  DEFAULT_LOCALE,
  getLocaleMeta,
  isCanonicalLocale,
  resolveLocaleAlias,
  type LocaleMeta,
} from '@/lib/i18n/locales'
import { readLocaleCookieClient, setLocaleCookieClient } from '@/lib/i18n/cookie'
import { switchLocalePath } from '@/lib/i18n/routing'
import { saveLocalePreference } from '@/lib/acquisition-preferences'
import './i18n.css'

export default function LanguageSuggestion() {
  const locale = useLocale()
  const t = useTranslations('common')
  const pathname = usePathname() || '/'
  const [suggested, setSuggested] = useState<LocaleMeta | null>(null)

  useEffect(() => {
    if (locale !== DEFAULT_LOCALE) return
    if (readLocaleCookieClient()) return
    const candidates =
      Array.isArray(navigator.languages) && navigator.languages.length > 0
        ? navigator.languages
        : navigator.language
          ? [navigator.language]
          : []
    for (const candidate of candidates) {
      const resolved = resolveLocaleAlias(candidate)
      if (!resolved) continue
      if (resolved === DEFAULT_LOCALE) return
      if (isCanonicalLocale(resolved)) {
        const meta = getLocaleMeta(resolved)
        if (!meta.isPseudo) {
          // Defer state update to next microtask to satisfy React lint rules cleanly.
          queueMicrotask(() => setSuggested(meta))
        }
        return
      }
    }
  }, [locale])

  if (!suggested) return null

  function handleSwitch() {
    if (!suggested) return
    setLocaleCookieClient(suggested.tag)
    saveLocalePreference(suggested.tag, () => window.localStorage)
    const target = switchLocalePath(pathname, suggested.tag)
    window.location.assign(`${target}${window.location.search}${window.location.hash}`)
  }

  // "Stay in English" is a locale choice like any other: the same one-year cookie, with value en.
  function handleDismiss() {
    setLocaleCookieClient(DEFAULT_LOCALE)
    saveLocalePreference(DEFAULT_LOCALE, () => window.localStorage)
    setSuggested(null)
  }

  return (
    <aside className="pl-lang-suggest" aria-label={t('languagePickerLabel')}>
      <div className="pl-lang-suggest-inner">
        <span>{t('languageSuggestionPrompt', { language: suggested.nativeName })}</span>
        <div className="pl-lang-suggest-actions">
          <button type="button" className="pl-lang-suggest-btn" onClick={handleSwitch}>
            {t('languageSuggestionSwitch', { language: suggested.nativeName })}
          </button>
          <button type="button" className="pl-lang-suggest-dismiss" onClick={handleDismiss}>
            {t('languageSuggestionDismiss')}
          </button>
        </div>
      </div>
    </aside>
  )
}
