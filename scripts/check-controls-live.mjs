#!/usr/bin/env node
/**
 * Playwright Control Integrity Gate (Portlink Design System Phase 1).
 *
 * Verifies rendered DOM control integrity across desktop (1440x900), mobile (390x844),
 * interactive demo modal, mobile menu dialog, /nb/, and /ar/ RTL:
 *   1. Painted controls (background or border) with text must have real padding (no zero-padded CTAs).
 *      Allow cases: inline text links (unpainted), icon-only controls with >= 44x44px hit targets,
 *      and circular color swatches.
 *   2. Disabled controls must not be styled as underlined links, must not show cursor: pointer,
 *      and must preserve WCAG AA contrast.
 *   3. Flex action rows containing controls must set explicit alignment (never align-items: normal).
 *   4. Badges, chips, status notices, and buttons must meet WCAG AA contrast (>= 4.5:1 normal,
 *      >= 3.0:1 large) after compositing opacity and ancestor backgrounds.
 *   5. Zero horizontal overflow across every route and viewport.
 *   6. /ar/ RTL sets dir="rtl" and resolves body font-family to the Arabic script stack.
 *
 * Usage:
 *   node scripts/check-controls-live.mjs --selftest   unit-test predicates (known-bad & known-good)
 *   BASE=http://127.0.0.1:4462 node scripts/check-controls-live.mjs
 *   node scripts/check-controls-live.mjs              auto-starts `next start -H 127.0.0.1` against .next
 */
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import net from 'node:net'
import path from 'node:path'

const ROOT = path.resolve(new URL('..', import.meta.url).pathname)

export function parseRgba(str) {
  if (!str || str === 'transparent') return { r: 0, g: 0, b: 0, a: 0 }
  const m = str.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)/i)
  if (!m) return null
  let a = 1
  if (m[4] !== undefined) {
    a = m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4])
  }
  return { r: parseFloat(m[1]), g: parseFloat(m[2]), b: parseFloat(m[3]), a }
}

export function compositeOver(fg, bg) {
  const a = fg.a + bg.a * (1 - fg.a)
  if (a <= 0) return { r: 255, g: 255, b: 255, a: 0 }
  return {
    r: (fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / a,
    g: (fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / a,
    b: (fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / a,
    a,
  }
}

export function relativeLuminance({ r, g, b }) {
  const chan = (v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * chan(r) + 0.7152 * chan(g) + 0.0722 * chan(b)
}

export function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(fg)
  const l2 = relativeLuminance(bg)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

export const ARABIC_FONT_RE = /Geeza Pro|SF Arabic|Noto Sans Arabic/i

function runSelftest() {
  const failures = []
  const assert = (cond, msg) => { if (!cond) failures.push(msg) }

  // Known-bad: #f9ad26 on #f7f8fa (.doc-tag live defect ~1.8:1)
  const docTagBad = contrastRatio({ r: 249, g: 173, b: 38, a: 1 }, { r: 247, g: 248, b: 250, a: 1 })
  assert(docTagBad < 2.2, `expected #f9ad26 on #f7f8fa < 2.2, got ${docTagBad.toFixed(2)}`)

  // Known-good: #8c5a18 on #f7f8fa (remediated .doc-tag >= 4.5:1)
  const docTagGood = contrastRatio({ r: 140, g: 90, b: 24, a: 1 }, { r: 247, g: 248, b: 250, a: 1 })
  assert(docTagGood >= 4.5, `expected #8c5a18 on #f7f8fa >= 4.5, got ${docTagGood.toFixed(2)}`)

  // Known-bad: #176d7a at opacity 0.6 over #eef0f4 (disabled TopicTask defect < 4.5:1)
  const disabledFg = compositeOver({ r: 23, g: 109, b: 122, a: 0.6 }, { r: 238, g: 240, b: 244, a: 1 })
  const disabledRatio = contrastRatio(disabledFg, { r: 238, g: 240, b: 244, a: 1 })
  assert(disabledRatio < 4.5, `expected opacity 0.6 #176d7a on #eef0f4 < 4.5, got ${disabledRatio.toFixed(2)}`)

  // Known-good: muted status #5a5e65 on #eef0f4 (>= 4.5:1)
  const statusGood = contrastRatio({ r: 90, g: 94, b: 101, a: 1 }, { r: 238, g: 240, b: 244, a: 1 })
  assert(statusGood >= 4.5, `expected #5a5e65 on #eef0f4 >= 4.5, got ${statusGood.toFixed(2)}`)

  // Known-bad: default Latin body stack containing Segoe UI must NOT match Arabic font check
  const latinStack = '"Manrope", -apple-system, BlinkMacSystemFont, "Segoe UI", Tahoma, sans-serif'
  assert(!ARABIC_FONT_RE.test(latinStack), `expected Latin stack not to match ARABIC_FONT_RE: ${latinStack}`)

  // Known-good: Arabic script stack must match Arabic font check
  const arabicStack = "'Geeza Pro', 'SF Arabic', 'Tahoma', 'Segoe UI', 'Noto Sans Arabic', sans-serif"
  assert(ARABIC_FONT_RE.test(arabicStack), `expected Arabic stack to match ARABIC_FONT_RE: ${arabicStack}`)

  if (failures.length) {
    console.error(`check-controls-live selftest: FAIL\n  ${failures.join('\n  ')}`)
    process.exit(1)
  }
  console.log(`check-controls-live selftest: ok (bad doc-tag ${docTagBad.toFixed(2)}:1 caught, good ${docTagGood.toFixed(2)}:1 passes, opacity-0.6 ${disabledRatio.toFixed(2)}:1 caught, muted status ${statusGood.toFixed(2)}:1 passes, Arabic font regex calibrated)`)
  process.exit(0)
}

if (process.argv.includes('--selftest')) {
  runSelftest()
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer()
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address()
      srv.close(() => resolve(addr.port))
    })
    srv.on('error', reject)
  })
}

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url)
      if (res.ok) return
    } catch {}
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error(`Timed out waiting for ${url}`)
}

