#!/usr/bin/env node
/**
 * Portlink Language Hub build & verify gate for portlink-landing.
 * Checks Hub bundle checksums, zero Google font URLs / banned dashes in catalogues,
 * static-prerender safety (zero headers()/cookies() in root layouts, zero Accept-Language redirects),
 * and full core + on-demand ISR localized route wiring.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { verifyPackage } from '../vendor/portlink-l10n/verify.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8')
const exists = (rel) => fs.existsSync(path.join(ROOT, rel))

const failures = []

// 1. Verify Hub bundle integrity against CHECKSUMS.txt
try {
  const count = verifyPackage(path.join(ROOT, 'vendor/portlink-l10n'))
  if (count < 200) failures.push(`vendor/portlink-l10n verified only ${count} files; expected full multi-locale bundle`)
} catch (err) {
  failures.push(`Hub bundle verification failed: ${err.message}`)
}

// 2. Scan vendor/portlink-l10n/messages for Google font URLs and U+2014 / U+2013
const FONT_HOST_RE = /(?:https?:)?\/\/fonts\.(?:googleapis|gstatic)\.com/i
const DASH_RE = /[\u2013\u2014]/
const msgRoot = path.join(ROOT, 'vendor/portlink-l10n/messages')
let msgFileCount = 0
for (const locale of fs.readdirSync(msgRoot)) {
  const dir = path.join(msgRoot, locale)
  if (!fs.statSync(dir).isDirectory()) continue
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.json')) continue
    msgFileCount++
    const content = fs.readFileSync(path.join(dir, file), 'utf8')
    if (FONT_HOST_RE.test(content)) failures.push(`vendor/portlink-l10n/messages/${locale}/${file}: contains Google font URL`)
    if (DASH_RE.test(content)) failures.push(`vendor/portlink-l10n/messages/${locale}/${file}: contains U+2013/U+2014 dash`)
  }
}

// 3. Core localized routes
const CORE_FILES = [
  'app/[locale]/page.tsx',
  'app/[locale]/(product)/platform/page.tsx',
  'app/[locale]/(product)/embark/page.tsx',
  'app/[locale]/(product)/wheelhouse/page.tsx',
  'app/[locale]/contact/page.tsx',
  'app/[locale]/privacy/page.tsx',
  'app/[locale]/team/page.tsx',
  'app/[locale]/help/page.tsx',
]
for (const file of CORE_FILES) {
  if (!exists(file)) { failures.push(`${file}: missing core localized route`); continue }
  const src = read(file)
  if (!src.includes('setActiveLocale(')) failures.push(`${file}: must call setActiveLocale()`)
  if (!src.includes('robotsForLocalized(')) failures.push(`${file}: must call robotsForLocalized()`)
  if (!src.includes('buildCoreAlternates(')) failures.push(`${file}: must call buildCoreAlternates()`)
}

// 4. On-demand ISR localized vertical & doc routes
const ISR_FILES = [
  'app/[locale]/(product)/embark/for/page.tsx',
  'app/[locale]/(product)/embark/for/[slug]/page.tsx',
  'app/[locale]/(product)/embark/help/page.tsx',
  'app/[locale]/(product)/embark/help/[category]/[slug]/page.tsx',
  'app/[locale]/(product)/embark/guides/page.tsx',
  'app/[locale]/(product)/embark/guides/[slug]/page.tsx',
  'app/[locale]/(product)/platform/guides/page.tsx',
  'app/[locale]/(product)/platform/guides/[slug]/page.tsx',
  'app/[locale]/(product)/wheelhouse/guides/page.tsx',
  'app/[locale]/(product)/wheelhouse/guides/[slug]/page.tsx',
  'app/[locale]/resources/page.tsx',
  'app/[locale]/resources/topics/[topic]/page.tsx',
  'app/[locale]/resources/authors/portlink-editorial-team/page.tsx',
]
for (const file of ISR_FILES) {
  if (!exists(file)) { failures.push(`${file}: missing on-demand ISR localized route`); continue }
  const src = read(file)
  if (!/export\s+const\s+dynamicParams\s*=\s*true/.test(src)) failures.push(`${file}: must export dynamicParams = true`)
  if (!/export\s+const\s+revalidate\s*=\s*3600/.test(src)) failures.push(`${file}: must export revalidate = 3600`)
  if (!/generateStaticParams\(\)\s*\{\s*return\s*\[\]\s*\}/.test(src)) failures.push(`${file}: generateStaticParams must return []`)
  if (!src.includes('robotsForLocalized(')) failures.push(`${file}: must call robotsForLocalized()`)
}

// 5. Key chrome & interactive surfaces wired to next-intl / lib/i18n
const WIRED_COMPONENTS = [
  'components/unified/SiteHeader.tsx',
  'components/unified/UnifiedShell.tsx',
  'components/showreel/Showreel.tsx',
  'components/unified/Hero.tsx',
  'components/unified/PlatformPage.tsx',
  'components/unified/EmbarkPage.tsx',
  'components/unified/WheelhousePage.tsx',
  'components/scenes/PlatformExplorer.tsx',
  'components/product/WheelhouseAutomationSample.tsx',
  'components/embark-docs/DocSearch.tsx',
  'components/sections/AccessSection.tsx',
  'components/contact/ContactForm.tsx',
  'components/consent/ConsentManager.tsx',
]
for (const file of WIRED_COMPONENTS) {
  const src = read(file)
  if (!/from ['"](?:next-intl|@\/lib\/i18n\/)/.test(src)) {
    failures.push(`${file}: must wire translations via next-intl or @/lib/i18n/*`)
  }
}

// 6. Static prerendering & proxy cache invariants
for (const file of ['app/(default)/layout.tsx', 'app/[locale]/layout.tsx', 'components/HtmlDocument.tsx']) {
  const src = read(file)
  if (/\bheaders\s*\(|\bcookies\s*\(/.test(src)) {
    failures.push(`${file}: must NOT call headers() or cookies() (breaks static prerendering)`)
  }
}
if (!exists('proxy.ts')) {
  failures.push('proxy.ts: missing Next.js 16 proxy file')
} else {
  const proxySrc = read('proxy.ts').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
  if (/accept-language/i.test(proxySrc)) failures.push('proxy.ts: must NOT read Accept-Language')
  if (/vary.*cookie/i.test(proxySrc)) failures.push('proxy.ts: must NOT emit Vary: Cookie')
}

// 7. Optional built-output checks when --built is passed
if (process.argv.includes('--built')) {
  const builtChecks = [
    '.next/server/app/index.html',
    '.next/server/app/harbour.html',
    '.next/server/app/privacy.html',
    '.next/server/app/nb.html',
    '.next/server/app/ar.html',
  ]
  for (const file of builtChecks) {
    if (!exists(file)) failures.push(`${file}: missing prerendered static HTML`)
  }
  if (exists('.next/server/app/ar.html')) {
    const arHtml = read('.next/server/app/ar.html')
    if (!/<html[^>]*lang="ar"[^>]*dir="rtl"|<html[^>]*dir="rtl"[^>]*lang="ar"/.test(arHtml)) {
      failures.push('.next/server/app/ar.html: missing lang="ar" dir="rtl" on <html>')
    }
  }
}

if (failures.length) {
  console.error(`i18n-gate FAIL (${failures.length}):\n  ${failures.join('\n  ')}`)
  process.exit(1)
}
console.log(`i18n-gate clean: ${msgFileCount} message files verified, ${CORE_FILES.length} core + ${ISR_FILES.length} ISR localized routes, ${WIRED_COMPONENTS.length} wired components, static-prerender invariants intact.`)
