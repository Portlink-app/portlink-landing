/* eslint-disable @next/next/no-html-link-for-pages */
/**
 * The six topic pages (/portlink/<topic>/ and /embark/<topic>/) on the new design (fix plan step 5,
 * findings H9 to H14 and F5). A topic page is the product page's own chapter for that job, framed
 * by a hero and one task: the copy, captures and samples come from PlatformChapters and
 * EmbarkChapters, so a topic page and its product page can never disagree. Legacy anchors on the
 * product pages (#voyage-ais, #gangway-signoff, #pda-fda, #live-record; #dispatch, #quay-checkin,
 * #paid-before, #cruise-bridge) stay linked from the topic index.
 */
import Link from 'next/link'
import type { ComponentType } from 'react'
import InlineBrandBar from '@/components/brand/InlineBrandBar'
import ProductSurface from '@/components/product/ProductSurface'
import AccessSection from '@/components/sections/AccessSection'
import { topics } from '@/components/acquisition/journey-content'
import { getTopicMedia, resolveEditorialPhoto } from '@/lib/editorial-media'
import type { AcquisitionProduct } from '@/lib/acquisition-preferences'
import EditorialImage from './EditorialImage'
import { BookingsChapter, DispatchChapter, QuayCheckinChapter } from './EmbarkChapters'
import Hero from './Hero'
import { FinanceChapter, MemoryChapter, PlanningChapter } from './PlatformChapters'
import TopicTask from './TopicTask'
import UnifiedShell from './UnifiedShell'

type Chapter = { id: string; Section: ComponentType<{ bar?: boolean; base?: string }>; hasSurfaceTone: boolean }
const CHAPTERS: Record<string, Chapter> = {
  planning: { id: 'planning', Section: PlanningChapter, hasSurfaceTone: false },
  coordination: { id: 'memory', Section: MemoryChapter, hasSurfaceTone: false },
  accounts: { id: 'finance', Section: FinanceChapter, hasSurfaceTone: true },
  departures: { id: 'dispatch', Section: DispatchChapter, hasSurfaceTone: false },
  capacity: { id: 'quay-checkin', Section: QuayCheckinChapter, hasSurfaceTone: true },
  bookings: { id: 'bookings', Section: BookingsChapter, hasSurfaceTone: true },
}

const PRODUCT = {
  platform: {
    name: 'Platform', slug: 'portlink', home: '/platform/', start: '/start/?product=platform&audience=cruise',
    placeholder: 'Nordkyst Cruise Line',
    /* Literal hrefs on purpose: wiring-snapshot reads href="..." attributes, not values in an array. */
    anchors: <><a href="/portlink/#live-record" className="interactive-link">the shared workspace</a>, <a href="/portlink/#voyage-ais" className="interactive-link">voyage planning</a>, <a href="/portlink/#gangway-signoff" className="interactive-link">the signed departure report</a>, <a href="/portlink/#pda-fda" className="interactive-link">estimate against final account</a></>,
  },
  embark: {
    name: 'Embark', slug: 'embark', home: '/embark/', start: '/start/?product=embark&audience=operator',
    placeholder: 'Fjordland Adventures AS',
    anchors: <><a href="/embark/#paid-before" className="interactive-link">direct bookings</a>, <a href="/embark/#dispatch" className="interactive-link">dispatch</a>, <a href="/embark/#quay-checkin" className="interactive-link">quay check-in</a>, <a href="/embark/#cruise-bridge" className="interactive-link">cruise demand</a></>,
  },
}

export default function TopicPage({ product, topicId }: { product: AcquisitionProduct; topicId: string }) {
  const list = topics[product]
  const topic = list.find(t => t.id === topicId) ?? list[0]
  const p = PRODUCT[product]
  const { id: chapterId, Section, hasSurfaceTone } = CHAPTERS[topic.id]
  const media = getTopicMedia(topic.id)
  const heroPhoto = resolveEditorialPhoto(media.photo)

  return <UnifiedShell>
    <div id="overview" className="u-topic-hero">
      <Hero
        product={product}
        title={topic.title}
        description={topic.detail}
        explore={{ href: `#${chapterId}`, label: 'See it in the product' }}
        more={<Link href={p.home} className="interactive-link">All of {p.name}</Link>}
      >
        <div className="u-topic-hero-pair">
          <figure className="u-topic-hero-photo">
            <EditorialImage
              photo={heroPhoto}
              aspect={3 / 2}
              sizes="(min-width: 1024px) 46vw, 95vw"
              eager
              className="u-topic-photo-frame"
            />
            <figcaption>{media.caption}</figcaption>
          </figure>
          <div className="u-topic-hero-surface">
            <ProductSurface surface={media.surface} decorative={false} />
          </div>
        </div>
      </Hero>
    </div>

    <section
      id="workflow"
      className="u-chapter u-topic-workflow"
      data-tone={hasSurfaceTone ? undefined : 'surface'}
      aria-labelledby="workflow-title"
    >
      <div className="unified-wrap">
        <div className="u-intro">
          <h2 id="workflow-title">How this workflow runs.</h2>
          <p>{topic.outcome}</p>
        </div>
        <ol className="u-topic-steps">
          {media.steps.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

    <Section bar={false} base={p.home} />

    <section id="task" className="u-chapter" data-tone="surface" aria-labelledby="task-title">
      <div className="unified-wrap">
        <div className="u-intro">
          <h2 id="task-title">Try one task.</h2>
          <p>Review the sample record, then see what the action changes and what it leaves for a person to decide.</p>
        </div>
        <InlineBrandBar placeholder={p.placeholder} label="Preview with your company name" />
        <TopicTask topicId={topic.id} outcome={topic.outcome} />
      </div>
    </section>

    <nav className="u-chapter" aria-labelledby="topics-title">
      <div className="unified-wrap">
        <div className="u-intro"><h2 id="topics-title">More in {p.name}.</h2></div>
        <ul className="u-topic-index">
          {list.filter(t => t.id !== topic.id).map(t => <li key={t.id}><Link href={`/${p.slug}/${t.id}/`}><strong>{t.title}</strong><span>{t.outcome}</span></Link></li>)}
          <li><Link href={p.home}><strong>The whole of {p.name}</strong><span>Every chapter, with the live samples.</span></Link></li>
        </ul>
        <p className="u-topic-anchors">
          On the {p.name} page: {p.anchors}. Or{' '}
          <Link href={product === 'platform' ? '/portlink/' : '/embark/'} className="interactive-link">read the overview</Link> and{' '}
          {product === 'platform'
            ? <a href="/start/?product=platform&audience=cruise" className="interactive-link">get started with Platform</a>
            : <a href="/start/?product=embark&audience=operator" className="interactive-link">get started with Embark</a>}.
        </p>
      </div>
    </nav>

    <AccessSection
      walkthrough={{ heading: `Walk through ${p.name}.`, description: 'Start with the roles, records and decisions your team needs.' }}
      defaultProduct={product === 'embark' ? 'embark' : 'platform'}
    />
  </UnifiedShell>
}
