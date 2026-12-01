import '../globals.css'
import HtmlDocument, { rootMetadata, rootViewport } from '@/components/HtmlDocument'

export const metadata = rootMetadata
export const viewport = rootViewport

export default function HarbourRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <HtmlDocument lang="en" dir="ltr">{children}</HtmlDocument>
}
