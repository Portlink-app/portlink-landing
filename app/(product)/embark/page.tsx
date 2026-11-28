import type { Metadata } from 'next'
import EmbarkPage from '@/components/unified/EmbarkPage'
import { robotsFor } from '@/lib/routes'
export const metadata: Metadata = { title: 'Embark by Portlink | Bookings meet the quay.', description: 'Connect direct bookings and the people running each departure.', alternates: { canonical: '/embark/' }, robots: robotsFor('/embark/') }
export default EmbarkPage
