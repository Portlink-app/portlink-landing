import type { Metadata } from 'next'
import PlatformPage from '@/components/unified/PlatformPage'
import { robotsFor } from '@/lib/routes'
export const metadata: Metadata = { title: 'Portlink Platform | One call. Shared context.', description: 'Coordinate port-call planning and operations from a shared record.', alternates: { canonical: '/platform/' }, robots: robotsFor('/portlink/') }
export default PlatformPage
