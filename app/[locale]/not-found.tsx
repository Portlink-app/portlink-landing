import type { Metadata } from 'next'
import NotFoundContent from '@/components/NotFoundContent'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { NOT_FOUND_PATH, robotsFor } from '@/lib/routes'

const notFoundTitle = 'Page not found · Portlink'
const notFoundDescription =
  'That address does not exist on portlink.app. Go to the home page or open Portlink Platform, Embark or Wheelhouse from here.'

/* openGraph and twitter are set here so the 404 does not inherit the layout's card for "/". */
export const metadata: Metadata = {
  title: notFoundTitle,
  description: notFoundDescription,
  robots: robotsFor(NOT_FOUND_PATH),
  openGraph: { ...ogDefaults, title: notFoundTitle, description: notFoundDescription },
  twitter: { ...twitterDefaults, title: notFoundTitle, description: notFoundDescription },
}

export default function NotFound() {
  return <NotFoundContent />
}
