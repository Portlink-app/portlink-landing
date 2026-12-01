'use client'

import type { ReactNode } from 'react'
import { NextIntlClientProvider, type AbstractIntlMessages } from 'next-intl'

/**
 * Client-side wrapper around NextIntlClientProvider so HtmlDocument (Server Component)
 * renders without requiring next-intl's server plugin or calling headers().
 */
export default function I18nProvider({
  locale,
  messages,
  children,
}: {
  locale: string
  messages: AbstractIntlMessages
  children: ReactNode
}) {
  return (
    <NextIntlClientProvider locale={locale} messages={messages} timeZone="UTC">
      {children}
    </NextIntlClientProvider>
  )
}
