'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { Check, ChevronDown, Globe } from 'lucide-react'
import { getLocaleMeta, PUBLIC_LOCALES, type LocaleMeta } from '@/lib/i18n/locales'
import { setLocaleCookieClient } from '@/lib/i18n/cookie'
import { switchLocalePath } from '@/lib/i18n/routing'
import { isImeComposing, matchesMultiScriptQuery } from '@/lib/i18n/search'
import { saveLocalePreference } from '@/lib/acquisition-preferences'
import './i18n.css'

export interface LanguagePickerProps {
  variant?: 'header' | 'footer' | 'mobile'
  onSelect?: () => void
}

export default function LanguagePicker({ variant = 'header', onSelect }: LanguagePickerProps) {
  const locale = useLocale()
  const t = useTranslations('common')
  const pathname = usePathname() || '/'
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listId = useId()
  const optionId = (tag: string) => `${listId}-opt-${tag}`
  // The footer list is real links in the server HTML, so crawlers and no-JS visitors reach every locale.
  const staticList = variant === 'footer'

  const currentMeta = useMemo(() => getLocaleMeta(locale), [locale])

  const filtered = useMemo(() => {
    if (!query.trim()) return PUBLIC_LOCALES
    return PUBLIC_LOCALES.filter((item) =>
      matchesMultiScriptQuery(`${item.nativeName} ${item.englishName} ${item.tag}`, query, locale),
    )
  }, [query, locale])

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => {
      inputRef.current?.focus()
    }, 0)
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
        setQuery('')
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isImeComposing(event)) {
        setOpen(false)
        setQuery('')
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  function chooseLocale(item: LocaleMeta) {
    setOpen(false)
    setQuery('')
    setLocaleCookieClient(item.tag)
    saveLocalePreference(item.tag, () => window.localStorage)
    onSelect?.()
    const target = switchLocalePath(pathname, item.tag)
    const search = typeof window !== 'undefined' ? window.location.search : ''
    const hash = typeof window !== 'undefined' ? window.location.hash : ''
    window.location.assign(`${target}${search}${hash}`)
  }

  function moveActive(next: number) {
    setActiveIndex(next)
    const item = filtered[next]
    if (item) document.getElementById(optionId(item.tag))?.scrollIntoView({ block: 'nearest' })
  }

  function handleSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (isImeComposing(event)) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      moveActive(filtered.length === 0 ? 0 : (activeIndex + 1) % filtered.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      moveActive(filtered.length === 0 ? 0 : (activeIndex - 1 + filtered.length) % filtered.length)
    } else if (event.key === 'Home' && filtered.length > 0) {
      event.preventDefault()
      moveActive(0)
    } else if (event.key === 'End' && filtered.length > 0) {
      event.preventDefault()
      moveActive(filtered.length - 1)
    } else if (event.key === 'Enter' && filtered[activeIndex]) {
      event.preventDefault()
      chooseLocale(filtered[activeIndex])
    }
  }

  const labelText = variant === 'header' ? currentMeta.tag : currentMeta.nativeName

  return (
    <div
      ref={rootRef}
      className={`pl-lang-picker pl-lang-picker--${variant}`}
      onBlur={(event) => {
        // Tabbing out closes the list; a null relatedTarget (a click on an option in Safari) must not.
        const next = event.relatedTarget as Node | null
        if (open && next && !rootRef.current?.contains(next)) {
          setOpen(false)
          setQuery('')
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className="pl-lang-trigger"
        aria-label={`${labelText} (${t('languagePickerLabel')}: ${currentMeta.nativeName})`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => {
          setOpen((prev) => !prev)
          setActiveIndex(0)
        }}
      >
        <Globe size={15} aria-hidden="true" />
        <span className={variant === 'header' ? 'pl-lang-code' : undefined}>{labelText}</span>
        <ChevronDown size={14} className="pl-lang-chevron" aria-hidden="true" data-split-icon="" />
      </button>

      {staticList && (
        <noscript>
          <style>{'.pl-lang-picker--footer .pl-lang-popover[hidden] { display: block; position: static; width: auto; max-width: none; margin-top: 8px; } .pl-lang-picker--footer .pl-lang-trigger, .pl-lang-picker--footer .pl-lang-search-wrap { display: none; }'}</style>
        </noscript>
      )}
      {(open || staticList) && (
        <div className="pl-lang-popover" data-lenis-prevent="" hidden={!open}>
          <div className="pl-lang-search-wrap">
            <input
              ref={inputRef}
              type="search"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={open}
              aria-controls={listId}
              aria-activedescendant={open && filtered[activeIndex] ? optionId(filtered[activeIndex].tag) : undefined}
              aria-label={t('languageSearchPlaceholder')}
              placeholder={t('languageSearchPlaceholder')}
              className="pl-lang-search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setActiveIndex(0)
              }}
              onKeyDown={handleSearchKeyDown}
            />
          </div>
          {/* The footer list is server-rendered for crawlers and no-JS visitors: plain links until the popover
              opens (open is false on the server and on the first client render, so hydration matches). */}
          <ul id={listId} role={staticList && !open ? undefined : 'listbox'} aria-label={t('languagePickerLabel')} className="pl-lang-list">
            {filtered.length === 0 ? (
              <li className="pl-lang-empty">{t('languageNoResults')}</li>
            ) : (
              filtered.map((item, idx) => {
                const selected = item.tag === locale
                const body = (
                  <>
                    <span className="pl-lang-option-names">
                      <span className="pl-lang-native" lang={item.tag} dir={item.dir}>
                        {item.nativeName}
                      </span>
                      <span className="pl-lang-english">{item.englishName}</span>
                    </span>
                    {selected && <Check size={14} className="pl-lang-check" aria-hidden="true" />}
                  </>
                )
                return (
                  <li key={item.tag} role="presentation">
                    {staticList ? (
                      <a
                        id={optionId(item.tag)}
                        href={switchLocalePath(pathname, item.tag)}
                        hrefLang={item.tag}
                        role={open ? 'option' : undefined}
                        aria-selected={open ? selected : undefined}
                        aria-current={selected ? 'true' : undefined}
                        data-active={idx === activeIndex ? 'true' : undefined}
                        className="pl-lang-option"
                        tabIndex={open ? -1 : undefined}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={(event) => {
                          event.preventDefault()
                          chooseLocale(item)
                        }}
                      >
                        {body}
                      </a>
                    ) : (
                      <button
                        id={optionId(item.tag)}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        data-active={idx === activeIndex ? 'true' : undefined}
                        className="pl-lang-option"
                        tabIndex={-1}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => chooseLocale(item)}
                      >
                        {body}
                      </button>
                    )}
                  </li>
                )
              })
            )}
          </ul>
        </div>
      )}
    </div>
  )
}
