// Diagnostic only. This cannot issue a website qualification or exclude a source.
// Run: node scripts/check-unified-proof-scope.mjs [shared surface.mjs path]
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const resolverPath = process.argv[2] || '/Users/nyx/Projects/bakke/agent-system/skills/design-taste-frontend/scripts/lib/surface.mjs'
const { resolveSurface } = await import(pathToFileURL(resolverPath))
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const inheritedEdges = [
  ['app/(default)/layout.tsx', /import\s+['"]\.\.\/globals\.css['"]/, 'app/globals.css'],
  ['app/globals.css', /@import\s+['"]\.\.\/vendor\/portlink-tokens\/tokens\.css['"]/, 'vendor/portlink-tokens/tokens.css'],
  ['app/globals.css', /@import\s+['"]\.\.\/vendor\/tokens\.d14\.css['"]/, 'vendor/tokens.d14.css'],
  ['app/(default)/(product)/layout.tsx', /import\s+['"]\.\/product\.css['"]/, 'app/(default)/(product)/product.css'],
]
const imports = inheritedEdges.map(([file, expression, target]) => {
  const source = readFileSync(resolve(root, file), 'utf8')
  const match = expression.exec(source)
  assert.ok(match, `Import changed; remeasure coverage: ${file} -> ${target}`)
  return { file, target, line: source.slice(0, match.index).split('\n').length,
    sourceSha256: sha(source), targetSha256: sha(readFileSync(resolve(root, target))) }
})

// A retained baseline build is not evidence for newly added route entries.
// Exact framework IDs are deliberate: this is a presence check, not a route resolver
// or proof that the build is current, served, or qualified.
const expectedPages = ['/(default)/page', '/(default)/(product)/platform/page', '/(default)/(product)/embark/page', '/(default)/(product)/wheelhouse/page']
let buildPrerequisites
try {
  const manifestPath = resolve(root, '.next/server/app-paths-manifest.json')
  const manifestBytes = readFileSync(manifestPath)
  const manifest = JSON.parse(manifestBytes)
  const missingPages = expectedPages.filter(page => typeof manifest[page] !== 'string')
  buildPrerequisites = { routePresenceOnly: true, qualifiedWebsite: false,
    buildId: readFileSync(resolve(root, '.next/BUILD_ID'), 'utf8').trim(),
    manifestSha256: sha(manifestBytes), expectedPages, missingPages,
    allExpectedPagesPresent: missingPages.length === 0 }
} catch (error) {
  buildPrerequisites = { routePresenceOnly: true, qualifiedWebsite: false,
    allExpectedPagesPresent: false, error: error.message }
}

// Use the real resolver on disposable, minimal Next inputs. No production adapter,
// guessed deployment exclusions, or replacement dependency walker is introduced.
const gitDir = execFileSync('git', ['rev-parse', '--absolute-git-dir'], { cwd: root, encoding: 'utf8' }).trim()
const fixture = mkdtempSync(resolve(gitDir, 'unified-surface-control-'))
let controls
try {
  symlinkSync(resolve(root, 'node_modules'), resolve(fixture, 'node_modules'), 'dir')
  const put = (file, text) => {
    mkdirSync(dirname(resolve(fixture, file)), { recursive: true })
    writeFileSync(resolve(fixture, file), text)
  }
  put('package.json', '{"type":"module"}')
  put('tsconfig.json', '{"compilerOptions":{"moduleResolution":"bundler","module":"esnext","jsx":"preserve","baseUrl":".","paths":{"@/*":["./*"]}}}')
  put('surface.json', JSON.stringify({ version: 1, framework: 'next-app', appRoot: 'app', adapter: 'adapter.mjs', target: 'diagnostic-fixture-only' }))
  put('adapter.mjs', 'export async function surfaceAdmission() { return { patterns: [{ pattern: "/:path*" }], probe: async () => ({ status: 200, upstream: true }) } }')
  put('app/layout.tsx', "import './global.css'; export default function Layout({ children }) { return children }")
  put('app/global.css', "@import './shared.css'; body { color: black; }")
  put('app/shared.css', '.inherited { box-shadow: 0 1px 2px black; }')
  put('app/page.tsx', 'export default function Page() { return <main>Control</main> }')
  const positive = await resolveSurface(fixture, 'surface.json', { requireBuild: false })
  assert.equal(positive.complete, true, JSON.stringify(positive.unresolved))
  assert.ok(positive.files.some(item => item.file === 'app/shared.css' && item.scan.kind === 'source'))
  put('app/(product)/layout.tsx', "import './product.css'; export default function ProductLayout({ children }) { return children }")
  put('app/(product)/product.css', '.product-control { color: black; }')
  put('app/(product)/platform/page.tsx', 'export default function Page() { return <main>Product</main> }')
  let groupedError = null
  let grouped = null
  try { grouped = await resolveSurface(fixture, 'surface.json', { requireBuild: false }) }
  catch (error) { groupedError = error.message }
  const groupedRetainsAncestors = !!grouped && [
    'app/layout.tsx', 'app/global.css', 'app/shared.css',
    'app/(product)/layout.tsx', 'app/(product)/product.css', 'app/(product)/platform/page.tsx',
  ].every(file => grouped.files.some(item => item.file === file && item.scan.kind === 'source'))
  if (grouped?.complete) assert.ok(groupedRetainsAncestors, 'Grouped closure dropped a route, ancestor layout or CSS import')
  rmSync(resolve(fixture, 'app/(product)'), { recursive: true })
  put('app/layout.tsx', "import '@/app/global.css'; export default function Layout({ children }) { return children }")
  const alias = await resolveSurface(fixture, 'surface.json', { requireBuild: false })
  const aliasRetainsCss = ['app/global.css', 'app/shared.css'].every(file =>
    alias.files.some(item => item.file === file && item.scan.kind === 'source'))
  if (alias.complete) assert.ok(aliasRetainsCss, 'Alias closure dropped transitive CSS imports')
  put('app/layout.tsx', "import './global.css'; export default function Layout({ children }) { return children }")
  // A valid WebM signature is still retained as unsupported, rather than excluded.
  put('public/control.webm', Buffer.from('1a45dfa3', 'hex'))
  const media = await resolveSurface(fixture, 'surface.json', { requireBuild: false })
  controls = { flatRouteComplete: positive.complete, inheritedCssIncluded: true,
    groupedRouteComplete: grouped?.complete ?? false, groupedRetainsAncestors,
    groupedRouteError: groupedError, aliasCssComplete: alias.complete, aliasCssUnresolved: alias.unresolved,
    aliasRetainsCss,
    publicWebmComplete: media.complete, publicWebmUnresolved: media.unresolved }
} finally {
  // Only this run's uniquely allocated fixture is removed.
  rmSync(fixture, { recursive: true, force: true })
}
console.log(JSON.stringify({
  kind: 'unified-scope-diagnostic', qualifiedWebsite: false,
  observedAt: new Date().toISOString(),
  head: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
  resolver: { path: resolverPath, sha256: sha(readFileSync(resolverPath)) },
  imports, controls, buildPrerequisites,
  conclusion: 'Imported styles remain covered. Fixture admission and build route presence are diagnostics only. Qualification requires the real deployment closure, current served build and browser evidence.',
}, null, 2))
