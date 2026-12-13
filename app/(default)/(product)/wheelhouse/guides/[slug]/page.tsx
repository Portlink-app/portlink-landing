import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import DocArticle from '@/components/embark-docs/DocArticle'
import { findDoc, firstShotSrc, productGuideDocs, rssAlternateTypes } from '@/lib/guides'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'
import { buildContentAlternates } from '@/lib/i18n/alternates'

export const dynamicParams = false

export function generateStaticParams() {
  return productGuideDocs('wheelhouse').map((d) => ({ slug: d.slug }))
}

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const doc = findDoc(`/wheelhouse/guides/${slug}/`)
  if (!doc) return {}
  const shot = firstShotSrc(doc.body)
  const images = shot ? [{ url: shot, alt: doc.title }] : ogDefaults.images
  return {
    title: `${doc.title} · Wheelhouse`,
    description: doc.description,
    alternates: { ...buildContentAlternates(doc.href, 'en'), types: rssAlternateTypes('en') },
    robots: robotsFor(doc.href),
    openGraph: { ...ogDefaults, title: doc.title, description: doc.description, type: 'article', url: doc.href, images },
    twitter: { ...twitterDefaults, title: doc.title, description: doc.description, images: shot ? [shot] : twitterDefaults.images },
  }
}

export default async function WheelhouseGuidePage({ params }: Params) {
  const { slug } = await params
  const doc = findDoc(`/wheelhouse/guides/${slug}/`)
  if (!doc) notFound()
  return <DocArticle doc={doc} />
}
