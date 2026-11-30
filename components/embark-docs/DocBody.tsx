/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { Children, isValidElement, type ReactNode } from 'react'
import { compileMDX } from 'next-mdx-remote/rsc'
import { createHeadingSlugger } from '@/lib/embark-docs'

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

/** A short aside: surface tone step + left accent bar. */
function Note({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <aside className="doc-note">
      {title ? <strong className="doc-note-title">{title}</strong> : null}
      {children}
    </aside>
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
  const nextId = createHeadingSlugger()
  const H2 = ({ children }: { children?: ReactNode }) => {
    const id = nextId(textOf(children))
    return <h2 id={id}>{children}</h2>
  }
  const { content } = await compileMDX({ source, components: { Shot, Note, a: A, h2: H2 } })
  return <div className="doc-prose">{content}</div>
}
