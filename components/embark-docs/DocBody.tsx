/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { compileMDX } from 'next-mdx-remote/rsc'
import styles from './Docs.module.css'

/**
 * Renders one MDX page body. next-mdx-remote v6 blocks JavaScript expressions in MDX by default,
 * so component props are written as strings (`width="1440"`) and parsed here.
 */

/** A screenshot from the Embark app, with the caption saying what the reader should look at. `narrow` for portrait shots such as a side panel. */
function Shot({ src, alt, caption, width, height, narrow }: { src: string; alt: string; caption?: string; width: string; height: string; narrow?: string }) {
  return (
    <figure className={narrow ? `${styles.shot} ${styles.shotNarrow}` : styles.shot}>
      <img src={src} alt={alt} width={Number(width)} height={Number(height)} loading="lazy" decoding="async" />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  )
}

/** A short aside: a condition, a limit, or something that is easy to miss. */
function Note({ children, title }: { children: React.ReactNode; title?: string }) {
  return (
    <aside className={styles.note}>
      {title ? <strong className={styles.noteTitle}>{title}</strong> : null}
      {children}
    </aside>
  )
}

function A({ href = '', children }: { href?: string; children?: React.ReactNode }) {
  if (href.startsWith('/')) return <Link href={href}>{children}</Link>
  return (
    <a href={href} rel="noopener" target="_blank">
      {children}
    </a>
  )
}

export default async function DocBody({ source }: { source: string }) {
  const { content } = await compileMDX({ source, components: { Shot, Note, a: A } })
  return <div className={styles.prose}>{content}</div>
}