function loadPlaywright() {
  const require = createRequire(import.meta.url)
  if (process.env.PLAYWRIGHT_MODULE) return require(process.env.PLAYWRIGHT_MODULE)
  try {
    return require('playwright')
  } catch {
    return require('/Users/nyx/.hermes/node/lib/node_modules/@playwright/cli/node_modules/playwright')
  }
}

const ROUTES = [
  '/',
  '/platform/',
  '/embark/',
  '/wheelhouse/',
  '/customers/vela-nordic/',
  '/portlink/planning/',
  '/portlink/coordination/',
  '/portlink/accounts/',
  '/embark/departures/',
  '/embark/capacity/',
  '/embark/bookings/',
  '/embark/help/',
  '/embark/guides/',
  '/embark/guides/avoid-overbooking-boat-tours/',
  '/help/',
  '/contact/',
  '/nb/',
  '/ar/',
]

const VIEWPORTS = [
  [1440, 900],
  [390, 844],
]

async function auditPage(page, label, route, viewport) {
  return page.evaluate(({ label, route, viewport }) => {
    const issues = []
    const parseRgba = (str) => {
      if (!str || str === 'transparent') return { r: 0, g: 0, b: 0, a: 0 }
      const m = str.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)/i)
      if (!m) return null
      let a = 1
      if (m[4] !== undefined) a = m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4])
      return { r: parseFloat(m[1]), g: parseFloat(m[2]), b: parseFloat(m[3]), a }
    }
    const compositeOver = (fg, bg) => {
      const a = fg.a + bg.a * (1 - fg.a)
      if (a <= 0) return { r: 255, g: 255, b: 255, a: 0 }
      return {
        r: (fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / a,
        g: (fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / a,
        b: (fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / a,
        a,
      }
    }
    const lum = ({ r, g, b }) => {
      const c = (v) => {
        const s = v / 255
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
      }
      return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b)
    }
    const contrast = (fg, bg) => {
      const l1 = lum(fg)
      const l2 = lum(bg)
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
    }
    const effectiveOpacity = (el) => {
      let op = 1
      for (let x = el; x && x.nodeType === 1; x = x.parentElement) {
        const o = parseFloat(getComputedStyle(x).opacity)
        if (!Number.isNaN(o)) op *= o
      }
      return op
    }
    const effectiveBg = (el) => {
      const stack = []
      for (let x = el; x && x.nodeType === 1; x = x.parentElement) {
        const bg = parseRgba(getComputedStyle(x).backgroundColor)
        if (bg && bg.a > 0) stack.push(bg)
      }
      let acc = { r: 255, g: 255, b: 255, a: 1 }
      for (let i = stack.length - 1; i >= 0; i--) acc = compositeOver(stack[i], acc)
      return acc
    }
    const isVisible = (el) => {
      const r = el.getBoundingClientRect()
      if (r.width < 1 || r.height < 1) return false
      for (let x = el; x && x.nodeType === 1; x = x.parentElement) {
        const cs = getComputedStyle(x)
        if (cs.display === 'none' || cs.visibility === 'hidden') return false
        if (x.getAttribute('aria-hidden') === 'true') return false
        if (x.tagName === 'DIALOG' && !x.hasAttribute('open')) return false
        if (x.classList.contains('skip-link')) return false
      }
      if (effectiveOpacity(el) < 0.05) return false
      return true
    }
    const describe = (el) => {
      const tag = el.tagName.toLowerCase()
      const cls = typeof el.className === 'string' && el.className.trim()
        ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
        : ''
      const txt = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 36)
      return `${tag}${cls}${txt ? ` "${txt}"` : ''}`
    }
    const colorsClose = (a, b) =>
      Math.abs(a.r - b.r) < 3 && Math.abs(a.g - b.g) < 3 && Math.abs(a.b - b.b) < 3

    // 1. Horizontal overflow check
    const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth
    if (overflow > 1) {
      issues.push(`[overflow] ${label}: scrollWidth exceeds clientWidth by ${overflow}px`)
    }

    // 2. /ar/ RTL and Arabic font stack check
    if (route === '/ar/') {
      if (document.documentElement.dir !== 'rtl') {
        issues.push(`[rtl] ${label}: expected <html dir="rtl">, got "${document.documentElement.dir}"`)
      }
      const bodyFont = getComputedStyle(document.body).fontFamily
      if (!/Geeza Pro|SF Arabic|Noto Sans Arabic/i.test(bodyFont)) {
        issues.push(`[i18n-font] ${label}: body font-family missing Arabic stack (${bodyFont})`)
      }
    }

    // 3. Controls: padding, typography, disabled states, contrast
    const controls = document.querySelectorAll('a, button, [role="button"]')
    for (const el of controls) {
      if (!isVisible(el)) continue
      const cs = getComputedStyle(el)
      const rect = el.getBoundingClientRect()
      const text = (el.textContent || '').trim()
      const hasText = text.length > 0
      const isDisabled = el.matches(':disabled') || el.getAttribute('aria-disabled') === 'true'
      const inProductReplica = !!el.closest('[data-ui], .pl-shell, .pl-phone, .es-shell, .ps')
      const isSwatch = el.matches('.brandSwatch, .brandSwatchLight, .bp-swatch, .ib-swatch')

      const bg = parseRgba(cs.backgroundColor)
      const parentBg = el.parentElement ? effectiveBg(el.parentElement) : { r: 255, g: 255, b: 255, a: 1 }
      const paintedBg = bg && bg.a > 0.05 && !colorsClose(compositeOver(bg, parentBg), parentBg)
      const borderSides = [
        { w: parseFloat(cs.borderTopWidth) || 0, s: cs.borderTopStyle, c: parseRgba(cs.borderTopColor) },
        { w: parseFloat(cs.borderRightWidth) || 0, s: cs.borderRightStyle, c: parseRgba(cs.borderRightColor) },
        { w: parseFloat(cs.borderBottomWidth) || 0, s: cs.borderBottomStyle, c: parseRgba(cs.borderBottomColor) },
        { w: parseFloat(cs.borderLeftWidth) || 0, s: cs.borderLeftStyle, c: parseRgba(cs.borderLeftColor) },
      ]
      const paintedBorder = borderSides.every((b) => b.w >= 1 && b.s !== 'none' && b.c && b.c.a > 0.05)
      const isPainted = paintedBg || paintedBorder

      const pl = parseFloat(cs.paddingLeft) || 0
      const pr = parseFloat(cs.paddingRight) || 0
      const pt = parseFloat(cs.paddingTop) || 0
      const pb = parseFloat(cs.paddingBottom) || 0
      const fw = parseFloat(cs.fontWeight) || 400

      // 3a. Primary CTA contract (.commit-action, .pl-phone-cta)
      if (el.classList.contains('commit-action') || el.classList.contains('pl-phone-cta')) {
        if (pl < 12 || pr < 12) {
          issues.push(`[cta-padding] ${label}: ${describe(el)} has horizontal padding ${pl}px/${pr}px (< 12px)`)
        }
        if (fw < 600) {
          issues.push(`[cta-weight] ${label}: ${describe(el)} has font-weight ${fw} (< 600)`)
        }
      }

      // 3b. Painted control with text must not have zero horizontal padding
      // Allow cases: unpainted inline text links, icon-only >= 44x44 targets, color swatches,
      // and full-bleed media card links whose inner body child carries >= 12px padding.
      const isMediaCardLink = el.tagName === 'A' && [...el.children].some((child) => {
        const ccs = getComputedStyle(child)
        return (parseFloat(ccs.paddingLeft) || 0) >= 12 && (parseFloat(ccs.paddingRight) || 0) >= 12
      })
      if (isPainted && hasText && !isSwatch && !isMediaCardLink) {
        const minPadX = inProductReplica ? 4 : 8
        if (pl < minPadX || pr < minPadX) {
          issues.push(`[control-padding] ${label}: painted ${describe(el)} has padding-inline ${pl}px/${pr}px (< ${minPadX}px)`)
        }
        const centeredTall = (cs.display.includes('flex') || cs.display.includes('grid')) && rect.height >= 36
        if (pt < 2 && pb < 2 && !centeredTall) {
          issues.push(`[control-padding-y] ${label}: painted ${describe(el)} has padding-block ${pt}px/${pb}px and height ${Math.round(rect.height)}px`)
        }
      }

      // 3c. Mobile menu close button must be styled (not raw zero-padded button)
      if (el.closest('#unified-menu .unified-menu-top') && el.tagName === 'BUTTON') {
        if (pl < 8 || pr < 8 || fw < 600) {
          issues.push(`[menu-close] ${label}: ${describe(el)} unstyled (padding ${pl}/${pr}px, weight ${fw})`)
        }
      }

      // 3d. Disabled controls: no underline, no cursor: pointer, AA contrast
      if (isDisabled) {
        if (cs.textDecorationLine.includes('underline')) {
          issues.push(`[disabled-underline] ${label}: disabled ${describe(el)} has underline`)
        }
        if (cs.cursor === 'pointer') {
          issues.push(`[disabled-cursor] ${label}: disabled ${describe(el)} still has cursor: pointer`)
        }
      }

      // 3e. Contrast on painted buttons, disabled buttons, and .interactive-link
      if (hasText && !isSwatch && (isPainted || isDisabled || el.classList.contains('interactive-link'))) {
        const fgRaw = parseRgba(cs.color)
        if (fgRaw) {
          const op = effectiveOpacity(el)
          const elBg = effectiveBg(el)
          const fgEff = compositeOver({ ...fgRaw, a: fgRaw.a * op }, elBg)
          const ratio = contrast(fgEff, elBg)
          const fs = parseFloat(cs.fontSize) || 16
          const isLarge = fs >= 24 || (fs >= 18.66 && fw >= 700)
          const minRatio = isLarge ? 3.0 : 4.5
          if (ratio < minRatio) {
            issues.push(`[contrast] ${label}: ${describe(el)} contrast ${ratio.toFixed(2)}:1 (< ${minRatio}:1)`)
          }
        }
      }
    }

    // 4. Badges, chips, and status notices WCAG AA contrast
    const badges = document.querySelectorAll('.doc-tag, .pl-chip, .pls-chip, .es-chip, .ps-chip, .u-task-status')
    for (const el of badges) {
      if (!isVisible(el)) continue
      const text = (el.textContent || '').trim()
      if (!text) continue
      const cs = getComputedStyle(el)
      const fgRaw = parseRgba(cs.color)
      if (!fgRaw) continue
      const op = effectiveOpacity(el)
      const elBg = effectiveBg(el)
      const fgEff = compositeOver({ ...fgRaw, a: fgRaw.a * op }, elBg)
      const ratio = contrast(fgEff, elBg)
      if (ratio < 4.5) {
        issues.push(`[badge-contrast] ${label}: ${describe(el)} contrast ${ratio.toFixed(2)}:1 (< 4.5:1)`)
      }
    }

    // 5. Flex action rows must not leave align-items: normal
    const flexSelectors = [
      '.u-next', '.wh-buttons', '.u-role-tabs', '.u-router-links',
      '.doc-switcher', '.doc-jump', '.ev-choice-row', '.ev-pay-toggle',
      '.bp-actions', '.es-filter-row',
    ]
    for (const sel of flexSelectors) {
      for (const el of document.querySelectorAll(sel)) {
        if (!isVisible(el)) continue
        const cs = getComputedStyle(el)
        if (cs.display.includes('flex') && cs.flexDirection.startsWith('row') && cs.alignItems === 'normal') {
          issues.push(`[flex-align] ${label}: ${sel} has align-items: normal (expected center)`)
        }
      }
    }

    return issues
  }, { label, route, viewport })
}

