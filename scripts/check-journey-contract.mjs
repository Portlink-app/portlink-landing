import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { brandScope, contrastRatio, customerBrand } from '../lib/customer-brand.ts'
import { demoRecord, topics } from '../components/acquisition/journey-content.ts'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8')

for (const audience of ['cruise', 'agent', 'tour']) {
  for (const topic of topics.platform) {
    const record = demoRecord('platform', audience, topic.id, false)
    assert.ok(record.title && record.rows.length && record.action)
    if (topic.id === 'planning' && audience !== 'cruise') assert.ok(record.unavailable)
    else if (topic.id === 'accounts' && audience === 'tour') assert.ok(record.unavailable)
    else assert.equal(record.unavailable, undefined)
    if (topic.id === 'coordination') {
      assert.ok(record.title.includes(audience === 'tour' ? 'Shore quote' : 'Service record'))
    }
  }
}

assert.equal(new Set(topics.embark.map((t) => demoRecord('embark', 'operator', t.id, false).action)).size, 3)

for (let n = 0; n <= 255; n += 5) {
  const hex = '#' + n.toString(16).padStart(2, '0').repeat(3)
  const brand = customerBrand(hex)
  assert.equal(brand.requested, hex)
  assert.equal(brand.effective, hex)
  assert.ok(contrastRatio(brand.fill, brand.onFill) >= 4.5)
}
for (const hex of ['#ffffff', '#000000', '#00ff00', '#ff0000', '#0000ff', '#965a28', '#be4412', '#0f766e']) {
  const b = customerBrand(hex)
  assert.ok(contrastRatio(b.fill, b.onFill) >= 4.5)
}

