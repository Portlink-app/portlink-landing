import { GROUPS, QUESTION_IDS } from '@/lib/havn/questions'
import { HOT_SCORE } from '@/lib/intel/config'
import type { CompanyRow, Funnel, PersonRow } from '@/lib/intel/aggregate'
import { ctaButton, fields, paragraph, renderMessage, section } from './wrap'

/** Long questionnaires and busy days can exceed the size of an inbox preview. Keep
 * the complete text alternative and attach the report without any signed action URL. */
function renderReport(message: Parameters<typeof renderMessage>[0]) {
  const mail = renderMessage(message)
  if (Buffer.byteLength(mail.html) < 102400) return mail
  const notice = message.locale === 'nb'
    ? 'Hele rapporten ligger i den vedlagte tekstfilen.'
    : 'The full report is in the attached text file.'
  const compact = renderMessage({ ...message, content: [paragraph(notice), ...message.content.filter(block => block.action)] })
  const report = message.content.filter(block => !block.action)
    .map(block => block.text).join('\n\n')
  return {
    ...mail,
    html: compact.html,
    attachments: [{ filename: 'portlink-report.txt', contentType: 'text/plain', content: Buffer.from(report, 'utf8') }],
  }
}

export function renderHavn(who: string, answers: Map<string, string>, choices: Map<string, string[]>, sentAt: Date) {
  const stamp = sentAt.toLocaleString('nb-NO', { timeZone: 'Europe/Oslo', dateStyle: 'medium', timeStyle: 'short' })
  const count = new Set([...answers.keys(), ...choices.keys()]).size
  return renderReport({
    locale: 'nb',
    subject: `Havnesvar${who ? ` fra ${who}` : ''} (${count} av ${QUESTION_IDS.size})`,
    heading: 'Svar fra havnefolk',
    preheader: `${count} av ${QUESTION_IDS.size} spørsmål besvart i havneundersøkelsen.`,
    content: [
      paragraph(`${stamp} (Oslo)\n${who ? `Fra: ${who}\n` : ''}${count} av ${QUESTION_IDS.size} spørsmål besvart.`),
      ...GROUPS.flatMap(group => [
        section(group.title),
        ...group.questions.flatMap(q => {
          const selected = choices.get(q.id)?.join(', ')
          const value = [selected && `Valgt: ${selected}`, answers.get(q.id)].filter(Boolean).join('\n')
          return [paragraph(`${q.id.slice(1).padStart(2, '0')}. ${q.text}\n${value || 'Ikke besvart'}`)]
        }),
      ]),
    ],
    reason: 'Du mottar svar fra undersøkelsen på portlink.app/portlink+griegconnect.',
  })
}

type Company = Pick<CompanyRow, 'name' | 'domain' | 'icp' | 'visits' | 'visitors' | 'people' | 'pages' | 'score' | 'reasons'>
type Person = Pick<PersonRow, 'name' | 'email' | 'company' | 'visits'>

function companyBlocks(company: Company) {
  const pages = [...company.pages.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([page, n]) => `${page} (${n})`).join(', ')
  const people = company.people.map(p => p.name ? `${p.name} <${p.email}>` : p.email).join(', ')
  return [
    section([company.name, company.domain, company.icp && 'Target account'].filter(Boolean).join(' · ')),
    fields([
      ['Score', String(company.score)], ['Visits', `${company.visits} from ${company.visitors} visitor${company.visitors === 1 ? '' : 's'}`],
      ['Why', company.reasons.join(', ')], ['Pages', pages], ['People', people],
    ]),
  ]
}

export function renderAlert(fresh: Company[], login: string) {
  return renderReport({
    subject: fresh.length === 1 ? `Hot lead on portlink.app: ${fresh[0].name}` : `${fresh.length} hot leads on portlink.app`,
    heading: fresh.length === 1 ? 'New company to review' : 'New companies to review',
    preheader: `Website activity reached the daily alert threshold of ${HOT_SCORE} points.`,
    content: [...fresh.flatMap(companyBlocks), ctaButton(login, 'Open the leads page')],
    reason: 'You receive portlink.app lead alerts.',
  })
}

export function renderDigest(f: Funnel, companies: Company[], people: Person[], login: string) {
  const rate = (n: number) => `${n} (${f.visits ? Math.round((n / f.visits) * 100) : 0} %)`
  return renderReport({
    subject: `portlink.app last 24 h: ${companies.length} compan${companies.length === 1 ? 'y' : 'ies'}, ${f.visits} visits`,
    heading: 'Website activity in the last 24 hours',
    preheader: 'Explore visits, companies and requests on portlink.app.',
    content: [
      paragraph(`${f.visits} visits, ${companies.length} named companies and ${people.length} identified people.`),
      section('Visitor activity'),
      fields([
        ['Read to 75 %', rate(f.deepScroll)], ['Clicked a call to action', rate(f.ctaClick)],
        ['Started a form', rate(f.formStarted)], ['Sent a request', rate(f.formSent)],
        ['Clicks', Object.entries(f.ctas).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ')],
      ]),
      paragraph('Browsers report these figures. Check Resend for the exact number of requests sent.'),
      ...(companies.length ? companies.slice(0, 15).flatMap(companyBlocks) : [paragraph('No named companies.')]),
      ...(people.length ? [section('People'), paragraph(people.map(p => `${p.name ?? p.email} (${p.company ?? 'no company'}) · ${p.visits} visit(s)`).join('\n'))] : []),
      ctaButton(login, 'Open the leads page'),
    ],
    reason: 'You receive the daily visitor report for portlink.app.',
  })
}
