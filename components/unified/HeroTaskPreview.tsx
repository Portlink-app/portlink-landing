'use client'

import PlatformHeroCard from './hero-previews/PlatformHeroCard'
import EmbarkHeroCard from './hero-previews/EmbarkHeroCard'
import WheelhouseHeroCard from './hero-previews/WheelhouseHeroCard'
import './hero-task-preview.css'

type ProductPreviewKind = 'platform' | 'embark' | 'wheelhouse'

export default function HeroTaskPreview({
  product,
  localePrefix = '',
}: {
  product: ProductPreviewKind
  localePrefix?: string
}) {
  if (localePrefix) return null
  const href = (p: string) => (localePrefix ? `${localePrefix}${p}` : p)

  if (product === 'platform') return <PlatformHeroCard href={href} />
  if (product === 'embark') return <EmbarkHeroCard href={href} />
  return <WheelhouseHeroCard href={href} />
}
