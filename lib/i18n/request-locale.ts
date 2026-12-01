import { cache } from 'react'
import { createTranslator } from 'next-intl'
import { DEFAULT_LOCALE, isRenderableLocale, type AppLocale } from './locales'
import { getMessages, type MessageNamespace } from './messages'

const localeStore = cache((): { locale: AppLocale } => ({
  locale: DEFAULT_LOCALE,
}))

/**
 * Sets the active locale for the current server render via React cache().
 * Never calls headers() or cookies(), preserving static prerendering and zero Vary: Cookie.
 */
export function setActiveLocale(locale: AppLocale): void {
  localeStore().locale = isRenderableLocale(locale) ? locale : DEFAULT_LOCALE
}

export function getActiveLocale(): AppLocale {
  return localeStore().locale
}

export function getServerTranslator(namespace: MessageNamespace, locale?: AppLocale) {
  const active = locale && isRenderableLocale(locale) ? locale : getActiveLocale()
  const messages = getMessages(active)
  return createTranslator({
    locale: active,
    messages,
    namespace,
  })
}