// Exercise the jump while the motion layer is still settling. The form must stay mounted.
async function checkOfficeVisit(page, label, stay = 0) {
  const name = page.locator('#contact-form input[autocomplete="name"]')
  await name.fill('Test visitor')
  await page.locator('a[href="#where-we-are"]').press('Enter')
  const office = page.locator('#where-we-are')
  await page.waitForFunction(() => {
    const section = document.querySelector('#where-we-are')
    return section && Math.abs(section.getBoundingClientRect().top - parseFloat(getComputedStyle(section).scrollMarginTop)) < 3
  }, null, { timeout: 5000 })
  await office.locator('img').evaluate(img => img.decode())
  const map = new URL(await office.locator('a[href^="https://www.google.com/maps/dir/"]').getAttribute('href'))
  if (map.searchParams.get('destination') !== 'Schweigaards gate 15, 0191 Oslo, Norway') {
    throw new Error(`${label}: directions miss the office address`)
  }
  if (stay) await page.waitForTimeout(stay)
  await office.locator('a[href="#contact-form"]').press('Enter')
  await page.waitForFunction(() => document.querySelector('#contact-form')?.getBoundingClientRect().top >= 0,
    null, { timeout: 5000 })
  if (await name.inputValue() !== 'Test visitor') throw new Error(`${label}: office visit cleared the enquiry`)
}

