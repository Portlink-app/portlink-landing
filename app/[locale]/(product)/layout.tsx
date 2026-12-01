import { display, body } from '@/components/acquisition/fonts'
import '@/app/(default)/(product)/product.css'

export default function LocalizedProductLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${display.variable} ${body.variable}`}
      style={{
        display: 'contents',
        '--pp-font-display': 'var(--acq-display)',
        '--pp-font-text': 'var(--acq-body)',
      } as React.CSSProperties}
    >
      {children}
    </div>
  )
}
