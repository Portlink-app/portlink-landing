'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useMotionAllowed, setManualMotion } from '@/components/film/useFilm'

const destinations = [['Platform', '/platform/'], ['Embark', '/embark/'], ['Wheelhouse', '/wheelhouse/'], ['Team', '/team/']] as const

export default function SiteHeader() {
  const pathname = usePathname()
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [primaryVisible, setPrimaryVisible] = useState(true)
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

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    const menu = dialog.current
    const menuTrigger = trigger.current
    document.body.style.overflow = 'hidden'
    menu?.showModal()
    return () => {
      document.body.style.overflow = previous
      menu?.close()
      menuTrigger?.focus()
    }
  }, [open])

  const motionControl = <button type="button" aria-pressed={motion} onClick={() => setManualMotion(!motion)}>Motion {motion ? 'on' : 'off'}</button>
  return (
    <header className="unified-header">
      <div className="unified-wrap unified-header-inner">
        <Link href="/" aria-label="Portlink home" className="unified-wordmark">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/portlink-symbol-light.svg" width={32} height={32} alt="" />Portlink
        </Link>
        <nav className="unified-desktop-nav" aria-label="Main navigation">
          {destinations.map(([label, href]) => <Link key={href} href={href} aria-current={pathname.replace(/\/$/, '') === href.slice(0, -1) ? 'page' : undefined}>{label}</Link>)}
          {motionControl}
        </nav>
        <a className={`unified-header-action ${primaryVisible ? '' : 'commit-action'}`} href="#access">Book a walkthrough</a>
        <button className="unified-menu-trigger" ref={trigger} type="button" aria-expanded={open} aria-controls="unified-menu" onClick={() => setOpen(true)}>Menu</button>
      </div>
      <dialog ref={dialog} id="unified-menu" className="unified-menu" aria-label="Navigation" onCancel={() => setOpen(false)} onClose={() => setOpen(false)}>
        <div className="unified-menu-top"><span className="unified-wordmark">Portlink</span><button type="button" onClick={() => setOpen(false)}>Close menu</button></div>
        <nav aria-label="Mobile navigation" onClick={event => { if ((event.target as HTMLElement).closest('a')) setOpen(false) }}>
          {destinations.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}
          <Link href="/contact/">Contact</Link>
          <a href="#access">Book a walkthrough</a>
        </nav>
        {motionControl}
      </dialog>
    </header>
  )
}
