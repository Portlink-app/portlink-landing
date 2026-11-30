import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import DocArticle from '@/components/embark-docs/DocArticle'
import { docRobots, findDoc, guideDocs } from '@/lib/embark-docs'

export const dynamicParams = false

export function generateStaticParams() {
  return guideDocs().map((d) => ({ slug: d.slug }))
}

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const doc = findDoc(`/embark/guides/${slug}/`)
  if (!doc) return {}
  return {
    title: `${doc.title} · Embark`,
    description: doc.description,
    alternates: { canonical: doc.href },
    robots: docRobots(doc.status),
    openGraph: { title: doc.title, description: doc.description, type: 'article', url: doc.href },
  }
}

export default async function GuidePage({ params }: Params) {
  const { slug } = await params
  const doc = findDoc(`/embark/guides/${slug}/`)
  if (!doc) notFound()
  return <DocArticle doc={doc} />
}
