#!/usr/bin/env node
/**
 * Writes the company's raster icons from the refined mark files (public/brand/marks/, copied from the
 * design source by scripts/import-brand-family.mjs). Tile rule (REVIEW.md 28.11.2026): a navy tile
 * always means a product, so the company never gets one.
 *
 *   app/favicon.ico (16, 32, 48)           the bare P, cropped to the letter (portlink-favicon.svg)
 *   public/apple-touch-icon.png (180)      the light tile (portlink-touch-icon.svg), square: iOS rounds it
 *   public/icon-192.png, icon-512.png      the light tile (portlink-touch-icon.svg)
 *   public/brand/icons-source.json         digests of the two source files the rasters were cut from
 *
 *   npx tsx scripts/generate-brand-icons.mjs          write everything (headless Chrome)
 *   npx tsx scripts/generate-brand-icons.mjs --check  fail if a source file changed since the rasters
 *                                                     were cut, a raster is missing, or a retired
 *                                                     company-tile file is back
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = (rel) => path.join(ROOT, rel)
const SOURCES = { favicon: 'public/brand/marks/portlink-favicon.svg', touch: 'public/brand/marks/portlink-touch-icon.svg' }
const RASTERS = ['app/favicon.ico', 'public/apple-touch-icon.png', 'public/icon-192.png', 'public/icon-512.png']
const STAMP = 'public/brand/icons-source.json'
/** The company tile and its helpers, retired 28.11.2026 with the tile rule. */
const RETIRED = ['public/brand/portlink-icon.svg', 'public/brand/portlink-mark-navy.svg', 'public/brand/portlink-wordmark-navy.svg', 'public/brand/portlink-mark.svg']
const digest = (rel) => createHash('sha256').update(readFileSync(out(rel))).digest('hex').slice(0, 16)
const stampNow = () => Object.fromEntries(Object.entries(SOURCES).map(([k, rel]) => [rel, digest(rel)]))

if (process.argv.includes('--check')) {
  const problems = []
  for (const rel of RASTERS) if (!existsSync(out(rel))) problems.push(`${rel} missing`)
  for (const rel of RETIRED) if (existsSync(out(rel))) problems.push(`${rel} is a retired company tile`)
  let stamp = {}
  try { stamp = JSON.parse(readFileSync(out(STAMP), 'utf8')) } catch { problems.push(`${STAMP} missing`) }
  for (const [rel, sum] of Object.entries(stampNow())) if (stamp[rel] !== sum) problems.push(`${rel} changed since the icons were cut`)
  if (problems.length) { console.error(`generate-brand-icons: ${problems.join('; ')}; run npx tsx scripts/generate-brand-icons.mjs`); process.exit(1) }
  console.log(`generate-brand-icons: ${RASTERS.length} raster icons match the refined favicon and touch-icon files`)
  process.exit(0)
}

/** Chrome renders each file at its exact pixel size; the favicon keeps a transparent page. */
const require = createRequire(import.meta.url)
let chromium
try { ({ chromium } = require('playwright-core')) } catch { ({ chromium } = require(process.env.PLAYWRIGHT_CORE || '/Users/nyx/.hermes/node/lib/node_modules/@playwright/cli/node_modules/playwright-core')) }
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ deviceScaleFactor: 1, colorScheme: 'light' })
const svgOf = (rel) => readFileSync(out(rel), 'utf8')
async function png(svg, size, background = 'transparent') {
  await page.setViewportSize({ width: size, height: size })
  const sized = svg.replace(/<svg ([^>]*?)width="[^"]*" height="[^"]*"/, `<svg $1width="${size}" height="${size}" style="display:block"`)
  await page.setContent(`<html><body style="margin:0;background:${background}">${sized}</body></html>`)
  return page.screenshot({ omitBackground: background === 'transparent', clip: { x: 0, y: 0, width: size, height: size } })
}
const touch = svgOf(SOURCES.touch), favicon = svgOf(SOURCES.favicon)
writeFileSync(out('public/icon-192.png'), await png(touch, 192))
writeFileSync(out('public/icon-512.png'), await png(touch, 512))
/* iOS masks the icon itself, so the apple icon fills its square with the tile colour. */
writeFileSync(out('public/apple-touch-icon.png'), await png(touch.replace(/rx="14"/, 'rx="0"'), 180))
const icoSizes = [16, 32, 48]
const icoImages = []
for (const s of icoSizes) icoImages.push(await png(favicon, s))
await browser.close()

/** An .ico holding PNG images: 6-byte header, one 16-byte entry per image, then the PNG bytes. */
const header = Buffer.alloc(6); header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(icoImages.length, 4)
let offset = 6 + 16 * icoImages.length
const entries = icoImages.map((img, i) => {
  const e = Buffer.alloc(16); const s = icoSizes[i]
  e.writeUInt8(s, 0); e.writeUInt8(s, 1); e.writeUInt8(0, 2); e.writeUInt8(0, 3)
  e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(img.length, 8); e.writeUInt32LE(offset, 12)
  offset += img.length
  return e
})
writeFileSync(out('app/favicon.ico'), Buffer.concat([header, ...entries, ...icoImages]))
writeFileSync(out(STAMP), JSON.stringify(stampNow(), null, 2) + '\n')
console.log(`generate-brand-icons: icon-192, icon-512, apple-touch-icon (light tile), favicon.ico (bare P, ${icoSizes.join('/')})`)
