/* eslint-disable @next/next/no-img-element */
import styles from './Footer.module.css'
import Link from 'next/link'
import CookieSettingsButton from '@/components/consent/CookieSettingsButton'

const navLinks = {
  Product: [
    { label: 'Platform', href: '/#dashboard' },
    { label: 'Portlink (Port Calls)', href: '/portlink/' },
    { label: 'Embark (Shorex & Tours)', href: '/embark/', icon: '/brand/embark-symbol.svg' },
    { label: 'How it connects', href: '/#ecosystem' },
    { label: 'Pilot partnerships', href: '/#pilot' },
    { label: 'Book a 20-minute demo', href: '/#access' },
  ],
  Company: [
    { label: 'Team & ethos', href: '/team/#mission' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/portlink-app/' },
    { label: 'Contact', href: '/contact/' },
    { label: 'Privacy', href: '/privacy/' },
  ],
}

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.grid}>
        <div className={styles.identity}>
          <Link href="/" aria-label="Portlink home"><img src="/portlink-logo.png" alt="Portlink" className="logo-img" width={107} height={28} /></Link>
          <p>The port call platform. Connecting cruise lines, port agents, tour operators and vessels through the same port call.</p>
        </div>
        {Object.entries(navLinks).map(([category, links]) => (
          <nav key={category} aria-label={`${category} links`}>
            <h2>{category}</h2>
            <ul>{links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  {...(link.href === '/#access' ? { 'data-cta': 'demo-footer' } : {})}
                  {...(link.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {'icon' in link && link.icon ? (
                    <img
                      src={link.icon}
                      alt=""
                      width={15}
                      height={15}
                      aria-hidden="true"
                      style={{ display: 'inline-block', verticalAlign: '-2px', marginRight: 6 }}
                    />
                  ) : null}
                  {link.label}
                </a>
              </li>
            ))}</ul>
          </nav>
        ))}
      </div>
      <div className={styles.legal}>
        <p>© {new Date().getFullYear()} Portlink AS. All rights reserved. <CookieSettingsButton className={styles.settings} /></p>
        <p>Made in Oslo, Norway</p>
      </div>
    </footer>
  )
}
