#!/usr/bin/env node
/**
 * check:sitemap (fix plan step 8, E3): the sitemap, the page files and lib/routes.ts agree.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

process.env.CONTEXT = 'production'
const root = new URL('..', import.meta.url).pathname
const { SITE_ROUTES, NOT_FOUND_PATH } = await import('../lib/routes.ts')
const { NON_DEFAULT_LOCALES } = await import('../lib/i18n/locales.ts')
const { topics } = await import('../components/acquisition/journey-content.ts')
const { guideDocs, helpDocs, productGuideDocs, RESOURCE_TOPIC_IDS, RESOURCE_TOPICS } = await import('../lib/guides.ts')
const { PUBLISHED_VERTICALS, verticalHref } = await import('../lib/embark-verticals/registry.ts')
const { siteUrl } = await import('../lib/site.ts')
const { indexableArticleLocales } = await import('../lib/i18n/content-locales.ts')
const localizedArticles = docs => docs.filter(d => d.status === 'approved').flatMap(d => indexableArticleLocales(d.href).map(l => `/${l}${d.href}`))
const sitemap = (await import('../app/sitemap.ts')).default
const robots = (await import('../app/robots.ts')).default
const nextConfig = (await import('../next.config.ts')).default

const ISOLATED = { 'app/harbour/page.tsx': '/harbour/' }
const DYNAMIC = {
  'app/(default)/(product)/portlink/[topic]': topics.platform.map(t => `/portlink/${t.id}/`),
  'app/(default)/(product)/embark/[topic]': topics.embark.map(t => `/embark/${t.id}/`),
  'app/(default)/(product)/embark/for/[slug]': PUBLISHED_VERTICALS.map(v => verticalHref(v.slug)),
  'app/(default)/(product)/embark/help/[category]/[slug]': helpDocs().map(d => d.href),
  'app/(default)/(product)/embark/guides/[slug]': productGuideDocs('embark').map(d => d.href),
  'app/(default)/(product)/platform/guides/[slug]': productGuideDocs('platform').map(d => d.href),
  'app/(default)/(product)/wheelhouse/guides/[slug]': productGuideDocs('wheelhouse').map(d => d.href),
  'app/(default)/resources/topics/[topic]': RESOURCE_TOPIC_IDS.map(id => RESOURCE_TOPICS[id].href),
  'app/[locale]': NON_DEFAULT_LOCALES.map(l => `/${l}/`),
  'app/[locale]/(product)/platform': NON_DEFAULT_LOCALES.map(l => `/${l}/platform/`),
  'app/[locale]/(product)/embark': NON_DEFAULT_LOCALES.map(l => `/${l}/embark/`),
  'app/[locale]/(product)/wheelhouse': NON_DEFAULT_LOCALES.map(l => `/${l}/wheelhouse/`),
  'app/[locale]/contact': NON_DEFAULT_LOCALES.map(l => `/${l}/contact/`),
  'app/[locale]/privacy': NON_DEFAULT_LOCALES.map(l => `/${l}/privacy/`),
  'app/[locale]/team': NON_DEFAULT_LOCALES.map(l => `/${l}/team/`),
  'app/[locale]/help': NON_DEFAULT_LOCALES.map(l => `/${l}/help/`),
  // Article copies the Language Hub verified (lib/i18n/content-locales.ts); every other locale copy is on-demand noindex.
  'app/[locale]/(product)/embark/guides/[slug]': localizedArticles(productGuideDocs('embark')),
  'app/[locale]/(product)/platform/guides/[slug]': localizedArticles(productGuideDocs('platform')),
  'app/[locale]/(product)/wheelhouse/guides/[slug]': localizedArticles(productGuideDocs('wheelhouse')),
  'app/[locale]/(product)/embark/help/[category]/[slug]': localizedArticles(helpDocs()),
}

// On-demand ISR localized content routes stay noindex, follow on non-English unless the Language Hub verified that article copy.
const ON_DEMAND_LOCALIZED = new Set([
  'app/[locale]/customers/vela-nordic',
  'app/[locale]/(product)/embark/for',
  'app/[locale]/(product)/embark/for/[slug]',
  'app/[locale]/(product)/embark/help',
  'app/[locale]/(product)/embark/help/[category]/[slug]',
  'app/[locale]/(product)/embark/guides',
  'app/[locale]/(product)/embark/guides/[slug]',
  'app/[locale]/(product)/platform/guides',
  'app/[locale]/(product)/platform/guides/[slug]',
  'app/[locale]/(product)/wheelhouse/guides',
  'app/[locale]/(product)/wheelhouse/guides/[slug]',
  'app/[locale]/resources',
  'app/[locale]/resources/topics/[topic]',
  'app/[locale]/resources/authors/portlink-editorial-team',
])

function pageFiles(dir) {
  const out = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (name === '_ds' || name === 'api') continue
    if (statSync(full).isDirectory()) out.push(...pageFiles(full))
    else if (name === 'page.tsx') out.push(relative(root, full).split(sep).join('/'))
  }
  return out
}

/** app/(group)/a/[topic]/page.tsx -> ['/a/x/', '/a/y/'] */
function pathsOf(file) {
  const folder = file.replace(/\/page\.tsx$/, '')
  if (DYNAMIC[folder]) return DYNAMIC[folder]
  if (ON_DEMAND_LOCALIZED.has(folder)) return []
  const clean = folder.replace(/^app/, '').split('/').filter(s => s && !/^\(.*\)$/.test(s))
  if (clean.some(s => s.startsWith('['))) return [`<unexpanded ${folder}>`]
  return [clean.length ? '/' + clean.join('/') + '/' : '/']
}

