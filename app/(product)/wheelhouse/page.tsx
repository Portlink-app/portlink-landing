import type { Metadata } from 'next'
import WheelhousePage from '@/components/unified/WheelhousePage'
import { robotsFor } from '@/lib/routes'
export const metadata: Metadata = { title: 'Wheelhouse by Portlink | Tasks in context', description: 'Connect maritime tasks to port calls, voyages and commercial records.', alternates: { canonical: '/wheelhouse/' }, robots: robotsFor('/wheelhouse/') }
export default WheelhousePage
