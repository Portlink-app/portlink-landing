/**
 * GET /api/seatrade/stats/, the live benchmark, no PII.
 * Cached in-process for 30 s (lib/seatrade/store.ts); safe to poll from a booth screen.
 *
 * Aggregates are floored at MIN_PUBLIC_RESPONDENTS scorecards (lib/seatrade/store.ts, audit TR-7):
 * below that the keys stay and the values are null; components/seatrade/Scorecard.tsx renders a
 * null average as "needs 5 scorecards". /seatrade/report/ applies the same floor.
 */
import { NextResponse } from 'next/server'
import { flooredPublicStats, readPublicStats } from '@/lib/seatrade/store'

export const dynamic = 'force-dynamic'

export async function GET() {
  const stats = await readPublicStats()
  if (!stats) return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '60' } })
  return NextResponse.json(flooredPublicStats(stats), {
    headers: { 'Cache-Control': 'public, max-age=30, s-maxage=30' },
  })
}