function literalRobots(src) {
  const m = src.match(/robots:\s*\{\s*index:\s*(true|false)\s*,\s*follow:\s*(true|false)\s*\}/)
  return m ? { index: m[1] === 'true', follow: m[2] === 'true' } : null
}

export function audit({ files, read, routes, listed, disallow, base, inlined }) {
  const problems = []
  if (inlined !== 'production') problems.push('next.config.ts: env.CONTEXT must inline the build CONTEXT, or force-dynamic pages get preview robots on production')
  const byPath = new Map(routes.map(r => [r.path, r]))
  const covered = new Set([NOT_FOUND_PATH])
  for (const file of files) {
    const src = read(file)
    const folder = file.replace(/\/page\.tsx$/, '')
    for (const path of pathsOf(file)) {
      covered.add(path)
      const route = byPath.get(path)
      if (!route) { problems.push(`${file}: ${path} has no entry in lib/routes.ts`); continue }
      if (ISOLATED[file] === path) {
        const lit = literalRobots(src)
        if (!lit || lit.index !== route.index || lit.follow !== route.follow) problems.push(`${file}: its robots literal must equal lib/routes.ts for ${path} (index ${route.index}, follow ${route.follow})`)
        if (route.index) problems.push(`${file}: an isolated page must stay noindex`)
      }
    }
    if (ON_DEMAND_LOCALIZED.has(folder)) {
      if (!/robotsForLocalized\(/.test(src)) problems.push(`${file}: on-demand localized route must use robotsForLocalized()`)
    } else if (!ISOLATED[file] && !/robotsFor(?:Localized)?\(/.test(src)) {
      problems.push(`${file}: robots must come from robotsFor() or robotsForLocalized() in lib/routes.ts`)
    }
    if (!ISOLATED[file] && /robots:\s*\{/.test(src)) problems.push(`${file}: sets robots by hand`)
  }
  for (const r of routes) if (!covered.has(r.path) && r.status === 200) problems.push(`lib/routes.ts: ${r.path} has no page file`)
  const indexable = routes.filter(r => r.index).map(r => r.path)
  const seen = new Map()
  for (const url of listed) {
    if (!url.startsWith(base + '/')) { problems.push(`sitemap: ${url} is not on ${base}`); continue }
    const path = url.slice(base.length)
    seen.set(path, (seen.get(path) ?? 0) + 1)
    if (disallow.some(d => path.startsWith(d))) problems.push(`sitemap: ${path} is disallowed by robots.ts`)
  }
  for (const [path, n] of seen) {
    if (n > 1) problems.push(`sitemap: ${path} listed ${n} times`)
    if (!indexable.includes(path)) problems.push(`sitemap: ${path} is listed but not indexable`)
  }
  for (const path of indexable) if (!seen.has(path)) problems.push(`sitemap: indexable ${path} is missing`)
  for (const path of ['/platform/', '/wheelhouse/']) if (!seen.has(path)) problems.push(`sitemap: ${path} must be listed`)
  if (seen.has('/portlink/')) problems.push('sitemap: /portlink/ duplicates /platform/ and must not be listed')
  return problems
}

const files = pageFiles(join(root, 'app'))
const read = f => readFileSync(join(root, f), 'utf8')
const disallow = robots().rules.flatMap(r => [].concat(r.disallow ?? []))
const real = { files, read, routes: SITE_ROUTES, listed: sitemap().map(e => e.url), disallow, base: siteUrl, inlined: nextConfig.env?.CONTEXT }

if (process.argv.includes('--selftest')) {
  const cases = [
    ['a build CONTEXT that is not inlined', { ...real, inlined: undefined }],
    ['a page without robotsFor', { ...real, read: f => (f === 'app/(default)/team/page.tsx' ? 'export const metadata = {}' : read(f)) }],
    ['a page with hand-set robots', { ...real, read: f => (f === 'app/(default)/privacy/page.tsx' ? read(f) + "\nconst x = { robots: { index: false } }" : read(f)) }],
    ['a page file with no registry entry', { ...real, files: [...files, 'app/pricing/page.tsx'], read: f => (f === 'app/pricing/page.tsx' ? "robotsFor('/pricing/')" : read(f)) }],
    ['a registry page with no file', { ...real, routes: [...SITE_ROUTES, { path: '/ghost/', index: false, follow: true, status: 200 }] }],
    ['an indexable route missing from the sitemap', { ...real, listed: real.listed.filter(u => !u.endsWith('/wheelhouse/')) }],
    ['a noindex route in the sitemap', { ...real, listed: [...real.listed, `${siteUrl}/portlink/`] }],
    ['a duplicate sitemap entry', { ...real, listed: [...real.listed, `${siteUrl}/`] }],
    ['a disallowed path in the sitemap', { ...real, routes: SITE_ROUTES.map(r => (r.path === '/seatrade/me/' ? { ...r, index: true } : r)), listed: [...real.listed, `${siteUrl}/seatrade/me/`] }],
    ['the harbour literal drifting from the registry', { ...real, routes: SITE_ROUTES.map(r => (r.path === '/harbour/' ? { ...r, follow: true } : r)) }],
  ]
  let failed = 0
  for (const [name, input] of cases) {
    const caught = audit(input).length > 0
    if (!caught) { failed++; console.error(`selftest MISSED: ${name}`) }
  }
  const clean = audit(real)
  if (failed || clean.length) {
    if (clean.length) console.error('selftest: the real tree must pass first:\n  ' + clean.join('\n  '))
    process.exit(1)
  }
  console.log(`check:sitemap selftest: ${cases.length} planted violations caught.`)
  process.exit(0)
}

const problems = audit(real)
if (problems.length) {
  console.error(`check:sitemap FAIL (${problems.length}):\n  ` + problems.join('\n  '))
  process.exit(1)
}
console.log(`check:sitemap clean: ${files.length} page files, ${SITE_ROUTES.length} registry routes, ${real.listed.length} sitemap URLs = the indexable set, none disallowed.`)
