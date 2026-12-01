/* eslint-disable @next/next/no-img-element */
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import UnifiedShell from '@/components/unified/UnifiedShell'
import Hero from '@/components/unified/Hero'
import { advisors, founders, type Member } from '@/components/sections/team-members'
import { robotsFor } from '@/lib/routes'
import { buildCoreAlternates, ogLocaleFor } from '@/lib/i18n/alternates'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'

const enMeta = getServerTranslator('meta', 'en')
const title = enMeta('teamTitle')
const description = enMeta('teamDescription')

export const metadata = {
  title,
  description,
  alternates: buildCoreAlternates('/team/', 'en'),
  robots: robotsFor('/team/'),
  openGraph: { ...ogDefaults, locale: ogLocaleFor('en'), title, description, url: '/team/' },
  twitter: { ...twitterDefaults, title, description },
}

function Person({ member, roleText }: { member: Member; roleText: string }) {
  return (
    <li className="u-person">
      <img src={member.photo} alt={member.name} width={200} height={200} loading="lazy" />
      <h3>{member.name}</h3>
      <p className="u-person-role">{roleText}</p>
      {member.affiliation && (
        <p className="u-person-affiliation">
          {member.href ? (
            <a href={member.href} target="_blank" rel="noreferrer" className="interactive-link">
              {member.affiliation}
            </a>
          ) : (
            member.affiliation
          )}
        </p>
      )}
      {member.bio && <p>{member.bio}</p>}
    </li>
  )
}

export default function TeamPage() {
  const locale = getActiveLocale()
  const t = getServerTranslator('company', locale)
  const accessHref = localizeHref('/#access', locale)

  const roleLabel = (role: string) => {
    if (role === 'Co-Founder') return t('roleCoFounder')
    if (role === 'Co-Owner & Advisor') return t('roleCoOwnerAdvisor')
    if (role === 'Advisor') return t('roleAdvisor')
    return role
  }

  const ethos = [
    { title: t('ethos1Title'), body: t('ethos1Body') },
    { title: t('ethos2Title'), body: t('ethos2Body') },
    { title: t('ethos3Title'), body: t('ethos3Body') },
  ]

  return (
    <UnifiedShell access={accessHref}>
      <div id="team">
        <Hero
          access={accessHref}
          title={t('teamHeroTitle')}
          explore={{ href: '#mission', label: t('teamHeroExplore') }}
          description={t('teamHeroDesc')}
        />
      </div>
      <section id="people" className="u-chapter" data-tone="surface" aria-labelledby="people-title">
        <div className="unified-wrap">
          <div className="u-intro">
            <h2 id="people-title">{t('teamPeopleTitle')}</h2>
            <p>{t('teamPeopleLead')}</p>
          </div>
          <ul className="u-people">
            {[...founders, ...advisors].map((m) => (
              <Person key={m.name} member={m} roleText={roleLabel(m.role)} />
            ))}
          </ul>
        </div>
      </section>
      <section id="mission" className="u-chapter" aria-labelledby="mission-title">
        <div className="unified-wrap">
          <div className="u-intro">
            <h2 id="mission-title">{t('teamMissionTitle')}</h2>
            <p>{t('teamMissionLead')}</p>
          </div>
          <ul className="u-pillars">
            {ethos.map((p) => (
              <li key={p.title}>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </UnifiedShell>
  )
}
