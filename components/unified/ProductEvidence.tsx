import { evidenceSrcSet, type ProductEvidence as Evidence } from '@/lib/unified-media'

export default function ProductEvidence({ asset, eager = false }: {
  asset: Evidence; eager?: boolean
}) {
  const { detail } = asset
  return <figure className="unified-evidence">
    <picture><source type="image/webp" srcSet={evidenceSrcSet(asset)} sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1343px) calc(100vw - 64px), 1280px" /><img src={asset.src} width={asset.width} height={asset.height} alt={asset.alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" /></picture>
    {detail && <div className="unified-detail">
      <p>Detail, enlarged</p>
      {/* The same capture, positioned so only the detail region shows. Hidden from 768px, where lazy loading skips it. */}
      <div className="unified-detail-frame" style={{ aspectRatio: `${detail.width * asset.width} / ${detail.height * asset.height}` }}>
        <picture><source type="image/webp" srcSet={evidenceSrcSet(asset)} sizes={`${Math.round(100 / detail.width)}vw`} /><img src={asset.src} width={asset.width} height={asset.height} alt={`Enlarged detail: ${asset.alt}`} loading="lazy" decoding="async" style={{ width: `${100 / detail.width}%`, left: `${-100 * detail.x / detail.width}%`, top: `${-100 * detail.y / detail.height}%` }} /></picture>
      </div>
    </div>}
    <figcaption>{asset.caption}</figcaption>
  </figure>
}
