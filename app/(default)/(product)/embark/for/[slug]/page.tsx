import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import VerticalLandingPage from '@/components/embark-verticals/VerticalLandingPage'
import { getVertical, publishedVerticalSlugs, verticalHref } from '@/lib/embark-verticals/registry'
import { getVerticalPhoto } from '@/lib/embark-verticals/media'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'

export const dynamicParams = false

export function generateStaticParams() {
  return publishedVerticalSlugs().map((slug) => ({ slug }))
}

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const vertical = getVertical(slug)
  if (!vertical) return {}
  const href = verticalHref(vertical.slug)
  const heroPhoto = getVerticalPhoto(vertical.hero.photoKey)
  const images = [{ url: heroPhoto.src, width: heroPhoto.width, height: heroPhoto.height, alt: heroPhoto.alt }]
  return {
    title: vertical.seo.title,
    description: vertical.seo.description,
    keywords: [...vertical.seo.keywords],
    alternates: { canonical: href },
    robots: robotsFor(href),
    openGraph: { ...ogDefaults, title: vertical.seo.title, description: vertical.seo.description, url: href, images },
    twitter: { ...twitterDefaults, title: vertical.seo.title, description: vertical.seo.description, images: [heroPhoto.src] },
  }
}

export default async function EmbarkVerticalPage({ params }: Params) {
  const { slug } = await params
  const vertical = getVertical(slug)
  if (!vertical) notFound()
  return <VerticalLandingPage vertical={vertical} />
}
