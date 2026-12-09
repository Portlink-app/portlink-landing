#!/usr/bin/env node
/**
 * write-build-info.mjs: emits public/build-info.json with {"commit": "<40-hex-sha>"}
 * so website-verify --base --base-url can prove which revision a live or preview deploy built.
 *
 *   node scripts/write-build-info.mjs             write public/build-info.json
 *   node scripts/write-build-info.mjs --check     verify public/build-info.json matches current commit
 *   node scripts/write-build-info.mjs --selftest  run in-memory unit checks
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT_PATH = path.join(ROOT, 'public', 'build-info.json')
const SHA40_RE = /^[0-9a-f]{40}$/

export function normalizeSha(raw) {
  if (typeof raw !== 'string') return null
  const value = raw.trim().toLowerCase()
  return SHA40_RE.test(value) ? value : null
}

export function resolveCommitSha(env = process.env, gitHeadFn = defaultGitHead) {
  for (const key of ['COMMIT_REF', 'GITHUB_SHA']) {
    const candidate = normalizeSha(env[key])
    if (candidate) return candidate
  }
  const gitSha = normalizeSha(gitHeadFn())
  if (gitSha) return gitSha
  throw new Error('Could not resolve a 40-hex commit SHA from COMMIT_REF, GITHUB_SHA, or git rev-parse HEAD')
}

function defaultGitHead() {
  return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' })
}

export function formatBuildInfo(commit) {
  const sha = normalizeSha(commit)
  if (!sha) throw new Error(`Invalid commit SHA: ${commit}`)
  return `${JSON.stringify({ commit: sha })}\n`
}

function runSelftest() {
  const sampleA = 'a'.repeat(40)
  const sampleB = 'b'.repeat(40)
  const sampleC = 'c'.repeat(40)

  assert.equal(resolveCommitSha({ COMMIT_REF: sampleA.toUpperCase() }, () => sampleC), sampleA)
  assert.equal(resolveCommitSha({ COMMIT_REF: 'not-a-sha', GITHUB_SHA: sampleB }, () => sampleC), sampleB)
  assert.equal(resolveCommitSha({}, () => `${sampleC}\n`), sampleC)
  assert.throws(() => resolveCommitSha({}, () => 'short'), /40-hex commit SHA/)

  const serialized = formatBuildInfo(sampleA)
  assert.deepEqual(JSON.parse(serialized), { commit: sampleA })
  assert.ok(serialized.endsWith('\n'))
  console.log('PASS: write-build-info selftest (5/5)')
}

function runCheck() {
  const expected = resolveCommitSha()
  if (!fs.existsSync(OUT_PATH)) {
    throw new Error(`Missing ${path.relative(ROOT, OUT_PATH)}; run node scripts/write-build-info.mjs`)
  }
  const parsed = JSON.parse(fs.readFileSync(OUT_PATH, 'utf8'))
  const actual = normalizeSha(parsed?.commit)
  if (actual !== expected) {
    throw new Error(`build-info.json commit mismatch: expected ${expected}, got ${actual ?? '<invalid>'}`)
  }
  console.log(`PASS: public/build-info.json matches ${expected}`)
}

function runWrite() {
  const sha = resolveCommitSha()
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true })
  fs.writeFileSync(OUT_PATH, formatBuildInfo(sha), 'utf8')
  console.log(`Wrote public/build-info.json (${sha})`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = process.argv[2]
  if (arg === '--selftest') {
    runSelftest()
  } else if (arg === '--check') {
    runCheck()
  } else if (!arg) {
    runWrite()
  } else {
    console.error(`Unknown argument: ${arg}`)
    process.exit(2)
  }
}
