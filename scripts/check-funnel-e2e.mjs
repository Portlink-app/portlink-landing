#!/usr/bin/env node
/**
 * Focused Playwright funnel E2E check against a local production `next start` server on 127.0.0.1.
 * Covers:
 *   1. / -> Products menu -> /embark/ -> /embark/help/ -> DocSearch ("vipps") -> article -> /contact/?product=embark
 *   2. /contact/?product=embark|platform|wheelhouse product & intent pre-selection
 *   3. BrandPanel ("Hurtigruten" + #d52b1e) persistence across reload and prefill on /contact/
 *   4. /start/?product=embark default 307 -> /#access and /api/access/ empty-body 400 validation
 *   5. 390x844 mobile menu toggle + 0 horizontal overflow + 0 console/page errors
 */
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createServer } from 'node:net'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const require = createRequire(import.meta.url)

let pw
if (process.env.PLAYWRIGHT_MODULE) pw = require(process.env.PLAYWRIGHT_MODULE)
else try { pw = require('playwright') } catch { pw = require('/Users/nyx/.hermes/node/lib/node_modules/@playwright/cli/node_modules/playwright') }

async function getFreePort() {
  const srv = createServer()
  await new Promise((resolve) => srv.listen(0, '127.0.0.1', resolve))
  const { port } = srv.address()
  await new Promise((resolve) => srv.close(resolve))
  return port
}

async function startServer() {
  if (process.env.BASE) return { base: process.env.BASE.replace(/\/$/, ''), stop: async () => {} }
  if (!existsSync(join(ROOT, '.next', 'BUILD_ID'))) {
    throw new Error('No production build found at .next/BUILD_ID. Run `npm run build` first.')
  }
  const port = await getFreePort()
  const base = `http://127.0.0.1:${port}`
  const server = spawn(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port)],
    { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] },
  )
  let output = ''
  server.stdout.on('data', (chunk) => { output += chunk })
  server.stderr.on('data', (chunk) => { output += chunk })
  const exited = new Promise((resolve) => server.once('exit', resolve))

  let ready = false
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw new Error(`Next server exited early: ${output}`)
    try {
      const res = await fetch(`${base}/`, { redirect: 'manual', signal: AbortSignal.timeout(2000) })
      if (res.status === 200) { ready = true; break }
    } catch {
      await delay(200)
    }
  }
  if (!ready) {
    server.kill('SIGKILL')
    await exited
    throw new Error(`Next server did not become ready at ${base}: ${output}`)
  }

  return {
    base,
    stop: async () => {
      if (server.exitCode !== null) return
      server.kill('SIGTERM')
      const timer = setTimeout(() => server.kill('SIGKILL'), 5000)
      await exited
      clearTimeout(timer)
    },
  }
}

const { base, stop } = await startServer()
const browser = await pw.chromium.launch()
const consoleErrors = []
const pageErrors = []

const attachListeners = (page) => {
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(`${page.url()}: ${msg.text()}`)
  })
  page.on('pageerror', (err) => {
    pageErrors.push(`${page.url()}: ${err.message}`)
  })
}

