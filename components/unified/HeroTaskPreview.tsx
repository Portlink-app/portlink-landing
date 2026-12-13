'use client'

import PlatformHeroCard from './hero-previews/PlatformHeroCard'
import EmbarkHeroCard from './hero-previews/EmbarkHeroCard'
import WheelhouseHeroCard from './hero-previews/WheelhouseHeroCard'
import './hero-task-preview.css'

type ProductPreviewKind = 'platform' | 'embark' | 'wheelhouse'

const identityHref = (p: string) => p

export default function HeroTaskPreview({
  product,
}: {
  product: ProductPreviewKind
}) {
  if (product === 'platform') return <PlatformHeroCard href={identityHref} />
  if (product === 'embark') return <EmbarkHeroCard href={identityHref} />
  return <WheelhouseHeroCard href={identityHref} />
}
