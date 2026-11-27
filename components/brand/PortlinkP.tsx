/**
 * The clean Portlink P as inline SVG in currentColor, for grounds where the navy tile would vanish
 * (navy footer, the intro loader). Geometry: lib/brand/portlink-mark.ts. Server-safe.
 */
import { portlinkMark } from '@/lib/brand/portlink-mark'

export default function PortlinkP({ height, className }: { height: number; className?: string }) {
  const [, , w, h] = portlinkMark.viewBox.split(' ').map(Number)
  return (
    <svg className={className} viewBox={portlinkMark.viewBox} width={Math.round((height * w) / h)} height={height} aria-hidden="true" focusable="false">
      <g transform={portlinkMark.transform} fill="currentColor"><path d={portlinkMark.path} /></g>
    </svg>
  )
}
