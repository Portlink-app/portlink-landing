import Link from 'next/link'
import SeatradeShell from '@/components/seatrade/Shell'
import { DRAW, EVENT, PRIZE_NAME, REFERRAL_CAP, SAME_DOMAIN_CAP } from '@/lib/seatrade/config'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'

const title = 'Draw terms · Seatrade Med · Portlink'
const description = `Archived terms of the Portlink Seatrade Cruise Med 2026 draw for ${PRIZE_NAME}. The draw closed on ${DRAW.closesLabel}.`

/* The draw closed 17.10.2026; the terms stay reachable for entrants (noindex via lib/routes.ts), with
   their own share card rather than the inherited home card. */
export const metadata = {
  robots: robotsFor('/seatrade/terms/'),
  alternates: { canonical: 'https://portlink.app/seatrade/terms/' },
  title,
  description,
  openGraph: { ...ogDefaults, title, description, url: 'https://portlink.app/seatrade/terms/' },
  twitter: { ...twitterDefaults, title, description },
}

const h: React.CSSProperties = { fontSize: '1.05rem', fontWeight: 700, margin: 'var(--pl-space-6) 0 6px' }
const p: React.CSSProperties = { margin: '0 0 10px', color: 'var(--text-secondary)', lineHeight: 1.65, fontSize: 'var(--pl-text-14)' }

/** Plain-language terms. Reviewed by Portlink AS before publication; one place to edit. */
export default function TermsPage() {
  return (
    <SeatradeShell>
      <p style={{ fontSize: 'var(--ds-text-xs)', color: 'var(--text-muted)', fontWeight: 600, margin: '0 0 8px' }}>Draw terms (archived)</p>
      <h1 style={{ fontSize: 'clamp(1.6rem, 6vw, 2.2rem)', fontWeight: 700, lineHeight: 1.15, margin: '0 0 var(--ds-gap-4)' }}>The Portlink draw at {EVENT.name}</h1>
      <p style={{ ...p, padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 'var(--ds-radius-md)', background: 'var(--surface-plain)' }} role="note">
        <strong style={{ color: 'var(--text-primary)' }}>Archived.</strong> Entries closed on {DRAW.closesLabel}; the draw was scheduled for {DRAW.drawLabel}. These terms are kept for the people who entered; the port call friction score itself stays open.
      </p>
      <p style={p}>Short version: entrants scored their port calls, confirmed their work email, invited colleagues, and could win {PRIZE_NAME}. The details, in plain language:</p>

      <h2 style={h}>Who runs it</h2>
      <p style={p}>Portlink AS, Oslo, Norway (&ldquo;Portlink&rdquo;). Questions: reply to any email from pilot@portlink.app.</p>

      <h2 style={h}>Who can enter</h2>
      <p style={p}>People aged 18 or over who work in the cruise and maritime industry: cruise lines, port agents, ports and terminals, tour operators and destination management companies, and other industry roles. You enter with your work email address at your employer&rsquo;s domain. Free-mail and temporary addresses are not accepted. Portlink employees and their families cannot enter. No purchase is necessary.</p>

      <h2 style={h}>How to enter, and how entries are counted</h2>
      <p style={p}>Complete the port call friction score at portlink.app/seatrade, agree to receive the Portlink newsletter, and confirm your email through the link we send you. The newsletter subscription is a condition of entry and is stated before the questions begin; you can unsubscribe at any time and your entry stays. A confirmed sign-up is one entry. Every person who signs up through your invitation link and confirms their own work email adds one entry for you, up to {REFERRAL_CAP} such entries; at most {SAME_DOMAIN_CAP} of them may come from your own email domain. Each person counts once, for whoever invited them first. One sign-up per person; duplicate or automated sign-ups, aliases and addresses that do not belong to the person entering are removed.</p>

      <h2 style={h}>Dates</h2>
      <p style={p}>Entries close {DRAW.closesLabel}. The draw takes place on {DRAW.drawLabel}.</p>

      <h2 style={h}>The draw and the prize</h2>
      <p style={p}>One winner is drawn at random, with each entry an equal chance, from all eligible entries. Portlink checks that the winner meets the eligibility rules before the prize is confirmed. The prize is {PRIZE_NAME}; Portlink may substitute a prize of equal or greater value if the announced prize is unavailable. There is no cash alternative. The prize is not transferable. Any tax due on the prize is the winner&rsquo;s responsibility.</p>

      <h2 style={h}>Winner notification</h2>
      <p style={p}>The winner is notified by email within three days of the draw and must reply within seven days with a delivery address. If they do not, or are found ineligible, a new winner is drawn. The winner&rsquo;s first name and company may be announced by Portlink, with their agreement.</p>

      <h2 style={h}>Your data</h2>
      <p style={p}>Your name, work email, company and answers are used to run the draw, to send you your scorecard and the Portlink newsletter, which has no end date and which you can leave in one click, and, in anonymous aggregate, for the live benchmark. If you write an answer to either of the two open questions we show after your entry is in, that text is kept with your entry and read by Portlink; both are optional and leaving them blank changes nothing. Unsubscribing from emails does not withdraw your entry; reply to any email to withdraw or to have your data deleted. Data is stored on Netlify (EU/US) and emails are sent through Resend (EU region). Portlink&rsquo;s privacy contact: reply to pilot@portlink.app.</p>

      <h2 style={h}>The rest</h2>
      <p style={p}>The draw is not sponsored, endorsed or administered by the organisers of {EVENT.name}, by Apple, or by any other third party. Portlink may cancel or amend the draw if it cannot be run as planned. Norwegian law applies. By entering you accept these terms.</p>

      <p style={{ ...p, marginTop: 'var(--pl-space-6)' }}><Link href="/seatrade/" className="interactive-link" style={{ fontWeight: 600 }}>Score your port calls</Link></p>
    </SeatradeShell>
  )
}
