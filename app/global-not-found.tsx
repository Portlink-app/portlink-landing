import './globals.css'
import type { Metadata } from 'next'
import HtmlDocument, { rootMetadata, rootViewport } from '@/components/HtmlDocument'
import NotFoundContent from '@/components/NotFoundContent'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { NOT_FOUND_PATH, robotsFor } from '@/lib/routes'

const notFoundTitle = 'Page not found · Portlink'
const notFoundDescription =
  'That address does not exist on portlink.app. Go to the home page or open Portlink Platform, Embark or Wheelhouse from here.'

/* Runs outside every layout, so it takes metadataBase and icons from rootMetadata but not the home
   page's title, description or share card: a 404 must not present itself as "/". */
export const metadata: Metadata = {
  ...rootMetadata,
  title: notFoundTitle,
  description: notFoundDescription,
  robots: robotsFor(NOT_FOUND_PATH),
  openGraph: { ...ogDefaults, title: notFoundTitle, description: notFoundDescription },
  twitter: { ...twitterDefaults, title: notFoundTitle, description: notFoundDescription },
}
export const viewport = rootViewport

export default function GlobalNotFound() {
  return (
    <HtmlDocument lang="en" dir="ltr">
      <NotFoundContent />
    </HtmlDocument>
  )
}
