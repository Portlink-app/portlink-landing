'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import ProductMark from '@/components/brand/ProductMark'
import PortlinkWordmark from '@/components/brand/PortlinkWordmark'
import LanguagePicker from '@/components/i18n/LanguagePicker'
import { PRODUCT_MARKS, type ProductKey } from '@/lib/brand/product-marks'
import type { GuideProduct } from '@/lib/guides'
import { localizeHref, stripLocalePrefix } from '@/lib/i18n/routing'

type ProductEntry = {
  product: ProductKey
  href: string
  lineKey: 'platformLine' | 'wheelhouseLine' | 'embarkLine'
  mobileLineKey: 'platformMobileLine' | 'wheelhouseMobileLine' | 'embarkMobileLine'
}

const maritimeProducts: readonly ProductEntry[] = ([
  {
    product: 'platform',
    lineKey: 'platformLine',
    mobileLineKey: 'platformMobileLine',
  },
  {
    product: 'wheelhouse',
    lineKey: 'wheelhouseLine',
    mobileLineKey: 'wheelhouseMobileLine',
  },
] as const).map((p) => ({ ...p, href: PRODUCT_MARKS[p.product].href }))

const operatorProducts: readonly ProductEntry[] = ([
  {
    product: 'embark',
    lineKey: 'embarkLine',
    mobileLineKey: 'embarkMobileLine',
  },
] as const).map((p) => ({ ...p, href: PRODUCT_MARKS[p.product].href }))

const allProducts: readonly ProductEntry[] = [...maritimeProducts, ...operatorProducts]

const featuredVerticals = [
  { labelKey: 'featuredRib', href: '/embark/for/rib-boat-tours/' },
  { labelKey: 'featuredSaunas', href: '/embark/for/floating-saunas/' },
  { labelKey: 'featuredNorthernLights', href: '/embark/for/northern-lights-tours/' },
] as const

