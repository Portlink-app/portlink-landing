/**
 * GET /api/seatrade/export/, mails the full lead list as CSV to ADMIN_EMAIL.
 *
 * Requires an admin cookie and throttles requests to one export per 10 minutes.
 */
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { ADMIN_COOKIE } from '@/lib/intel/config'
import { isAdminCookie } from '@/lib/intel/token'
import { ADMIN_EMAIL, EXPORT_MIN_INTERVAL_MS, FROM } from '@/lib/seatrade/config'
import { renderExport } from '@/lib/seatrade/emails'
import { computeStats, getMeta, leadsToCsv, listLeads, setMeta } from '@/lib/seatrade/store'

export const dynamic = 'force-dynamic'

export async function GET() {
  const jar = await cookies()
  if (!isAdminCookie(jar.get(ADMIN_COOKIE)?.value)) {
    return new NextResponse('Not found', { status: 404 })
  }
  const last = await getMeta('last-export')
  const since = last ? Date.now() - Date.parse(last) : Infinity
  if (since < EXPORT_MIN_INTERVAL_MS) {
    const retryIn = Math.ceil((EXPORT_MIN_INTERVAL_MS - since) / 1000)
    return NextResponse.json(
      { ok: false, error: `An export was sent less than 10 minutes ago. Try again in ${retryIn} s.` },
      { status: 429, headers: { 'Retry-After': String(retryIn) } },
    )
  }

  const leads = await listLeads()
  const stats = computeStats(leads)
  const csv = leadsToCsv(leads)
  const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ')

  const resend = new Resend(process.env.RESEND_API_KEY)
  const res = await resend.emails.send({
    from: FROM,
    to: ADMIN_EMAIL,
    ...renderExport(leads.length, stats, stamp),
    attachments: [{ filename: `seatrade-leads-${stamp.slice(0, 10)}.csv`, content: Buffer.from(csv, 'utf8'), contentType: 'text/csv' }],
  })

  if (res.error) {
    console.error('[seatrade] export send failed', res.error)
    return NextResponse.json({ ok: false, error: 'Could not send the export.' }, { status: 502 })
  }

  await setMeta('last-export', new Date().toISOString())
  return NextResponse.json({ ok: true, leads: leads.length, sentTo: ADMIN_EMAIL.replace(/^(.).*(@.*)$/, '$1…$2') })
}
