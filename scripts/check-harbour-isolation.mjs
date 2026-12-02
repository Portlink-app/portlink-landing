#!/usr/bin/env node
/**
 * check-harbour-isolation: the One Harbour page (/harbour) touches nothing that already ships.
 *
 * Two passes, each blind where the other sees (DIRECTION.md section 7, "Guard"):
 *   source  `git diff <merge-base with origin/main> -- app/(default)/page.tsx components/sections
 *           components/scenes components/film app/_ds` is empty. The page may import from those
 *           places; it may not edit them. Working-tree changes count, so an uncommitted edit fails
 *           the same as a committed one. It applies only to a /harbour branch: one whose diff
 *           against the merge-base touches HARBOUR (app/harbour, components/harbour or harbour
 *           media). A branch that edits only shipped surfaces (a home page change) is not a /harbour
 *           branch, so the pass says so and exits 0 (Starboard ruling 5 on #43, 20.11.2026).
 *   --built the prerendered /harbour HTML (.next/server/app/harbour.html) names no sequence file.
 *           v2 (DIRECTION.md 12.8 WP2) removed the video: no SequencePlayer, no clips, no
 *           `?bakeoff=` arm, so the markup may name no video at all (.mp4, .webm, .mov, <video>). The rule is an allowlist, not a sequence path list: every
 *           /media/harbour-2026-11/ reference and every .webp in the markup must be a product
 *           capture (`/media/harbour-2026-11/captures/P<nn>-desktop|phone.webp`, which the page
 *           serves as stills). Anything else fails, so a sequence frame moved outside `bakeoff/`
 *           is still caught. Requires a build; refuses to report a zero it did not earn.
 *   --selftest proves the classifier on fixed cases (a capture passes; bakeoff frames, a
 *           sequence frame outside its path and a capture-lookalike fail) before anything relies
 *           on it.
 *
 * WHEN THE SOURCE PASS CANNOT MEASURE it says so and exits 0 (never a false fail, never a silent
 * pass): no git, no origin/main ref, or no merge-base (a shallow clone). `.github/workflows/ci.yml`
 * runs `actions/checkout@v4` with the default depth of 1, so CI has neither; there the verdict is
 * "NOT MEASURED" and the built pass plus the review diff carry the guard. Set
 * HARBOUR_ISOLATION_STRICT=1 to turn NOT MEASURED into a failure.
 *
 * --built RUNS THE BUILT PASS ONLY (postbuild, on the build host). The source pass trusts the
 * local origin/main ref, and a build host's ref can be stale: Netlify's cached clone kept an
 * origin/main from before main's #39 to #42, so on 20.11.2026 (deploy 6b003ccf, eff942a) the
 * merge-base fell behind and main's own edits read as /harbour edits, failing every preview. The
 * source pass belongs to `npm run check:harbour-isolation` (verify), run where origin/main is
 * fetched.
 *
 * EXITS: 0 clean or not measured (printed) · 1 a violation · 2 this script is broken or an
 * artifact it needed was missing.
 */

