import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import DocArticle from '@/components/embark-docs/DocArticle'
import { articleImage, EDITORIAL_AUTHORS, findDoc, metaDescription, seoTitle, productGuideDocs, rssAlternateTypes } from '@/lib/guides'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'
import { buildContentAlternates } from '@/lib/i18n/alternates'
import { siteUrl } from '@/lib/site'

export const dynamicParams = false

export function generateStaticParams() {
  return productGuideDocs('embark').map((d) => ({ slug: d.slug }))
}

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const doc = findDoc(`/embark/guides/${slug}/`)
  if (!doc) return {}
  const description = metaDescription(doc)
  const image = articleImage(doc)
  return {
    title: `${seoTitle(doc)} · Embark`,
    description,
    alternates: { ...buildContentAlternates(doc.href, 'en'), types: rssAlternateTypes('en') },
    robots: robotsFor(doc.href),
    openGraph: {
      ...ogDefaults,
      title: doc.title,
      description,
      type: 'article',
      url: doc.href,
      images: [image],
      publishedTime: doc.published,
      modifiedTime: doc.updated,
      authors: [`${siteUrl}${EDITORIAL_AUTHORS[doc.author].href}`],
    },
    twitter: { ...twitterDefaults, title: doc.title, description, images: [image.url] },
  }
}

export default async function GuidePage({ params }: Params) {
  const { slug } = await params
  const doc = findDoc(`/embark/guides/${slug}/`)
  if (!doc) notFound()
  return <DocArticle doc={doc} />
}
