#!/usr/bin/env node
/**
 * Writes every Portlink icon file from the clean P vector (lib/brand/portlink-mark.ts, vendored from
 * portlink-platform brand-marks.json). The previous set was the P cut out of the raster wordmark,
 * with a sliver of the "o" at its right edge (fixed 27.11.2026).
 *
 *   npx tsx scripts/generate-brand-icons.mjs          write everything
 *   npx tsx scripts/generate-brand-icons.mjs --check  fail if a vector file drifted
 *
 * Vector files: public/brand/portlink-mark.svg (currentColor), portlink-icon.svg (rx 420 tile),
 * portlink-mark-navy.svg and portlink-wordmark-navy.svg (for the share card).
 * Raster files (headless Chrome, transparent corners): public/icon-192.png, public/icon-512.png,
 * public/apple-touch-icon.png (180, square: iOS rounds it), app/favicon.ico (16, 32, 48).
 * The share card is re-cut separately by scripts/build-og-card.sh, which reads the navy files.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { portlinkMark, portlinkWordmark, markSvg, iconSvg, portlinkIcon } from '../lib/brand/portlink-mark.ts'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = (rel) => path.join(ROOT, rel)

const vectors = {
  'public/brand/portlink-mark.svg': markSvg(portlinkMark),
  'public/brand/portlink-mark-navy.svg': markSvg(portlinkMark, portlinkIcon.plate),
  'public/brand/portlink-wordmark-navy.svg': markSvg(portlinkWordmark, portlinkIcon.plate),
  'public/brand/portlink-icon.svg': iconSvg(420),
}

if (process.argv.includes('--check')) {
  const drift = Object.entries(vectors).filter(([rel, body]) => { try { return readFileSync(out(rel), 'utf8') !== body } catch { return true } })
  if (drift.length) { console.error(`generate-brand-icons: drift in ${drift.map(([r]) => r).join(', ')}; run the generator`); process.exit(1) }
  console.log(`generate-brand-icons: ${Object.keys(vectors).length} vector files match the clean P source`)
  process.exit(0)
}

mkdirSync(out('public/brand'), { recursive: true })
for (const [rel, body] of Object.entries(vectors)) writeFileSync(out(rel), body)

/** Chrome renders each tile at its exact pixel size with a transparent page, so corners stay clear. */
const require = createRequire(import.meta.url)
let chromium
try { ({ chromium } = require('playwright-core')) } catch { ({ chromium } = require(process.env.PLAYWRIGHT_CORE || '/Users/nyx/.hermes/node/lib/node_modules/@playwright/cli/node_modules/playwright-core')) }
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ deviceScaleFactor: 1 })
async function png(svg, size) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${size}" height="${size}" style="display:block" `)}</body></html>`)
  return page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } })
}
const rounded = iconSvg(420), square = iconSvg(0)
writeFileSync(out('public/icon-192.png'), await png(rounded, 192))
writeFileSync(out('public/icon-512.png'), await png(rounded, 512))
writeFileSync(out('public/apple-touch-icon.png'), await png(square, 180))
const icoSizes = [16, 32, 48]
const icoImages = []
for (const s of icoSizes) icoImages.push(await png(rounded, s))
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
console.log(`generate-brand-icons: ${Object.keys(vectors).length} vector files, icon-192, icon-512, apple-touch-icon, favicon.ico (${icoSizes.join('/')})`)
