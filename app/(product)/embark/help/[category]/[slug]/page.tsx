import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import DocArticle from '@/components/embark-docs/DocArticle'
import { docRobots, findDoc, helpDocs } from '@/lib/embark-docs'

export const dynamicParams = false

export function generateStaticParams() {
  return helpDocs().map((d) => ({ category: d.category!, slug: d.slug }))
}

type Params = { params: Promise<{ category: string; slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category, slug } = await params
  const doc = findDoc(`/embark/help/${category}/${slug}/`)
  if (!doc) return {}
  return {
    title: `${doc.title} · Embark help`,
    description: doc.description,
    alternates: { canonical: doc.href },
    robots: docRobots(doc.status),
    openGraph: { title: doc.title, description: doc.description, type: 'article', url: doc.href },
  }
}

export default async function HelpPage({ params }: Params) {
  const { category, slug } = await params
  const doc = findDoc(`/embark/help/${category}/${slug}/`)
  if (!doc) notFound()
  return <DocArticle doc={doc} />
}
