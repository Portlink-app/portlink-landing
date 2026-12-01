'use client'

import Link, { type LinkProps } from 'next/link'
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { useLocale } from 'next-intl'
import { localizeHref } from '@/lib/i18n/routing'

type LocalizedLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> &
  Omit<LinkProps, 'href'> & {
    href: string
    native?: boolean
    children: ReactNode
  }

export default function LocalizedLink({ href, native = false, children, ...rest }: LocalizedLinkProps) {
  const locale = useLocale()
  const target = localizeHref(href, locale)
  if (native) {
    return (
      <a href={target} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <Link href={target} {...rest}>
      {children}
    </Link>
  )
}
