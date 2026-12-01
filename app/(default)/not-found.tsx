import type { Metadata } from 'next'
import NotFoundContent from '@/components/NotFoundContent'
import { NOT_FOUND_PATH, robotsFor } from '@/lib/routes'

export const metadata: Metadata = {
  title: 'Page not found · Portlink',
  robots: robotsFor(NOT_FOUND_PATH),
}

export default function NotFound() {
  return <NotFoundContent />
}