// Derived visitor-brand colours hold their contrast for any colour (BrandPanel, 27.11.2026).
for (let r = 0; r < 256; r += 51) for (let g = 0; g < 256; g += 51) for (let b = 0; b < 256; b += 51) {
  const hex = '#' + [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')
  const x = customerBrand(hex)
  assert.equal(x.effective, hex, 'the requested colour is preserved')
  assert.ok(contrastRatio(x.surface, x.onSurface) >= 4.5, `${hex}: fill text`)
  assert.ok(contrastRatio(x.ink, '#ffffff') >= 4.5 && contrastRatio(x.ink, x.tint) >= 4.5, `${hex}: accent on white and tint`)
  assert.ok(contrastRatio(x.surface, '#ffffff') >= 1.35, `${hex}: fill visible on white`)
  assert.ok(contrastRatio(x.fill, x.onFill) >= 4.5, `${hex}: text on the exact requested colour`)
  assert.ok(contrastRatio(x.inkOnDark, '#0b1f33') >= 4.5 && contrastRatio(x.inkOnDark, '#0e284a') >= 4.5, `${hex}: accent on navy grounds`)
}
assert.equal(brandScope(''), undefined, 'no chosen colour leaves every sample on its designed default')
assert.equal(brandScope('url(x)'), undefined)

// Verify Stage 1 D14 restoration + topic deep-links (the personalisation section became the Your brand panel, below)
const homePage = read('app/(default)/page.tsx')
for (const token of ['<Showreel />', 'id="suite"', 'id="roles"', 'id="company"', 'id="pain"', 'id="ecosystem"', '<PlatformExplorer />', '<TeamProofSection />', '<AccessSection']) {
  assert.ok(homePage.includes(token), `app/(default)/page.tsx missing required composition token: ${token}`)
}
assert.ok(!homePage.includes('<AcquisitionOpening'), 'app/(default)/page.tsx must not mount <AcquisitionOpening />')
// The showreel must keep the reader-facing hero in server HTML: a real h1, the primary action and both
// in-page destinations, and its decorative layers out of the accessibility tree (DIRECTION.md showreel).
const showreel = read('components/showreel/Showreel.tsx')
for (const token of ['<h1 id="hero-title"', 'data-unified-primary', 'href="#access"', 'href="#suite"', 'className="sr-lead"']) {
  assert.ok(showreel.includes(token), `Showreel.tsx missing required hero token: ${token}`)
}
assert.ok(!/['"]use client['"]/.test(showreel), 'Showreel.tsx must stay a server component so the hero is in server HTML')
assert.ok((showreel.match(/aria-hidden="true"/g) ?? []).length >= 8, 'Showreel decorative layers must be aria-hidden')
assert.ok(!/<h[2-6]/.test(showreel), 'Showreel decorative layers must not add headings')

// Product routes are thin mounts of a shared page. Each mount is asserted, then the page it
// mounts plus its chapters (comments stripped, so prose can never satisfy a token).
const code = (rel) => read(rel).replace(/\/\*[\s\S]*?\*\//g, '')
function composed(routes, name) {
  for (const route of routes) {
    const src = code(`app/(default)/(product)/${route}/page.tsx`)
    assert.ok(src.includes(`import ${name}Page from '@/components/unified/${name}Page'`) && src.includes(`export default ${name}Page`), `app/(default)/(product)/${route}/page.tsx must mount ${name}Page`)
  }
  const page = code(`components/unified/${name}Page.tsx`)
  assert.ok(page.includes(`<${name}Chapters />`), `${name}Page must mount its chapters`)
  return page + code(`components/unified/${name}Chapters.tsx`)
}

// First-chapter assets reach the page through the media registry. Hold the whole chain:
// registry entry -> d14() takes the desktop master -> page renders it -> evidence uses that src.
const media = code('lib/unified-media.ts')
assert.ok(/function d14\([\s\S]*?src: asset\.desktop,/.test(media), 'd14() must publish the desktop master')
// Every capture box renders through CaptureFrame (fix step 3, one engine), which renders the registry source.
assert.ok(code('components/unified/CaptureFrame.tsx').includes('src={asset.src}'), 'CaptureFrame must render the registry source')
assert.ok(code('components/unified/ProductEvidence.tsx').includes('<CaptureFrame asset={asset}'), 'ProductEvidence must render through CaptureFrame')
assert.ok(code('components/unified/CameraStage.tsx').includes('<CaptureFrame asset={asset}'), 'CameraStage must render through CaptureFrame')

const portlinkPage = composed(['portlink', 'platform'], 'Platform')
assert.ok(/const gangway = PORTLINK_D14_ASSETS\.ch4GangwaySignoff\b/.test(media) && /gangway: d14\(\{ desktop: gangway\.mobile,/.test(media), 'gangway must stay the ch4 gangway phone capture')
assert.ok(/readiness: d14\(\{ \.\.\.PORTLINK_D14_ASSETS\.ch1Hero,/.test(media), 'readiness must stay the Platform ch1Hero asset')
for (const token of [
  'id="overview"',
  'id="live-record"',
  'id="voyage-ais"',
  'id="gangway-signoff"',
  'id="pda-fda"',
  'id="demo"',
  '<PortlinkLiveWorkspaceSample />',
  'liveSurface="platform-readiness"',
  '<PlatformVoyageSurface />',
  '<PlatformGangwayMobileSurface />',
  '<PortlinkPdaFdaDiffSample />',
  '<PlatformDeploymentSurface />',
  'id="roles"',
  'id="workspace"',
  'id="planning"',
  'id="memory"',
  'id="finance"',
  "id: 'cruise'",
  "id: 'agent'",
  "id: 'dmc'",
  "id: 'vessel'",
  'resolveAcquisitionEntry(',
  'topicId="planning"',
  'topicId="coordination"',
  'topicId="accounts"',
]) {
  assert.ok(portlinkPage.includes(token), `Platform composition missing required live surface token: ${token}`)
}
assert.ok(code('components/platform-surfaces/PlatformVoyageSurface.tsx').includes('PORTLINK_D14_ASSETS.ch3VoyageAis.filmBase'), 'PlatformVoyageSurface must mount the Kystverket voyage Film')
assert.ok(code('components/platform-surfaces/PlatformAppShell.tsx').includes('<VisitorName'), 'PlatformAppShell must render VisitorName')
for (const rel of [
  'components/platform-surfaces/PlatformAppShell.tsx',
  'components/platform-surfaces/PlatformReadinessSurface.tsx',
  'components/platform-surfaces/PlatformVoyageSurface.tsx',
  'components/platform-surfaces/PlatformGangwayMobileSurface.tsx',
  'components/platform-surfaces/PlatformDeploymentSurface.tsx',
  'components/wheelhouse-surfaces/WheelhouseBoardSurface.tsx',
  'components/wheelhouse-surfaces/WheelhouseTimelineSurface.tsx',
  'components/wheelhouse-surfaces/WheelhouseCalendarSurface.tsx',
  'components/wheelhouse-surfaces/WheelhousePipelineSurface.tsx',
  'components/wheelhouse-surfaces/WheelhouseMobileSurface.tsx',
]) {
  assert.ok(!code(rel).includes('data-brand-scope'), `${rel} must not tint operator chrome with data-brand-scope`)
}

const embarkPage = composed(['embark'], 'Embark') + code('components/unified/Hero.tsx')
for (const token of [
  'id="hero"',
  'id="quay-checkin"',
  'id="dispatch"',
  'id="paid-before"',
  'id="cruise-bridge"',
  'id="demo"',
  '<ProductMark product="embark"',
  '<EmbarkQuayCheckInSample />',
  'liveSurface="embark-departures"',
  '<EmbarkDispatchSurface />',
  '<EmbarkWidgetInvoicesSurface />',
  'id="bookings"',
  'id="payments"',
  'id="trade"',
  'id="tasks"',
  'id="pricing"',
  '<EmbarkCruiseTradeBridge />',
  '<EmbarkSeasonSurface />',
  'topicId="capacity"',
  'topicId="departures"',
  'topicId="bookings"',
]) {
  assert.ok(embarkPage.includes(token), `Embark composition missing required live surface token: ${token}`)
}
assert.ok(homePage.includes('<EmbarkDeparturesSurface') && homePage.includes('<PlatformReadinessSurface') && homePage.includes('<WheelhouseBoardSurface') && homePage.includes('<PlatformDeploymentSurface'), 'app/(default)/page.tsx must mount live Embark, Platform and Wheelhouse surfaces')
assert.ok(code('components/embark-surfaces/LiveAppShell.tsx').includes('<VisitorName'), 'LiveAppShell must render VisitorName')
assert.ok(code('components/embark-surfaces/EmbarkWidgetInvoicesSurface.tsx').includes('data-brand-scope=""') && code('components/embark-surfaces/EmbarkWidgetInvoicesSurface.tsx').includes('<VisitorName'), 'EmbarkWidgetInvoicesSurface must opt its booking widget into data-brand-scope and VisitorName')

const wheelhouseRoute = code('app/(default)/(product)/wheelhouse/page.tsx')
assert.ok(wheelhouseRoute.includes("import WheelhousePage from '@/components/unified/WheelhousePage'") && wheelhouseRoute.includes('export default WheelhousePage'), 'app/(default)/(product)/wheelhouse/page.tsx must mount WheelhousePage')
const wheelhousePage = code('components/unified/WheelhousePage.tsx')
for (const token of ['id="today"', 'id="automation"', 'id="records"', 'id="views"', 'id="pipeline"', 'id="iphone"', '<WheelhouseAutomationSample />', 'liveSurface="wheelhouse-board"', '<WheelhouseTimelineSurface', '<WheelhouseCalendarSurface', '<WheelhousePipelineSurface', '<WheelhouseMobileSurface', '<AccessSection']) {
  assert.ok(wheelhousePage.includes(token), `Wheelhouse composition missing required token: ${token}`)
}
assert.ok(code('components/product/WheelhouseAutomationSample.tsx').includes('Illustrative workflow'), 'the departure example must carry its Illustrative workflow label')

const fragmentSrc = read('components/acquisition/ProductFragment.tsx')
for (const token of [
  'PlatformVoyageSurface',
  'PlatformGangwayMobileSurface',
  'PlatformDeploymentSurface',
  'PortlinkLiveWorkspaceSample',
  'PortlinkPdaFdaDiffSample',
  'EmbarkQuayCheckInSample',
  'EmbarkCruiseTradeBridge',
  'EmbarkDepartureStudio',
  'EmbarkDispatchSurface',
  'EmbarkWidgetInvoicesSurface',
  'EmbarkWidgetPreview',
  'PlatformCoordinationStudio',
]) {
  assert.ok(fragmentSrc.includes(token), `ProductFragment.tsx missing stage integration: ${token}`)
}
const demoHandoffSrc = read('components/acquisition/demo-handoff.ts')
assert.ok(demoHandoffSrc.includes('resolveAcquisitionEntry('), 'demo-handoff.ts must delegate self-serve vs walkthrough mode to resolveAcquisitionEntry')
for (const rel of [
  'components/acquisition/DemoShell.tsx',
  'components/acquisition/ProductDemo.tsx',
  'components/acquisition/DemoSignupTransition.tsx',
  'components/acquisition/ProductFragment.tsx',
  'components/acquisition/DemoBrandBar.tsx',
  'components/unified/TopicTask.tsx',
]) {
  const src = code(rel)
  assert.ok(src.includes('resolveDemoHandoff('), `${rel} must derive its next-step copy from resolveDemoHandoff`)
  assert.ok(!/Continue to account setup|Request your .* account/i.test(src), `${rel} must not hardcode account-setup copy when walkthrough mode may be active`)
}
const signupTransitionSrc = read('components/acquisition/DemoSignupTransition.tsx')
for (const token of [
  'resolveDemoHandoff(',
  'resolveBrandHandoffForm(',
  '<ContactForm',
  'intent="pilot"',
  'lockIntent',
  'data-brand-scope=""',
]) {
  assert.ok(signupTransitionSrc.includes(token), `DemoSignupTransition.tsx missing required handoff token: ${token}`)
}
assert.ok(read('components/acquisition/DemoShell.tsx').includes('<ProductMark product={s.product}'), 'DemoShell must render ProductMark in the studio header')

// The Your brand personalisation bar sits inline above each interactive demo (01.12.2026):
// no old "Make it yours" page section, no BrandPanel crowding SiteHeader, and every demo mounts InlineBrandBar.
for (const rel of ['components/unified/PlatformChapters.tsx', 'components/unified/EmbarkChapters.tsx', 'components/unified/TopicPage.tsx', 'components/unified/WheelhousePage.tsx', 'app/(default)/page.tsx']) {
  const src = code(rel)
  assert.ok(!src.includes('ProductPersonalisationBar') && !/Make it yours/i.test(src), `${rel} must not mount the old personalisation section`)
}
assert.ok(!fs.existsSync(path.join(ROOT, 'components/product/ProductPersonalisationBar.tsx')), 'the personalisation section component is retired')
assert.ok(!code('components/unified/SiteHeader.tsx').includes('<BrandPanel'), 'SiteHeader must not mount BrandPanel in the global header')
for (const rel of ['components/scenes/PlatformExplorer.tsx', 'components/unified/PlatformChapters.tsx', 'components/unified/EmbarkChapters.tsx', 'components/unified/WheelhousePage.tsx', 'components/embark-verticals/VerticalLandingPage.tsx']) {
  assert.ok(code(rel).includes('<InlineBrandBar'), `${rel} must mount InlineBrandBar directly above its interactive demo`)
}
assert.ok(/<SiteHeader access=\{access\}(?: [a-zA-Z]+=\{[^}]*\})* \/>/.test(code('components/unified/UnifiedShell.tsx')), 'UnifiedShell must mount SiteHeader with the page access target')
const inlineBrandSrc = code('components/brand/InlineBrandBar.tsx')
for (const token of ['autoComplete="organization"', 'type="color"', 'aria-pressed=', 'clearBrand()', 'role="status"']) {
  assert.ok(inlineBrandSrc.includes(token), `InlineBrandBar missing ${token}`)
}
// Topic pages are the product chapter for one job, on the new shell (fix plan step 5): each route
// mounts TopicPage, which renders inside UnifiedShell and so carries the header panel.
for (const [route, product] of [['portlink', 'platform'], ['embark', 'embark']]) {
  assert.ok(code(`app/(default)/(product)/${route}/[topic]/page.tsx`).includes(`<TopicPage product="${product}" topicId={topic} />`), `app/(default)/(product)/${route}/[topic]/page.tsx must mount TopicPage`)
}
assert.ok(!fs.existsSync(path.join(ROOT, 'components/acquisition/ProductJourney.tsx')), 'the old topic page component is retired')
for (const page of ['app/(default)/page.tsx', 'components/unified/PlatformPage.tsx', 'components/unified/EmbarkPage.tsx', 'components/unified/WheelhousePage.tsx', 'components/unified/TopicPage.tsx']) {
  assert.ok(code(page).includes('<UnifiedShell'), `${page} must render inside UnifiedShell, so it carries the header panel`)
}
const panelSrc = code('components/brand/BrandPanel.tsx')
for (const token of ['<details', '<summary', 'autoComplete="organization"', 'type="color"', 'aria-pressed=', 'clearBrand()', "event.key === 'Escape'", 'role="status"']) {
  assert.ok(panelSrc.includes(token), `BrandPanel missing ${token}`)
}
for (const rel of ['components/product/PortlinkLiveWorkspaceSample.tsx', 'components/product/EmbarkQuayCheckInSample.tsx', 'components/product/WheelhouseAutomationSample.tsx', 'components/scenes/PlatformExplorer.tsx', 'components/acquisition/ProductDemo.tsx']) {
  // Brand contract (fix plan step 6): the root opts in with data-brand-scope; the one brandScope call
  // lives in components/brand/useBrand.ts (scripts/check-visitor-brand.mjs) and writes <html>.
  assert.ok(code(rel).includes('data-brand-scope=""') && !code(rel).includes('brandScope('), `${rel} must opt its sample root into the visitor brand with data-brand-scope, not an inline brandScope`)
  if (rel !== 'components/scenes/PlatformExplorer.tsx') assert.ok(code(rel).includes('<VisitorName'), `${rel} must show the visitor's name through VisitorName (no flash, ellipsis)`)
}
const form = code('components/contact/ContactForm.tsx')
assert.ok(form.includes('useBrand()') && form.includes('body: JSON.stringify(request)') && /brandColor: brand\.brandColor/.test(form), 'the access form must prefill the company and send the brand colour')
assert.ok(code('app/api/access/route.ts').includes('brandColor?: string'), 'the access API must accept the optional brand colour')

console.log('journey contract: audience/topic authority, contrast, 6-chapter D14 restoration, Your brand panel and re-theming, and 6 topic stages pass')

// Berth Link was rejected by David on 27.11.2026; the Portlink P is the parent mark and product
// marks wait for his pick among the five brand families. No source may name or draw Berth Link, and
// every unified surface takes product names and marks from the one module (lib/brand/product-marks.ts).
{
  const banned = /berth[\s-]?link|portlink-symbol|brand\/embark-lockup|gangwayTint/i
  const walk = (dir) => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = path.join(dir, e.name)
    if (e.isDirectory()) return walk(rel)
    return /\.(tsx?|mjs|css|svg|json|html)$/.test(e.name) ? [rel] : []
  })
  const offenders = ['app', 'components', 'lib', 'public/brand'].flatMap(walk).filter((rel) => banned.test(read(rel)))
  assert.deepEqual(offenders, [], `Berth Link (or its assets) is still named in: ${offenders.join(', ')}`)
  assert.ok(!fs.existsSync(path.join(ROOT, 'lib/brand/portlink-symbol.ts')), 'the Berth Link geometry module is retired')
  for (const [rel, token] of [
    ['components/unified/SiteHeader.tsx', '<ProductMark product={p.product}'],
    ['components/unified/SiteHeader.tsx', '<PortlinkWordmark'],
    ['app/(default)/page.tsx', '<ProductMark product={product.product}'],
    ['components/showreel/Showreel.tsx', '<ProductMark product={side.product}'],
    ['components/showreel/Showreel.tsx', '<PortlinkWordmark'],
    ['components/unified/EmbarkChapters.tsx', '<ProductMark product="embark"'],
    ['components/unified/UnifiedShell.tsx', '<PortlinkWordmark height={36} ground="navy"'],
    ['components/HtmlDocument.tsx', 'COMPANY.favicon'],
    ['components/showreel/ShowreelDriver.tsx', "import('./pMarkScene')"],
  ]) assert.ok(code(rel).includes(token), `${rel} must render the brand through the brand module (${token})`)
  // Brand family 1 "Alphabet" (David, 27.11.2026): every product entry shows its family mark.
  for (const [rel, token] of [
    ['components/unified/PlatformPage.tsx', '<Hero product="platform"'],
    ['components/unified/EmbarkPage.tsx', '<Hero product="embark"'],
    ['components/unified/WheelhousePage.tsx', '<Hero product="wheelhouse"'],
    ['components/unified/Hero.tsx', '<ProductMark product={product}'],
    ['components/unified/UnifiedShell.tsx', '<ProductMark product="embark" ground="navy"'],
    ['components/unified/UnifiedShell.tsx', '<ProductMark product="wheelhouse" ground="navy"'],
    ['components/showreel/Showreel.tsx', "ground={side.tone === 'dark' ? 'navy' : 'light'}"],
  ]) assert.ok(code(rel).includes(token), `${rel} must show the Alphabet product mark (${token})`)
  // Refined Alphabet set (review 28.11.2026, adopted the same day): marks come from public/brand/marks/,
  // a navy tile always means a product, and the company signs with its traced wordmark, never a tile.
  const marks = read('lib/brand/product-marks.ts')
  assert.ok(marks.includes("const DIR = '/brand/marks'") && !/brand\/alphabet/.test(marks), 'product marks must read the refined set in public/brand/marks/')
  assert.ok(/platform-icon-small\.svg/.test(marks) && /SMALL_MARK_PX = 24/.test(marks), 'Platform must switch to its small file under 24 px')
  for (const key of ['platform', 'embark', 'wheelhouse']) assert.ok(new RegExp(`\\b${key}: \\{ name:`).test(marks), `product-marks.ts must define ${key}`)
  assert.ok(!/\bportlink: \{ name:/.test(marks), 'the company is not a product: it has no tile entry in PRODUCT_MARKS')
  const companyTile = ['app', 'components', 'lib', 'scripts/og'].flatMap(walk).filter((rel) => /portlink-icon\.svg|product="portlink"/.test(read(rel)))
  assert.deepEqual(companyTile, [], `the company must never sit on a tile: ${companyTile.join(', ')}`)
}
console.log('brand: no Berth Link in source, refined marks from lib/brand/product-marks.ts, the company signs with its wordmark and never a tile')
