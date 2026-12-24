/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { Children, isValidElement, type ReactNode } from 'react'
import { compileMDX } from 'next-mdx-remote/rsc'
import ProductSurface from '@/components/product/ProductSurface'
import { createHeadingSlugger } from '@/lib/embark-docs'
import { PRODUCT_SURFACES, type SurfaceKey } from '@/lib/product-surfaces'
import { getServerTranslator } from '@/lib/i18n/request-locale'

/**
 * Renders one MDX page body inside the unified shell.
 * next-mdx-remote v6 blocks JavaScript expressions in MDX by default,
 * so component props are written as strings (`width="1440"`) and parsed here.
 */

function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) => {
      if (typeof child === 'string' || typeof child === 'number') return String(child)
      if (isValidElement<{ children?: ReactNode }>(child)) return textOf(child.props.children)
      return ''
    })
    .join('')
}

/** A screenshot from the Embark app, clean and readable without visitor-brand tint or overlays. */
function Shot({ src, alt, caption, width, height, narrow }: { src: string; alt: string; caption?: string; width: string; height: string; narrow?: string }) {
  const naturalW = Number(width)
  const naturalH = Number(height)
  const isNarrow = Boolean(narrow)
  // Keep every screenshot at >= 1x (2x desktop) and >= 0.9x (3x mobile) density while filling the reading column when crisp enough.
  const densityCap = naturalW > 0 && naturalW < 1900 ? Math.floor(naturalW / 2.7) : undefined
  const maxW = isNarrow ? Math.min(400, densityCap ?? 400) : densityCap
  return (
    <figure className={isNarrow ? 'doc-shot doc-shot--narrow' : 'doc-shot'} style={maxW ? { maxWidth: maxW } : undefined}>
      <img src={src} alt={alt} width={naturalW} height={naturalH} loading="lazy" decoding="async" />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  )
}

/** A short note: surface tone step + left accent bar. A note, not an unnamed complementary landmark. */
function Note({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <div className="doc-note" role="note">
      {title ? <strong className="doc-note-title">{title}</strong> : null}
      {children}
    </div>
  )
}

/** A scannable key-takeaway summary block: surface tone step + accent bar, zero 1px card outline. */
function Takeaway({ children, title }: { children: ReactNode; title: string }) {
  return (
    <aside className="doc-takeaway" aria-label={title}>
      <p className="doc-takeaway-title">{title}</p>
      <div className="doc-takeaway-body">{children}</div>
    </aside>
  )
}

/** A scannable workflow strip written as pipe-separated steps (`steps="Step A | Step B | Step C"`). */
function Workflow({ title, steps, label }: { title?: string; steps: string; label: string }) {
  const items = steps
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean)
  if (items.length === 0) return null
  return (
    <section className="doc-workflow" aria-label={title ?? label}>
      {title ? <p className="doc-workflow-title">{title}</p> : null}
      <ol className="doc-workflow-steps">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ol>
    </section>
  )
}

/** An embedded live ProductSurface inside an editorial figure with optional caption. */
function Surface({ name, caption }: { name: string; caption?: string }) {
  if (!(name in PRODUCT_SURFACES)) {
    throw new Error(`Unknown <Surface name="${name}"> in Embark MDX content`)
  }
  const surfaceKey = name as SurfaceKey
  return (
    <figure className="doc-surface">
      <div className="doc-surface-frame">
        <ProductSurface surface={surfaceKey} decorative={false} />
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  )
}

function A({ href = '', children }: { href?: string; children?: ReactNode }) {
  if (href.startsWith('/')) return <Link href={href}>{children}</Link>
  return (
    <a href={href} rel="noopener noreferrer" target="_blank">
      {children}
    </a>
  )
}

export default async function DocBody({ source }: { source: string }) {
  const t = getServerTranslator('embark')
  const LocalizedTakeaway = ({ children, title }: { children: ReactNode; title?: string }) => (
    <Takeaway title={title ?? t('docsInBrief')}>{children}</Takeaway>
  )
  const LocalizedWorkflow = ({ title, steps }: { title?: string; steps: string }) => (
    <Workflow title={title} steps={steps} label={t('docsWorkflowOverview')} />
  )
  const nextId = createHeadingSlugger()
  const H2 = ({ children }: { children?: ReactNode }) => {
    const id = nextId(textOf(children))
    return <h2 id={id}>{children}</h2>
  }
  const { content } = await compileMDX({
    source,
    components: { Shot, Note, Takeaway: LocalizedTakeaway, Workflow: LocalizedWorkflow, Surface, a: A, h2: H2 },
  })
  return <div className="doc-prose">{content}</div>
}
