import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import DocArticle from '@/components/embark-docs/DocArticle'
import { articleImage, EDITORIAL_AUTHORS, findDoc, helpDocs, metaDescription, seoTitle } from '@/lib/embark-docs'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'
import { buildContentAlternates } from '@/lib/i18n/alternates'
import { siteUrl } from '@/lib/site'

export const dynamicParams = false

export function generateStaticParams() {
  return helpDocs().map((d) => ({ category: d.category!, slug: d.slug }))
}

type Params = { params: Promise<{ category: string; slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category, slug } = await params
  const doc = findDoc(`/embark/help/${category}/${slug}/`)
  if (!doc) return {}
  const description = metaDescription(doc)
  const image = articleImage(doc)
  return {
    title: `${seoTitle(doc)} · Embark`,
    description,
    alternates: buildContentAlternates(doc.href, 'en'),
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

export default async function HelpPage({ params }: Params) {
  const { category, slug } = await params
  const doc = findDoc(`/embark/help/${category}/${slug}/`)
  if (!doc) notFound()
  return <DocArticle doc={doc} />
}