/**
 * The two races that stopped these jumps short on a phone, provoked on purpose instead of left to a slow runner:
 *  - way there, CPU 8x slower: Chromium drops the jump while the field's smooth focus scroll still runs
 *    (about three of four visits without the fix in UnifiedMotion, hence four visits);
 *  - way back, about 200 ms after landing: ScrollTrigger's deferred refresh cancels the jump.
 */
const OFFICE_RACES = [
  ...Array.from({ length: 4 }, () => ({ rate: 8, stay: 0 })),
  ...[180, 200, 220].map(stay => ({ rate: 1, stay })),
]

async function checkOfficeRaces(browser, baseUrl, [width, height]) {
  for (const { rate, stay } of OFFICE_RACES) {
    const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'no-preference' })
    await ctx.addCookies([{ name: 'pl_consent', value: 'v4.1.analytics-0_remember-0', url: baseUrl }])
    const page = await ctx.newPage()
    const cdp = await ctx.newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate })
    await page.goto(baseUrl + '/contact/?product=embark')
    await page.getByTestId('contact-product-context').waitFor({ timeout: 15000 })
    await checkOfficeVisit(page, `${width}x${height} /contact/ cpu ${rate}x stay ${stay}`, stay)
    await ctx.close()
  }
}

async function main() {
  let baseUrl = process.env.BASE
  let server = null

  if (!baseUrl) {
    if (!existsSync(path.join(ROOT, '.next'))) {
      console.error('check-controls-live: .next build missing; run `npm run build` first or set BASE=')
      process.exit(1)
    }
    const port = await getFreePort()
    baseUrl = `http://127.0.0.1:${port}`
    server = spawn(process.execPath, [path.join(ROOT, 'node_modules/next/dist/bin/next'), 'start', '-H', '127.0.0.1', '-p', String(port)], {
      cwd: ROOT,
      stdio: 'ignore',
    })
    await waitForServer(baseUrl)
  }

  const pw = loadPlaywright()
  const browser = await pw.chromium.launch()
  const allIssues = []
  let pagesChecked = 0

  try {
    for (const [w, h] of VIEWPORTS) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })
      await ctx.addCookies([{ name: 'pl_consent', value: 'v4.1.analytics-0_remember-0', url: baseUrl }])
      const page = await ctx.newPage()

      for (const route of ROUTES) {
        const res = await page.goto(baseUrl + route, { waitUntil: 'load' })
        const label = `${w}x${h} ${route}`
        if (!res || res.status() !== 200) {
          allIssues.push(`[http-status] ${label}: expected HTTP 200, got ${res ? res.status() : 'no response'}`)
          pagesChecked++
          continue
        }
        const issues = await auditPage(page, label, route, [w, h])
        allIssues.push(...issues)
        pagesChecked++

        // Interactive check 1: open Demo modal on /portlink/planning/ at desktop
        if (w === 1440 && route === '/portlink/planning/') {
          const demoBtn = page.locator('.u-next .commit-action').first()
          if (!(await demoBtn.count())) {
            allIssues.push(`[modal-open] ${label}: missing .u-next .commit-action trigger`)
            pagesChecked++
          } else {
            await demoBtn.click()
            const opened = await page.waitForSelector('dialog[open]', { timeout: 5000 }).then(() => true, () => false)
            if (!opened) {
              allIssues.push(`[modal-open] ${label}: dialog[open] did not open after clicking trigger`)
              pagesChecked++
            } else {
              const modalIssues = await auditPage(page, `${label} [demo-modal]`, route, [w, h])
              allIssues.push(...modalIssues)
              pagesChecked++
              await page.keyboard.press('Escape')
            }
          }
        }

        // Interactive check 2: open Mobile menu on / at 390x844
        if (w === 390 && route === '/') {
          const menuBtn = page.locator('.unified-menu-trigger').first()
          if (!(await menuBtn.count()) || !(await menuBtn.isVisible())) {
            allIssues.push(`[menu-open] ${label}: missing or hidden .unified-menu-trigger`)
            pagesChecked++
          } else {
            await menuBtn.click()
            const opened = await page.waitForSelector('#unified-menu[open]', { timeout: 5000 }).then(() => true, () => false)
            if (!opened) {
              allIssues.push(`[menu-open] ${label}: #unified-menu[open] did not open after clicking trigger`)
              pagesChecked++
            } else {
              const menuIssues = await auditPage(page, `${label} [mobile-menu]`, route, [w, h])
              allIssues.push(...menuIssues)
              pagesChecked++
              await page.keyboard.press('Escape')
            }
          }
        }
      }

      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await page.goto(baseUrl + '/contact/?product=embark')
      await page.getByTestId('contact-product-context').waitFor({ timeout: 5000 })
      await checkOfficeVisit(page, `${w}x${h} /contact/`)
      pagesChecked++
      await ctx.close()
      if (w === 390) {
        await checkOfficeRaces(browser, baseUrl, [w, h])
        pagesChecked++
      }
    }
  } finally {
    await browser.close()
    if (server) server.kill('SIGTERM')
  }

  if (allIssues.length) {
    console.error(`check-controls-live: FAIL (${allIssues.length} issues across ${pagesChecked} views)`)
    for (const i of allIssues) console.error(`  ${i}`)
    process.exit(1)
  }
  console.log(`check-controls-live: PASS (0 issues across ${pagesChecked} views)`)
}

main().catch((err) => {
  console.error('check-controls-live: ERROR', err)
  process.exit(1)
})