import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const GUARDED = ['app/(default)/page.tsx', 'components/sections', 'components/scenes', 'components/film', 'app/_ds']
// A diff touching any of these makes the branch a /harbour branch, so the source pass applies.
const HARBOUR = ['app/harbour', 'components/harbour', 'public/media/harbour-2026-11', 'public/media/harbour-v2']
const BUILT_PAGE = '.next/server/app/harbour.html'
// A reference is any harbour media path or any .webp file name the markup carries. A backslash
// ends a reference: the RSC payload inlined in the HTML escapes its quotes (`...webp\"`), so
// without it every capture in the payload reads as `P01-desktop.webp\` and fails the allowlist.
const MEDIA_REF = /\/media\/harbour-2026-11\/[^"'\\\s)<>?#]*|[^"'\\\s()<>=,]*\.webp\b/gi
// The only harbour media the server markup may name: a product capture still.
const CAPTURE = /^\/media\/harbour-2026-11\/captures\/P\d{2}-(desktop|phone)\.webp$/
const STRICT = process.env.HARBOUR_ISOLATION_STRICT === '1'
const built = process.argv.includes('--built')
const selftest = process.argv.includes('--selftest')

/** Every harbour media or .webp reference in `html` that is not a product capture. */
/** Any video at all: a file by extension, or a <video> element. /harbour carries none (WP2). */
const VIDEO_REF = /[^"'\\\s()<>=,]*\.(?:mp4|webm|mov|m4v)\b|<video\b/gi

export function sequenceRefs(html) {
  const refs = [...(html.match(MEDIA_REF) ?? []), ...(html.match(VIDEO_REF) ?? [])]
  return [...new Set(refs)].filter((r) => !CAPTURE.test(r))
}

const under = (name, dir) => name === dir || name.startsWith(`${dir}/`)

/** The source verdict for one changed-file list: which guarded files a /harbour branch edited.
 *  A repo-wide @portlink/tokens sync (touching vendor/portlink-tokens/ alongside only harbour CSS
 *  stylesheets, with zero edits to app/harbour or harbour media) is a DS migration, not a /harbour
 *  feature branch. */
export function isolationVerdict(changed) {
  const harbour = changed.filter((n) => HARBOUR.some((d) => under(n, d)))
  if (!harbour.length) return { applies: false, violations: [] }
  const isTokenSync = changed.some((n) => under(n, 'vendor/portlink-tokens'))
  const harbourCssOnly = harbour.every((n) => /^components\/harbour\/[^/]+\.css$/.test(n))
  if (isTokenSync && harbourCssOnly) return { applies: false, violations: [] }
  return { applies: true, harbour, violations: changed.filter((n) => GUARDED.some((d) => under(n, d))) }
}

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()

function notMeasured(why) {
  console.log(`check-harbour-isolation: source pass NOT MEASURED (${why}). Scope: ${GUARDED.join(' ')}.`)
  if (STRICT) {
    console.error('HARBOUR_ISOLATION_STRICT=1: a pass that cannot measure is a failure.')
    process.exit(1)
  }
}

function sourcePass() {
  let base
  try {
    git('rev-parse', '--git-dir')
  } catch {
    return notMeasured('git is unavailable or this is not a work tree')
  }
  try {
    git('rev-parse', '--verify', '--quiet', 'refs/remotes/origin/main')
  } catch {
    return notMeasured('no origin/main ref, as in a fresh or shallow CI checkout')
  }
  try {
    base = git('merge-base', 'origin/main', 'HEAD')
  } catch {
    return notMeasured('no merge-base with origin/main, as in a shallow clone')
  }
  let changed
  try {
    // Compares the merge-base with the working tree: committed and uncommitted edits both count.
    // Untracked files count too, so a new /harbour file makes the branch a /harbour branch.
    const tracked = git('diff', '--name-only', base)
    const untracked = git('ls-files', '--others', '--exclude-standard')
    changed = [...new Set(`${tracked}\n${untracked}`.split('\n').filter(Boolean))]
  } catch (e) {
    console.error(`check-harbour-isolation: git diff failed, nothing judged: ${e.message}`)
    process.exit(2)
  }
  const v = isolationVerdict(changed)
  if (!v.applies) {
    console.log(`check-harbour-isolation: source pass not applicable, no /harbour edits against merge-base ${base.slice(0, 7)} (${HARBOUR.join(' ')}).`)
    return
  }
  if (v.violations.length) {
    console.error('check-harbour-isolation FAIL: /harbour must not edit shipped surfaces. Changed:')
    for (const n of v.violations) console.error(`  ${n}`)
    process.exit(1)
  }
  console.log(`check-harbour-isolation: source clean against merge-base ${base.slice(0, 7)} (${v.harbour.length} /harbour files; ${GUARDED.join(' ')} untouched).`)
}

function builtPass() {
  const file = join(ROOT, BUILT_PAGE)
  if (!existsSync(file) || !statSync(file).isFile()) {
    console.error(`check-harbour-isolation: ${BUILT_PAGE} is missing. Run next build first; nothing judged.`)
    process.exit(2)
  }
  const html = readFileSync(file, 'utf8')
  if (!/One Harbour|harbour-s0/.test(html)) {
    console.error('check-harbour-isolation: built /harbour has no harbour markup; read the wrong artifact. Nothing judged.')
    process.exit(2)
  }
  const hits = sequenceRefs(html)
  if (hits.length) {
    console.error('check-harbour-isolation FAIL: built /harbour references sequence files:')
    for (const h of hits.slice(0, 20)) console.error(`  ${h}`)
    process.exit(1)
  }
  const captures = new Set((html.match(MEDIA_REF) ?? []).filter((r) => CAPTURE.test(r))).size
  console.log(`check-harbour-isolation: built /harbour (${html.length} bytes) references no video or sequence file (${captures} capture stills allowed).`)
}

function selftestPass() {
  // Each case states its verdict first. Pairs differ by one thing, so a classifier that refuses
  // everything, or nothing, fails here.
  const cases = [
    ['capture still (known negative)', '<img src="/media/harbour-2026-11/captures/P06-desktop.webp">', 0],
    ['capture still, phone, in srcset', 'srcSet="/media/harbour-2026-11/captures/P12-phone.webp 390w"', 0],
    ['bakeoff frame (known positive)', '<link href="/media/harbour-2026-11/bakeoff/hero-A-webp/001.webp">', 1],
    ['bakeoff directory only', '"/media/harbour-2026-11/bakeoff/hero-A-webp"', 1],
    ['bakeoff intra video', '"/media/harbour-2026-11/bakeoff/hero-A-intra.mp4"', 1],
    ['sequence frame outside its path', '<img src="/media/harbour-2026-11/captures/frames/001.webp">', 1],
    ['sequence frame outside harbour media', '<img src="/video/seq/014.webp">', 1],
    ['capture lookalike with a suffix', '"/media/harbour-2026-11/captures/P06-desktop-2.webp"', 1],
    ['video element, no harbour path (known positive)', '<video src="x.mp4"></video>', 1],
    ['webm clip anywhere', '"/media/other/clip.webm"', 1],
    ['bare video tag without a source', '<video autoplay muted>', 1],
    ['the word video in copy (known negative)', '<p>No video on this page.</p>', 0],
    ['no harbour media at all', '<main>One Harbour</main>', 0],
    ['capture still in the escaped RSC payload', 'self.__next_f.push([1,"{\\"src\\":\\"/media/harbour-2026-11/captures/P06-desktop.webp\\"}"])', 0],
    ['bakeoff frame in the escaped RSC payload', 'self.__next_f.push([1,"{\\"src\\":\\"/media/harbour-2026-11/bakeoff/hero-A-webp/001.webp\\"}"])', 1],
  ]
  let bad = 0
  for (const [name, html, want] of cases) {
    const got = sequenceRefs(html).length
    const ok = (got > 0) === (want > 0)
    if (!ok) bad++
    console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name}: expected ${want ? 'refused' : 'allowed'}, got ${got ? 'refused' : 'allowed'}`)
  }
  // Source arm: [name, changed files, expected { applies, fails }].
  const diffs = [
    ['harbour plus components/sections diff (known positive)', ['app/harbour/page.tsx', 'components/sections/Footer.module.css'], true, true],
    ['components/sections-only diff (known negative)', ['components/sections/Footer.module.css', 'app/(default)/page.tsx'], false, false],
    ['harbour-only diff', ['app/harbour/page.tsx', 'components/harbour/Stop.tsx'], true, false],
    ['harbour media plus app/_ds', ['public/media/harbour-2026-11/captures/P06-desktop.webp', 'app/_ds/tokens.css'], true, true],
    ['harbour lookalike prefix is not harbour', ['app/harbour-old/page.tsx', 'components/film/FilmHero.tsx'], false, false],
    ['canonical token sync updating harbour CSS only', ['vendor/portlink-tokens/tokens.css', 'app/_ds/tokens.d14.css', 'components/harbour/harbour-tokens.css'], false, false],
    ['canonical token sync still fails if app/harbour is edited with guarded files', ['vendor/portlink-tokens/tokens.css', 'app/harbour/page.tsx', 'app/_ds/tokens.d14.css'], true, true],
    ['empty diff', [], false, false],
  ]
  for (const [name, changed, wantApplies, wantFails] of diffs) {
    const v = isolationVerdict(changed)
    const ok = v.applies === wantApplies && (v.violations.length > 0) === wantFails
    if (!ok) bad++
    console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name}: expected ${wantFails ? 'fail' : wantApplies ? 'pass' : 'not applicable'}, got ${v.violations.length ? 'fail' : v.applies ? 'pass' : 'not applicable'}`)
  }
  if (bad) {
    console.error(`check-harbour-isolation --selftest: ${bad} case(s) wrong; the guard cannot be trusted.`)
    process.exit(2)
  }
  console.log(`check-harbour-isolation --selftest: ${cases.length + diffs.length} cases matched.`)
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]
if (isMain) {
  if (selftest) selftestPass()
  else {
    if (built) builtPass()
    else sourcePass()
  }
}
