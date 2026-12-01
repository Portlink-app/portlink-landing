'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useMotionAllowed, setManualMotion } from '@/components/film/useFilm'
import ProductSurface from '@/components/product/ProductSurface'
import type { SurfaceKey } from '@/lib/product-surfaces'
import BrandPanel from '@/components/brand/BrandPanel'
import ProductMark from '@/components/brand/ProductMark'
import PortlinkWordmark from '@/components/brand/PortlinkWordmark'
import { PRODUCT_MARKS, type ProductKey } from '@/lib/brand/product-marks'

/** Products menu rows: one line each and a small real screen (PLAN-2026-11-27.md, site map). */
/* Each row previews its product as a readable surface, never a desktop screen shrunk to a thumbnail. */
const products: readonly { product: ProductKey; href: string; line: string; surface: SurfaceKey }[] = ([
  { product: 'platform', line: 'One record for every port call.', surface: 'readiness' },
  { product: 'embark', line: 'Bookings and departures for tour operators.', surface: 'departures' },
  { product: 'wheelhouse', line: 'Tasks tied to the work they belong to.', surface: 'board' },
] as const).map(p => ({ ...p, href: PRODUCT_MARKS[p.product].href }))

const productDestinations = [['Platform', 'platform'], ['Embark', 'embark'], ['Wheelhouse', 'wheelhouse']] as const

export default function SiteHeader({ access = '#access' }: { access?: string }) {
  const pathname = usePathname()
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [primaryVisible, setPrimaryVisible] = useState(true)
  const productsMenu = useRef<HTMLDetailsElement>(null)
  const motion = useMotionAllowed()

  useEffect(() => {
    const visible = new Set<Element>()
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target)
        else visible.delete(entry.target)
      }
      setPrimaryVisible(visible.size > 0)
    })
    document.querySelectorAll('[data-unified-primary], [data-unified] #access button[type="submit"]').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [pathname])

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
  const docsCurrent = pathname.startsWith('/embark/help') || pathname.startsWith('/embark/guides')
  const motionControl = <button type="button" aria-pressed={motion} onClick={() => setManualMotion(!motion)}>Motion {motion ? 'on' : 'off'}</button>
  return (
    <header className="unified-header">
      <div className="unified-wrap unified-header-inner">
        {/* The company signs with its traced wordmark, never a tile: a navy tile always means a product. */}
        <Link href="/" aria-label="Portlink home" className="unified-wordmark">
          <PortlinkWordmark height={24} />
        </Link>
        <nav className="unified-desktop-nav" aria-label="Main navigation">
          <details className="unified-products" ref={productsMenu}>
            <summary data-current={products.some(p => current(p.href)) ? '' : undefined}>Products</summary>
            <div className="unified-products-panel">
              {products.map(p => (
                <div key={p.href} className="unified-products-item">
                  <Link href={p.href} className="unified-products-main" aria-current={current(p.href) ? 'page' : undefined}>
                    <span className="unified-products-preview"><ProductSurface surface={p.surface} compact /></span>
                    <span><ProductMark product={p.product} size={20} className="unified-products-name" /><span className="unified-products-line">{p.line}</span></span>
                  </Link>
                  {p.product === 'embark' && (
                    <div className="unified-products-sub">
                      <Link href="/embark/help/" aria-current={pathname.startsWith('/embark/help') ? 'page' : undefined}>Help center</Link>
                      <Link href="/embark/guides/" aria-current={pathname.startsWith('/embark/guides') ? 'page' : undefined}>Guides</Link>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </details>
          <Link href="/embark/help/" aria-current={docsCurrent ? 'page' : undefined}>Help</Link>
          <Link href="/team/" aria-current={current('/team/') ? 'page' : undefined}>Team</Link>
          <Link href="/contact/" aria-current={current('/contact/') ? 'page' : undefined}>Contact</Link>
          {motionControl}
        </nav>
        <BrandPanel />
        <a className={`unified-header-action ${primaryVisible ? '' : 'commit-action'}`} href={access}>Book a walkthrough</a>
        <button className="unified-menu-trigger" ref={trigger} type="button" aria-expanded={open} aria-controls="unified-menu" onClick={() => setOpen(true)}>Menu</button>
      </div>
      <dialog ref={dialog} id="unified-menu" className="unified-menu" data-lenis-prevent="" aria-label="Navigation" onCancel={() => setOpen(false)} onClose={() => setOpen(false)}>
        <div className="unified-menu-top"><span className="unified-wordmark"><PortlinkWordmark height={24} /></span><button type="button" onClick={() => setOpen(false)}>Close menu</button></div>
        <nav aria-label="Mobile navigation" onClick={event => { if ((event.target as HTMLElement).closest('a')) setOpen(false) }}>
          {productDestinations.map(([label, product]) => <Link href={PRODUCT_MARKS[product].href} key={product}><ProductMark product={product} size={28} label={label} /></Link>)}
          <Link href="/embark/help/">Help</Link>
          <Link href="/team/">Team</Link>
          <Link href="/contact/">Contact</Link>
          <a href={access}>Book a walkthrough</a>
        </nav>
        {motionControl}
      </dialog>
    </header>
  )
}
