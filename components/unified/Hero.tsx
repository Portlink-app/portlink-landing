import type { CSSProperties, ReactNode } from 'react'

export default function Hero({ title, description, explore, children, company = false }: {
  title: string; description: string; explore: { href: string; label: string }; children: ReactNode; company?: boolean
}) {
  return (
    <section id="hero" className={`unified-wrap unified-hero ${company ? 'unified-hero-company' : ''}`}>
      <div className="unified-hero-copy">
        {/* Words in masks for the staged entrance; the text and its wrapping are unchanged. */}
        <h1>{title.split(' ').map((word, i, words) => <span key={i}><span className="u-w" style={{ '--i': i } as CSSProperties}><span>{word}</span></span>{i < words.length - 1 ? ' ' : ''}</span>)}</h1>
        <p className="lead">{description}</p>
        <div className="unified-actions"><a href="#access" className="commit-action" data-unified-primary>Book a walkthrough</a><a href={explore.href} className="interactive-link">{explore.label}</a></div>
      </div>
      <div className="unified-hero-evidence">{children}</div>
    </section>
  )
}
