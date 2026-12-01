import './globals.css'
import type { Metadata } from 'next'
import HtmlDocument, { rootMetadata, rootViewport } from '@/components/HtmlDocument'
import NotFoundContent from '@/components/NotFoundContent'
import { NOT_FOUND_PATH, robotsFor } from '@/lib/routes'

export const metadata: Metadata = {
  ...rootMetadata,
  title: 'Page not found · Portlink',
  robots: robotsFor(NOT_FOUND_PATH),
}
export const viewport = rootViewport

export default function GlobalNotFound() {
  return (
    <HtmlDocument lang="en" dir="ltr">
      <NotFoundContent />
    </HtmlDocument>
  )
}
