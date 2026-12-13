import type { Metadata } from 'next'
import DocIndex from '@/components/embark-docs/DocIndex'
import { PRODUCT_GUIDE_META, rssAlternateTypes } from '@/lib/guides'
import { ogDefaults, twitterDefaults } from '@/lib/metadata'
import { robotsFor } from '@/lib/routes'

const meta = PRODUCT_GUIDE_META.wheelhouse

export function generateMetadata(): Metadata {
  return {
    title: meta.indexMetaTitle,
    description: meta.indexDescription,
    alternates: { canonical: meta.guidesHref, types: rssAlternateTypes('en') },
    robots: robotsFor(meta.guidesHref),
    openGraph: { ...ogDefaults, title: meta.indexMetaTitle, description: meta.indexDescription, url: meta.guidesHref },
    twitter: { ...twitterDefaults, title: meta.indexMetaTitle, description: meta.indexDescription },
  }
}

export default function WheelhouseGuidesIndex() {
  return <DocIndex kind="guides" product="wheelhouse" />
}
