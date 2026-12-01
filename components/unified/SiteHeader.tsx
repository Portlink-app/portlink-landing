'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import ProductMark from '@/components/brand/ProductMark'
import PortlinkWordmark from '@/components/brand/PortlinkWordmark'
import { PRODUCT_MARKS, type ProductKey } from '@/lib/brand/product-marks'

type ProductEntry = {
  product: ProductKey
  href: string
  line: string
  mobileLine: string
}

const maritimeProducts: readonly ProductEntry[] = ([
  {
    product: 'platform',
    line: 'Shared port-call records for cruise lines, port agents and DMCs.',
    mobileLine: 'Shared port-call records for lines, agents and DMCs.',
  },
  {
    product: 'wheelhouse',
    line: 'Project boards, timelines and commercial pipeline linked to live port calls. Inside Platform or standalone.',
    mobileLine: 'Boards, timelines and pipeline linked to port calls.',
  },
] as const).map(p => ({ ...p, href: PRODUCT_MARKS[p.product].href }))

const operatorProducts: readonly ProductEntry[] = ([
  {
    product: 'embark',
    line: 'Direct bookings, Vipps and card checkout, and live quay check-in.',
    mobileLine: 'Direct bookings, Vipps and card checkout, and quay check-in.',
  },
] as const).map(p => ({ ...p, href: PRODUCT_MARKS[p.product].href }))

const allProducts: readonly ProductEntry[] = [...maritimeProducts, ...operatorProducts]

const featuredVerticals = [
  { label: 'RIB & fjord boats', href: '/embark/for/rib-boat-tours/' },
  { label: 'Floating saunas', href: '/embark/for/floating-saunas/' },
  { label: 'Northern Lights & Arctic', href: '/embark/for/northern-lights-tours/' },
] as const

