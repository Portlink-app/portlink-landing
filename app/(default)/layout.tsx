import '../globals.css'
import HtmlDocument, { rootMetadata, rootViewport } from '@/components/HtmlDocument'
import { DEFAULT_LOCALE } from '@/lib/i18n/locales'
import { setActiveLocale } from '@/lib/i18n/request-locale'

export const metadata = rootMetadata
export const viewport = rootViewport

export default function DefaultRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  setActiveLocale(DEFAULT_LOCALE)
  return <HtmlDocument lang={DEFAULT_LOCALE} dir="ltr">{children}</HtmlDocument>
}