try {
  // 1. Desktop funnel: / -> Products menu -> /embark/ -> /embark/help/ -> DocSearch -> article -> /contact/?product=embark
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  await desktop.addCookies([{ name: 'pl_consent', value: 'v4.1.analytics-0_remember-0', url: base }])
  const page = await desktop.newPage()
  attachListeners(page)

  await page.goto(`${base}/`, { waitUntil: 'load' })
  await page.locator('details.unified-products summary').click()
  await page.locator('.unified-products-panel a[href="/embark/"]').click()
  await page.waitForURL('**/embark/')
  assert.match(await page.locator('h1').textContent(), /Tour bookings and check-in/i)

  await page.locator('#help-and-guides a[href="/embark/help/"]').click()
  await page.waitForURL('**/embark/help/')

  const searchInput = page.locator('#embark-doc-search')
  await searchInput.fill('vipps')
  const firstResult = page.locator('.doc-search-results a').first()
  await firstResult.waitFor({ state: 'visible' })
  const articleHref = await firstResult.getAttribute('href')
  assert.ok(articleHref && articleHref.includes('/embark/'), `Unexpected Vipps search href: ${articleHref}`)
  await firstResult.click()
  await page.waitForURL(`**${articleHref}`)

  await page.locator('a[href="/contact/?product=embark"]').first().click()
  await page.waitForURL('**/contact/?product=embark')

  const pilotRadio = page.locator('input[type="radio"][value="pilot"]')
  await pilotRadio.waitFor({ state: 'visible' })
  await page.locator('[data-testid="contact-product-context"]').waitFor({ state: 'visible' })
  assert.equal(await pilotRadio.isChecked(), true, 'pilot intent radio should be checked for ?product=embark')

  const productSelect = page.locator('select:has(option[value="embark"])')
  assert.equal(await productSelect.inputValue(), 'embark', 'product select should pre-select embark')

  const orgSelect = page.locator('select:has(option[value="Tour Operator"])')
  assert.equal(await orgSelect.inputValue(), 'Tour Operator', 'organisation type should pre-select Tour Operator for Embark')

  // Verify ?product=platform and ?product=wheelhouse pre-selection as well
  for (const [product, expectedText] of [['platform', /Portlink Platform/], ['wheelhouse', /Wheelhouse/]]) {
    await page.goto(`${base}/contact/?product=${product}`, { waitUntil: 'load' })
    await page.locator('[data-testid="contact-product-context"]').waitFor({ state: 'visible' })
    assert.equal(await page.locator('input[type="radio"][value="pilot"]').isChecked(), true, `${product}: pilot radio should be checked`)
    assert.equal(await page.locator('select:has(option[value="embark"])').inputValue(), product, `${product}: product select mismatch`)
    assert.match(await page.locator('[data-testid="contact-product-context"]').textContent(), expectedText)
  }

  // 2. InlineBrandBar persistence across navigation/reload
  await page.goto(`${base}/`, { waitUntil: 'load' })
  const brandBar = page.locator('[data-testid="inline-brand-bar"]').first()
  await brandBar.locator('input[autocomplete="organization"]').fill('Hurtigruten')
  const hexInput = brandBar.locator('input[placeholder="#173b57"]')
  await hexInput.fill('#d52b1e')
  await hexInput.blur()

  await page.goto(`${base}/contact/?product=embark`, { waitUntil: 'load' })
  const companyField = page.locator('input[autocomplete="organization"]')
  assert.equal(await companyField.inputValue(), 'Hurtigruten', 'Company input should prefill from InlineBrandBar')
  const brandColourHint = page.locator('[data-testid="access-brand-colour"]')
  await brandColourHint.waitFor({ state: 'visible' })
  assert.match(await brandColourHint.textContent(), /#d52b1e/i)

  const storedBrand = await page.evaluate(() => JSON.parse(localStorage.getItem('portlink:acquisition:v1:brand') || 'null'))
  assert.equal(storedBrand?.brand?.companyName, 'Hurtigruten')
  assert.equal(storedBrand?.brand?.brandColor, '#d52b1e')

  // 2b. Interactive Embark demo (#demo-departures) -> interact -> bookings widget -> clean walkthrough handoff (self-serve off)
  await page.goto(`${base}/embark/#demo-departures`, { waitUntil: 'load' })
  const demoDialog = page.locator('[data-testid="product-demo-dialog"]')
  await demoDialog.waitFor({ state: 'visible' })
  assert.match(await demoDialog.locator('[data-testid="demo-header-signup-cta"]').textContent(), /Request a walkthrough/i, 'Demo CTA must say Request a walkthrough when self-serve is disabled')
  assert.match(await demoDialog.locator('[data-testid="demo-nav-signup"]').textContent(), /Request a walkthrough/i, 'Demo nav tab must say Request a walkthrough when self-serve is disabled')
  const departureStudio = demoDialog.locator('[data-testid="embark-departure-studio"]')
  await departureStudio.waitFor({ state: 'visible' })
  await departureStudio.getByRole('button', { name: /10-seat Coastal Kayaks/i }).click()
  await departureStudio.locator('[data-testid="dispatch-capacity-warning"]').waitFor({ state: 'visible' })
  await departureStudio.getByRole('button', { name: /MS Fjordsyn \(24 seats\)/i }).click()
  assert.equal(await departureStudio.locator('[data-testid="dispatch-capacity-warning"]').count(), 0, 'Upgrading vessel should resolve capacity conflict')

  await demoDialog.locator('button[data-topic="bookings"]').click()
  const demoWidget = demoDialog.locator('[data-testid="embark-widget-preview"]')
  await demoWidget.waitFor({ state: 'visible' })
  await demoWidget.locator('.ev-widget-cta').click()
  assert.match(await demoWidget.locator('.ev-widget-status').textContent(), /Sample hold active/i)

  await demoDialog.locator('[data-testid="demo-header-signup-cta"]').click()
  const signupPanel = demoDialog.locator('[data-testid="demo-signup-transition"]')
  await signupPanel.waitFor({ state: 'visible' })
  assert.match(await signupPanel.locator('[data-testid="demo-walkthrough-card"] h4').textContent(), /Request an Embark walkthrough/i, 'Embark walkthrough panel must be titled Request an Embark walkthrough')
  assert.equal(await signupPanel.locator('input[autocomplete="organization"]').count(), 1, 'Walkthrough panel must not duplicate the company name input beside ContactForm')
  const signupCompany = signupPanel.locator('form[name="contact-who"] input[autocomplete="organization"]')
  assert.equal(await signupCompany.inputValue(), 'Hurtigruten', 'Demo walkthrough form should prefill visitor company name')
  const signupOrg = signupPanel.locator('form[name="contact-who"] select:has(option[value="Tour Operator"])')
  assert.equal(await signupOrg.inputValue(), 'Tour Operator', 'Embark demo walkthrough form should preselect Tour Operator')

  // 2c. Interactive Platform demo (#demo-planning) -> role switcher -> coordination -> walkthrough handoff
  await page.goto(`${base}/platform/#demo-planning`, { waitUntil: 'load' })
  await demoDialog.waitFor({ state: 'visible' })
  await demoDialog.locator('[data-testid="portlink-live-workspace-sample"]').waitFor({ state: 'visible' })
  await demoDialog.locator('button[data-topic="coordination"]').click()
  await demoDialog.locator('[data-testid="platform-coordination-studio"]').waitFor({ state: 'visible' })
  await demoDialog.locator('[data-testid="demo-nav-signup"]').click()
  await signupPanel.waitFor({ state: 'visible' })
  assert.match(await signupPanel.locator('[data-testid="demo-walkthrough-card"] h4').textContent(), /Request a Portlink Platform walkthrough/i, 'Platform walkthrough panel must be titled Request a Portlink Platform walkthrough')
  assert.equal(await signupPanel.locator('input[autocomplete="organization"]').count(), 1, 'Platform walkthrough panel must not duplicate the company name input')
  await desktop.close()

  // 2d. Non-reduced-motion desktop (1440x900, Lenis active): real mouse.wheel scroll inside demo dialog + restore on close
  const motionDesktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
  await motionDesktop.addCookies([{ name: 'pl_consent', value: 'v4.1.analytics-0_remember-0', url: base }])
  const motionPage = await motionDesktop.newPage()
  attachListeners(motionPage)

  await motionPage.goto(`${base}/embark/#demo-departures`, { waitUntil: 'load' })
  const motionDialog = motionPage.locator('[data-testid="product-demo-dialog"]')
  await motionDialog.waitFor({ state: 'visible' })
  await motionDialog.locator('[data-testid="embark-departure-studio"]').waitFor({ state: 'visible' })
  await motionPage.waitForFunction(() => document.documentElement.classList.contains('lenis'), null, { timeout: 5000 })

  const departuresBefore = await motionPage.evaluate(() => {
    const dlg = document.querySelector('[data-testid="product-demo-dialog"]')
    return { scrollTop: dlg?.scrollTop ?? 0, scrollHeight: dlg?.scrollHeight ?? 0, clientHeight: dlg?.clientHeight ?? 0, windowScrollY: window.scrollY }
  })
  assert.ok(departuresBefore.scrollHeight > departuresBefore.clientHeight, `Expected #demo-departures to overflow vertically (${departuresBefore.scrollHeight} <= ${departuresBefore.clientHeight})`)

  await motionPage.mouse.move(720, 450)
  await motionPage.mouse.wheel(0, 600)
  await motionPage.waitForTimeout(300)

  const departuresAfter = await motionPage.evaluate(() => {
    const dlg = document.querySelector('[data-testid="product-demo-dialog"]')
    return { scrollTop: dlg?.scrollTop ?? 0, windowScrollY: window.scrollY }
  })
  assert.ok(departuresAfter.scrollTop > 100, `#demo-departures dialog should scroll on mouse.wheel with Lenis active (got scrollTop=${departuresAfter.scrollTop})`)
  assert.equal(departuresAfter.windowScrollY, 0, `Background page should stay locked while #demo-departures is open (got window.scrollY=${departuresAfter.windowScrollY})`)

  // Switch to #demo-signup and verify scrolling when content exceeds viewport
  await motionDialog.locator('[data-testid="demo-header-signup-cta"]').click()
  await motionDialog.locator('[data-testid="demo-signup-transition"]').waitFor({ state: 'visible' })
  await motionPage.waitForTimeout(150)

  const signupMetrics = await motionPage.evaluate(() => {
    const dlg = document.querySelector('[data-testid="product-demo-dialog"]')
    return { scrollTop: dlg?.scrollTop ?? 0, scrollHeight: dlg?.scrollHeight ?? 0, clientHeight: dlg?.clientHeight ?? 0 }
  })
  if (signupMetrics.scrollHeight > signupMetrics.clientHeight) {
    await motionPage.mouse.move(720, 450)
    await motionPage.mouse.wheel(0, 600)
    await motionPage.waitForTimeout(300)
    const signupAfter = await motionPage.evaluate(() => {
      const dlg = document.querySelector('[data-testid="product-demo-dialog"]')
      return { scrollTop: dlg?.scrollTop ?? 0, windowScrollY: window.scrollY }
    })
    const expectedMin = Math.min(100, signupMetrics.scrollHeight - signupMetrics.clientHeight - 4)
    assert.ok(signupAfter.scrollTop >= expectedMin, `#demo-signup dialog should scroll on mouse.wheel with Lenis active (got scrollTop=${signupAfter.scrollTop}, expected >=${expectedMin})`)
    assert.equal(signupAfter.windowScrollY, 0, `Background page should stay locked while #demo-signup is open (got window.scrollY=${signupAfter.windowScrollY})`)
  }

  // Close dialog and verify normal page scrolling via Lenis is restored
  await motionDialog.locator('button[aria-label="Close demo"]').click()
  await motionDialog.waitFor({ state: 'detached' })
  await motionPage.waitForTimeout(150)

  await motionPage.mouse.move(720, 450)
  await motionPage.mouse.wheel(0, 600)
  await motionPage.waitForFunction(() => window.scrollY > 100, null, { timeout: 3000 })
  const restoredScrollY = await motionPage.evaluate(() => window.scrollY)
  assert.ok(restoredScrollY > 100, `Page scroll should be restored after closing demo dialog (got window.scrollY=${restoredScrollY})`)
  await motionDesktop.close()

  // 3. HTTP checks: /start/?product=embark default 307 -> /#access and /api/access/ empty 400 validation
  const startRes = await fetch(`${base}/start/?product=embark`, { redirect: 'manual', signal: AbortSignal.timeout(5000) })
  assert.equal(startRes.status, 307, '/start/?product=embark should return 307 by default')
  assert.equal(startRes.headers.get('location'), '/#access')
  assert.equal(startRes.headers.get('cache-control'), 'private, no-store')

  const apiRes = await fetch(`${base}/api/access/`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({}),
    signal: AbortSignal.timeout(5000),
  })
  assert.equal(apiRes.status, 400, '/api/access/ should return 400 on empty payload')
  const apiJson = await apiRes.json()
  assert.ok(typeof apiJson?.error === 'string' && apiJson.error.length > 0, '400 response should include validation error')

  // 4. Mobile 390x844 nav toggle & zero overflow across funnel routes
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  await mobile.addCookies([{ name: 'pl_consent', value: 'v4.1.analytics-0_remember-0', url: base }])
  const mPage = await mobile.newPage()
  attachListeners(mPage)

  await mPage.goto(`${base}/`, { waitUntil: 'load' })
  const menuTrigger = mPage.locator('button.unified-menu-trigger')
  await menuTrigger.click()
  const dialog = mPage.locator('#unified-menu')
  await dialog.waitFor({ state: 'visible' })
  assert.equal(await dialog.evaluate((el) => el.hasAttribute('open')), true, 'mobile menu dialog should open')
  await dialog.locator('button', { hasText: 'Close menu' }).click()
  assert.equal(await dialog.evaluate((el) => el.hasAttribute('open')), false, 'mobile menu dialog should close')

  for (const route of ['/', '/embark/', '/embark/help/', '/contact/?product=embark']) {
    await mPage.goto(`${base}${route}`, { waitUntil: 'load' })
    const overflow = await mPage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    assert.ok(overflow <= 0, `Horizontal overflow at 390px on ${route}: ${overflow}px`)
  }
  await mobile.close()

  assert.deepEqual(consoleErrors, [], `Console errors observed:\n${consoleErrors.join('\n')}`)
  assert.deepEqual(pageErrors, [], `Page errors observed:\n${pageErrors.join('\n')}`)
  console.log('check:funnel-e2e PASS: / -> Embark -> Help -> DocSearch("vipps") -> /contact/?product=embark|platform|wheelhouse, BrandPanel persistence, /start/ 307, /api/access/ 400, 390px mobile menu & 0 overflow, 0 console/page errors.')
} finally {
  await browser.close()
  await stop()
}