export default function SiteHeader({ access = '#access' }: { access?: string }) {
  const pathname = usePathname()
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const productsMenu = useRef<HTMLDetailsElement>(null)

  // The Products menu is a native disclosure (works without JavaScript); close it on navigation,
  // Escape and any click outside it.
  useEffect(() => {
    const menu = productsMenu.current
    if (!menu) return
    menu.open = false
    const outside = (event: PointerEvent) => { if (menu.open && !menu.contains(event.target as Node)) menu.open = false }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary')?.focus() } }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    const menu = dialog.current
    const menuTrigger = trigger.current
    document.body.style.overflow = 'hidden'
    menu?.showModal()
    window.dispatchEvent(new Event('portlink:dialog-state'))
    return () => {
      document.body.style.overflow = previous
      menu?.close()
      window.dispatchEvent(new Event('portlink:dialog-state'))
      menuTrigger?.focus()
    }
  }, [open])

  const current = (href: string) => pathname.replace(/\/$/, '') === href.slice(0, -1)
  const helpCurrent = current('/help/') || pathname.startsWith('/embark/help') || pathname.startsWith('/embark/guides')
  const verticalsCurrent = pathname.startsWith('/embark/for')

  return (
    <header className="unified-header">
      <div className="unified-wrap unified-header-inner">
        {/* The company signs with its traced wordmark, never a tile: a navy tile always means a product. */}
        <Link href="/" aria-label="Portlink home" className="unified-wordmark">
          <PortlinkWordmark height={24} />
        </Link>
        <nav className="unified-desktop-nav" aria-label="Main navigation">
          <details className="unified-products" ref={productsMenu}>
            <summary
              data-current={allProducts.some(p => current(p.href)) ? '' : undefined}
              onClick={event => {
                // Keep keyboard :focus-visible intact while avoiding a sticky pointer focus box in Safari/WebKit.
                if (event.detail > 0) event.currentTarget.blur()
              }}
            >
              Products
            </summary>
            <div className="unified-products-panel">
              <div className="unified-products-col">
                <p className="unified-products-group">Maritime &amp; Cruise Operations</p>
                {maritimeProducts.map(p => (
                  <Link
                    key={p.href}
                    href={p.href}
                    className="unified-products-main"
                    aria-current={current(p.href) ? 'page' : undefined}
                  >
                    <ProductMark product={p.product} size={24} className="unified-products-name" />
                    <span className="unified-products-line">{p.line}</span>
                  </Link>
                ))}
              </div>

              <div className="unified-products-col">
                <p className="unified-products-group">Tour &amp; Activity Operators</p>
                {operatorProducts.map(p => (
                  <Link
                    key={p.href}
                    href={p.href}
                    className="unified-products-main"
                    aria-current={current(p.href) ? 'page' : undefined}
                  >
                    <ProductMark product={p.product} size={24} className="unified-products-name" />
                    <span className="unified-products-line">{p.line}</span>
                  </Link>
                ))}
                <div className="unified-products-verticals">
                  <p className="unified-products-subhead">By tour type</p>
                  <ul className="unified-products-vlist">
                    {featuredVerticals.map(v => (
                      <li key={v.href}>
                        <Link href={v.href} aria-current={current(v.href) ? 'page' : undefined}>{v.label}</Link>
                      </li>
                    ))}
                    <li className="unified-products-vall">
                      <Link href="/embark/for/" aria-current={current('/embark/for/') ? 'page' : undefined}>View all 20 tour types</Link>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="unified-products-resources">
                <Link href="/help/" aria-current={current('/help/') ? 'page' : undefined}>Help &amp; support</Link>
                <Link href="/embark/help/" aria-current={pathname.startsWith('/embark/help') ? 'page' : undefined}>Embark help center</Link>
                <Link href="/embark/guides/" aria-current={pathname.startsWith('/embark/guides') ? 'page' : undefined}>Operator guides</Link>
                <Link href="/contact/" aria-current={current('/contact/') ? 'page' : undefined}>Contact team</Link>
              </div>
            </div>
          </details>
          <Link href="/embark/for/" aria-current={verticalsCurrent ? 'page' : undefined}>For tour operators</Link>
          <Link href="/help/" aria-current={helpCurrent ? 'page' : undefined}>Help</Link>
          <Link href="/team/" aria-current={current('/team/') ? 'page' : undefined}>Team</Link>
          <Link href="/contact/" aria-current={current('/contact/') ? 'page' : undefined}>Contact</Link>
        </nav>
        <a className="unified-header-action commit-action" href={access}>
          <span className="unified-cta-full">Book a walkthrough</span>
          <span className="unified-cta-short" aria-hidden="true">Walkthrough</span>
        </a>
        <button className="unified-menu-trigger" ref={trigger} type="button" aria-expanded={open} aria-controls="unified-menu" onClick={() => setOpen(true)}>Menu</button>
      </div>
      <dialog ref={dialog} id="unified-menu" className="unified-menu" data-lenis-prevent="" aria-label="Navigation" onCancel={() => setOpen(false)} onClose={() => setOpen(false)}>
        <div className="unified-menu-top">
          <span className="unified-wordmark"><PortlinkWordmark height={24} /></span>
          <button type="button" onClick={() => setOpen(false)}>Close menu</button>
        </div>
        <nav aria-label="Mobile navigation" onClick={event => { if ((event.target as HTMLElement).closest('a')) setOpen(false) }}>
          <div className="unified-menu-section">
            <p className="unified-menu-group">Maritime &amp; Cruise Operations</p>
            {maritimeProducts.map(p => (
              <Link href={p.href} key={p.product} className="unified-menu-product">
                <ProductMark product={p.product} size={24} className="unified-menu-product-name" />
                <span className="unified-menu-product-line">{p.mobileLine}</span>
              </Link>
            ))}
          </div>

          <div className="unified-menu-section">
            <p className="unified-menu-group">Tour &amp; Activity Operators</p>
            {operatorProducts.map(p => (
              <Link href={p.href} key={p.product} className="unified-menu-product">
                <ProductMark product={p.product} size={24} className="unified-menu-product-name" />
                <span className="unified-menu-product-line">{p.mobileLine}</span>
              </Link>
            ))}
            <div className="unified-menu-sublinks">
              <Link href="/embark/for/">Browse by tour type (20)</Link>
              <Link href="/embark/help/">Embark help center</Link>
              <Link href="/embark/guides/">Operator guides</Link>
            </div>
          </div>

          <div className="unified-menu-section">
            <p className="unified-menu-group">Company</p>
            <div className="unified-menu-links">
              <Link href="/help/">Help &amp; support</Link>
              <Link href="/team/">Team</Link>
              <Link href="/contact/">Contact</Link>
            </div>
          </div>

          <a href={access} className="commit-action unified-menu-cta">Book a walkthrough</a>
        </nav>
      </dialog>
    </header>
  )
}
