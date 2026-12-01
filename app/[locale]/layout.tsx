import '../globals.css'
import HtmlDocument, { rootMetadata, rootViewport } from '@/components/HtmlDocument'
import {
  DEFAULT_LOCALE,
  getLocaleDir,
  isRenderableLocale,
  NON_DEFAULT_LOCALES,
  PSEUDO_LOCALES,
} from '@/lib/i18n/locales'
import { setActiveLocale } from '@/lib/i18n/request-locale'

export const dynamicParams = true
export const metadata = rootMetadata
export const viewport = rootViewport

export function generateStaticParams() {
  return [...NON_DEFAULT_LOCALES, ...PSEUDO_LOCALES].map((locale) => ({ locale }))
}

export default async function LocaleRootLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const valid = isRenderableLocale(locale) && locale !== DEFAULT_LOCALE
  const resolvedLocale = valid ? locale : DEFAULT_LOCALE
  setActiveLocale(resolvedLocale)
  return (
    <HtmlDocument lang={resolvedLocale} dir={getLocaleDir(resolvedLocale)}>
      {children}
    </HtmlDocument>
  )
}