export default function SiteHeader({ access = '#access', guideProducts = [] }: { access?: string; guideProducts?: readonly GuideProduct[] }) {
  const pathname = usePathname() || '/'
  const locale = useLocale()
  const tNav = useTranslations('nav')
  const tCommon = useTranslations('common')
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const productsMenu = useRef<HTMLDetailsElement>(null)

  const { basePath } = stripLocalePrefix(pathname)
  const lHref = (href: string) => localizeHref(href, locale)
  const localizedAccess = lHref(access)

  // The Products menu is a native disclosure (works without JavaScript); close it on navigation,
  // Escape, any click outside it, and when keyboard focus leaves it (a panel left open over the
  // hero after tabbing through its last link was measured live 23.12.2026, NAV-13).
  useEffect(() => {
    const menu = productsMenu.current
    if (!menu) return
    menu.open = false
    const outside = (event: PointerEvent) => {
      if (menu.open && !menu.contains(event.target as Node)) menu.open = false
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false
        menu.querySelector('summary')?.focus()
      }
    }
    const focusLeft = (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null
      if (menu.open && next && !menu.contains(next)) menu.open = false
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    menu.addEventListener('focusout', focusLeft)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
      menu.removeEventListener('focusout', focusLeft)
    }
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

  const current = (href: string) => basePath.replace(/\/$/, '') === href.slice(0, -1)
  const helpCurrent =
    current('/help/') ||
    basePath.startsWith('/resources') ||
    basePath.startsWith('/embark/help') ||
    basePath.startsWith('/embark/guides') ||
    basePath.startsWith('/platform/guides') ||
    basePath.startsWith('/wheelhouse/guides')
  const verticalsCurrent = basePath.startsWith('/embark/for')

  return (
    <header className="unified-header">
      <div className="unified-wrap unified-header-inner">
        {/* The company signs with its traced wordmark, never a tile: a navy tile always means a product. */}
        <Link href={lHref('/')} aria-label={tNav('homeAria')} className="unified-wordmark">
          <PortlinkWordmark height={24} />
        </Link>
        <nav className="unified-desktop-nav" aria-label={tNav('mainNavAria')}>
          <details className="unified-products" ref={productsMenu}>
            <summary
              data-current={allProducts.some((p) => current(p.href)) ? '' : undefined}
              onClick={(event) => {
                // Keep keyboard :focus-visible intact while avoiding a sticky pointer focus box in Safari/WebKit.
                if (event.detail > 0) event.currentTarget.blur()
              }}
            >
              {tNav('products')}
            </summary>
            <div className="unified-products-panel">
              <div className="unified-products-col">
                <p className="unified-products-group">{tNav('maritimeGroup')}</p>
                {maritimeProducts.map((p) => (
                  <Link
                    key={p.href}
                    href={lHref(p.href)}
                    className="unified-products-main"
                    aria-current={current(p.href) ? 'page' : undefined}
                  >
                    <ProductMark product={p.product} size={24} className="unified-products-name" />
                    <span className="unified-products-line">{tNav(p.lineKey)}</span>
                  </Link>
                ))}
                {guideProducts.length > 0 && (
                  <div className="unified-products-verticals">
                    <p className="unified-products-subhead">Product guides</p>
                    <ul className="unified-products-vlist">
                      {guideProducts.includes('platform') && (
                        <li>
                          <Link href={lHref('/platform/guides/')} aria-current={basePath.startsWith('/platform/guides') ? 'page' : undefined}>
                            Platform guides
                          </Link>
                        </li>
                      )}
                      {guideProducts.includes('wheelhouse') && (
                        <li>
                          <Link href={lHref('/wheelhouse/guides/')} aria-current={basePath.startsWith('/wheelhouse/guides') ? 'page' : undefined}>
                            Wheelhouse guides
                          </Link>
                        </li>
                      )}
                    </ul>
                  </div>
                )}
              </div>

              <div className="unified-products-col">
                <p className="unified-products-group">{tNav('operatorGroup')}</p>
                {operatorProducts.map((p) => (
                  <Link
                    key={p.href}
                    href={lHref(p.href)}
                    className="unified-products-main"
                    aria-current={current(p.href) ? 'page' : undefined}
                  >
                    <ProductMark product={p.product} size={24} className="unified-products-name" />
                    <span className="unified-products-line">{tNav(p.lineKey)}</span>
                  </Link>
                ))}
                <div className="unified-products-verticals">
                  <p className="unified-products-subhead">{tNav('byTourType')}</p>
                  <ul className="unified-products-vlist">
                    {featuredVerticals.map((v) => (
                      <li key={v.href}>
                        <Link href={lHref(v.href)} aria-current={current(v.href) ? 'page' : undefined}>
                          {tNav(v.labelKey)}
                        </Link>
                      </li>
                    ))}
                    <li className="unified-products-vall">
                      <Link href={lHref('/embark/for/')} aria-current={current('/embark/for/') ? 'page' : undefined}>
                        {tNav('viewAll20TourTypes')}
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="unified-products-resources">
                <Link href={lHref('/resources/')} aria-current={basePath.startsWith('/resources') ? 'page' : undefined}>
                  Resources
                </Link>
                <Link href={lHref('/help/')} aria-current={current('/help/') ? 'page' : undefined}>
                  {tNav('helpAndSupport')}
                </Link>
                <Link href={lHref('/embark/help/')} aria-current={basePath.startsWith('/embark/help') ? 'page' : undefined}>
                  {tNav('embarkHelpCenter')}
                </Link>
                <Link href={lHref('/embark/guides/')} aria-current={basePath.startsWith('/embark/guides') ? 'page' : undefined}>
                  {tNav('operatorGuides')}
                </Link>
                <Link href={lHref('/contact/')} aria-current={current('/contact/') ? 'page' : undefined}>
                  {tNav('contactTeam')}
                </Link>
              </div>
            </div>
          </details>
          <Link href={lHref('/embark/for/')} aria-current={verticalsCurrent ? 'page' : undefined}>
            {tNav('forTourOperators')}
          </Link>
          <Link href={lHref('/help/')} aria-current={helpCurrent ? 'page' : undefined}>
            {tNav('help')}
          </Link>
          <Link href={lHref('/team/')} aria-current={current('/team/') ? 'page' : undefined}>
            {tNav('team')}
          </Link>
          <Link href={lHref('/contact/')} aria-current={current('/contact/') ? 'page' : undefined}>
            {tNav('contact')}
          </Link>
        </nav>
        <LanguagePicker variant="header" />
        <a className="unified-header-action commit-action" href={localizedAccess}>
          <span className="unified-cta-full">{tCommon('bookWalkthrough')}</span>
          <span className="unified-cta-short">{tCommon('walkthroughShort')}</span>
        </a>
        <button
          className="unified-menu-trigger"
          ref={trigger}
          type="button"
          aria-expanded={open}
          aria-controls="unified-menu"
          onClick={() => setOpen(true)}
        >
          {tNav('menu')}
        </button>
      </div>
      <dialog
        ref={dialog}
        id="unified-menu"
        className="unified-menu"
        data-lenis-prevent=""
        aria-label={tNav('navigationAria')}
        onCancel={() => setOpen(false)}
        onClose={() => setOpen(false)}
      >
        <div className="unified-menu-top">
          <span className="unified-wordmark"><PortlinkWordmark height={24} /></span>
          <button type="button" className="unified-menu-close" onClick={() => setOpen(false)}>{tNav('closeMenu')}</button>
        </div>
        <nav
          aria-label={tNav('mobileNavAria')}
          onClick={(event) => {
            if ((event.target as HTMLElement).closest('a')) setOpen(false)
          }}
        >
          <div className="unified-menu-section">
            <p className="unified-menu-group">{tNav('maritimeGroup')}</p>
            {maritimeProducts.map((p) => (
              <Link href={lHref(p.href)} key={p.product} className="unified-menu-product">
                <ProductMark product={p.product} size={24} className="unified-menu-product-name" />
                <span className="unified-menu-product-line">{tNav(p.mobileLineKey)}</span>
              </Link>
            ))}
            {guideProducts.length > 0 && (
              <div className="unified-menu-sublinks">
                {guideProducts.includes('platform') && <Link href={lHref('/platform/guides/')}>Platform guides</Link>}
                {guideProducts.includes('wheelhouse') && <Link href={lHref('/wheelhouse/guides/')}>Wheelhouse guides</Link>}
              </div>
            )}
          </div>

          <div className="unified-menu-section">
            <p className="unified-menu-group">{tNav('operatorGroup')}</p>
            {operatorProducts.map((p) => (
              <Link href={lHref(p.href)} key={p.product} className="unified-menu-product">
                <ProductMark product={p.product} size={24} className="unified-menu-product-name" />
                <span className="unified-menu-product-line">{tNav(p.mobileLineKey)}</span>
              </Link>
            ))}
            <div className="unified-menu-sublinks">
              <Link href={lHref('/embark/for/')}>{tNav('browseByTourType20')}</Link>
              <Link href={lHref('/embark/help/')}>{tNav('embarkHelpCenter')}</Link>
              <Link href={lHref('/embark/guides/')}>{tNav('operatorGuides')}</Link>
            </div>
          </div>

          <div className="unified-menu-section">
            <p className="unified-menu-group">{tNav('companyGroup')}</p>
            <div className="unified-menu-links">
              <Link href={lHref('/resources/')}>Resources</Link>
              <Link href={lHref('/help/')}>{tNav('helpAndSupport')}</Link>
              <Link href={lHref('/team/')}>{tNav('team')}</Link>
              <Link href={lHref('/contact/')}>{tNav('contact')}</Link>
            </div>
          </div>

          <div className="unified-menu-section">
            <LanguagePicker variant="mobile" onSelect={() => setOpen(false)} />
          </div>

          <a href={localizedAccess} className="commit-action unified-menu-cta">{tCommon('bookWalkthrough')}</a>
        </nav>
      </dialog>
    </header>
  )
}
