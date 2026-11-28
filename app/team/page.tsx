/* eslint-disable @next/next/no-img-element */
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import UnifiedShell from '@/components/unified/UnifiedShell'
import Hero from '@/components/unified/Hero'
import { advisors, founders, type Member } from '@/components/sections/team-members'
import { robotsFor } from '@/lib/routes'

const title = 'Our team · Portlink'
const description =
  'The people building Portlink: co-founders David Bakke and Kris Willassen, with advisors Dann Handberg Madsen and Leo Hansen.'

/* Spread, not declared fresh. Next REPLACES openGraph and twitter rather than merging them, so
   the first version of this set only title/description/url and measurably dropped og:image,
   og:site_name and summary_large_image from this page. The defaults carry the card; only the
   headline is this page's own. */
export const metadata = {
  title,
  description,
  alternates: { canonical: '/team/' },
  robots: robotsFor('/team/'),
  openGraph: { ...ogDefaults, title, description, url: '/team/' },
  twitter: { ...twitterDefaults, title, description },
}

const ethos = [
  {
    title: 'One shared record, clear boundaries',
    body: 'Cruise lines, port agents, DMCs and independent tour operators work from the same live call and departure dates without exposing private commercial terms across company lines.',
  },
  {
    title: 'Explicit human decisions',
    body: 'A berth change, a capacity shortfall or a final disbursement variance stays visible until a person reviews and accepts it. Software prepares the facts; operators own the commitment.',
  },
  {
    title: 'Built from the quay up',
    body: 'Designed by maritime and operations builders for real port conditions: readable in daylight, dependable on a harbour connection, and clear about what is confirmed versus pending.',
  },
]

function Person({ member }: { member: Member }) {
  return (
    <li className="u-person">
      <img src={member.photo} alt={member.name} width={200} height={200} loading="lazy" />
      <h3>{member.name}</h3>
      <p className="u-person-role">{member.role}</p>
      {member.affiliation && <p className="u-person-affiliation">{member.href ? <a href={member.href} target="_blank" rel="noreferrer" className="interactive-link">{member.affiliation}</a> : member.affiliation}</p>}
      {member.bio && <p>{member.bio}</p>}
    </li>
  )
}

/* A standalone route rather than a homepage anchor: a visitor arriving from a signature, a deck or a
   business card lands on the team directly. Since fix plan step 5 it is on the new design (finding
   H6, the page David hit from the nav), on the shell and the grid contract. */
export default function TeamPage() {
  return (
    <UnifiedShell access="/#access">
      <div id="team">
        <Hero access="/#access" title="The people building Portlink." explore={{ href: '#mission', label: 'Our mission' }}
          description="Portlink is built by people who have run port calls, not by people who have read about them." />
      </div>
      <section id="people" className="u-chapter" data-tone="surface" aria-labelledby="people-title">
        <div className="unified-wrap">
          <div className="u-intro">
            <h2 id="people-title">Founders and advisors.</h2>
            <p>Operating experience from cruise deployment, port operations and maritime finance, advised by operators who have grown a logistics business of their own.</p>
          </div>
          <ul className="u-people">
            {[...founders, ...advisors].map(m => <Person key={m.name} member={m} />)}
          </ul>
        </div>
      </section>
      <section id="mission" className="u-chapter" aria-labelledby="mission-title">
        <div className="unified-wrap">
          <div className="u-intro">
            <h2 id="mission-title">One record from plan to quay.</h2>
            <p>Our mission is to connect every participant in a port call and shore operation around a shared source of operational truth, replacing scattered email threads and spreadsheets with clear ownership at every step.</p>
          </div>
          <ul className="u-pillars">
            {ethos.map(p => <li key={p.title}><h3>{p.title}</h3><p>{p.body}</p></li>)}
          </ul>
        </div>
      </section>
    </UnifiedShell>
  )
}
