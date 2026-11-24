#!/usr/bin/env node
// Run with node --import tsx. Geometry and palettes are imported, never copied.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { berthLink, portlinkSymbolSvg } from '../lib/brand/portlink-symbol.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const check = process.argv.includes('--check')
const outputs = new Map()
const sizes = [16, 24, 32, 64, 512]
for (const variant of Object.keys(berthLink.variants)) {
  outputs.set(`public/brand/portlink-symbol-${variant}.svg`, portlinkSymbolSvg(variant))
  outputs.set(`public/brand/portlink-symbol-${variant}-mono.svg`, portlinkSymbolSvg(variant, true))
}
const headings = [
  'Maritime work, connected.', 'One connected operation.', 'Start with your role.',
  'See one port call.', 'Built around the work.', 'See Portlink at work.', 'Shape the next step.',
  'One call. Shared context.', 'Your role, in context.', 'Work from the same call.',
  'Plan the whole voyage.', 'Keep what the fleet learns.', 'See where the costs change.',
  'Build the cost picture.', 'Explore your operation.', 'Bookings meet the quay.',
  'Your website. Your bookings.', 'Know what leaves today.', 'Built for Nordic payments.',
  'Connect to cruise demand.', 'Keep the follow-up moving.', 'Pricing for your operation.',
  'See Embark in your day.', 'Tasks that follow the work.', 'Start with what needs you.',
  'Move the departure.', 'Context on every card.', 'Choose the view you need.',
  'Follow the work to payment.', 'Bring your work with you.', 'Coming soon on iPhone.',
  'See Wheelhouse in context.',
]
const fontCss = `@font-face{font-family:"Schibsted Grotesk";src:url(../../app/_fonts/schibsted-grotesk-latin.woff2);font-weight:400 900}@font-face{font-family:Manrope;src:url(../../app/_fonts/manrope-latin.woff2);font-weight:200 800}@font-face{font-family:"JetBrains Mono";src:url(../../app/_fonts/jetbrains-mono-v24-latin.woff2);font-weight:100 800}`
const specimen = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Berth Link specimen</title><link rel="stylesheet" href="../../app/master-palette.css"><style>${fontCss}
*{box-sizing:border-box}body{margin:0;background:#eef0f4;font-family:Manrope,sans-serif}main{--acq-display:"Schibsted Grotesk";--acq-body:Manrope}section{padding:32px;overflow:auto}h1,h2,p{margin:0 0 24px}.sizes{display:flex;align-items:center;gap:32px;flex-wrap:wrap}.sample{margin:0}.sample img{display:block;max-width:none}.sample figcaption{margin-top:12px;font-size:14px}.probe{padding:24px;background:var(--ds-canvas)}button{padding:12px 24px}.headings{max-width:1280px;margin:auto}.headings h2{margin-bottom:32px}.og{width:1200px;height:630px;display:grid;grid-template-columns:720px 480px;overflow:hidden;background:#eef0f4;color:#111418}.og-copy{padding:56px;display:flex;flex-direction:column;justify-content:space-between}.og-copy img{width:64px;height:64px}.og h2{font:600 64px/1 "Schibsted Grotesk";letter-spacing:-.035em;max-width:18ch}.og-stage{background:#0a2342;display:flex;align-items:center;padding:24px}.og-stage img{width:100%;height:auto;object-fit:contain}.og-copy p{font-size:20px}.og-wrap{overflow:auto;padding:24px}.placeholder{color:#f2f5f9;font-size:20px}.icon-exports{display:flex;gap:32px;padding:32px}@media(max-width:600px){section{padding:20px}.sizes{gap:24px}.headings h2{max-width:none}}
</style><main data-unified data-theme="light"><section><h1>Berth Link</h1><p>Original Portlink company symbol proposal. Private preview specimen.</p></section>
${Object.keys(berthLink.variants).map((variant)=>`<section data-theme="${variant==='light'?'light':'dark'}" ${variant==='brand'?'data-ds-scope="brand"':''}><h2>${variant[0].toUpperCase()+variant.slice(1)} symbol</h2><div class="sizes">${sizes.map(size=>`<figure class="sample"><img id="symbol-${variant}-${size}" src="../../public/brand/portlink-symbol-${variant}${size===16?'-mono':''}.svg" width="${size}" height="${size}" alt="Portlink ${variant} symbol at ${size} pixels"><figcaption>${size} px${size===16?' monochrome':''}</figcaption></figure>`).join('')}</div><div class="probe" data-probe="${variant}"><p>Port-call record</p><button class="commit-action">Book a walkthrough</button> <a class="interactive-link" href="#headings">View typography</a><p class="telemetry">18.06.2027 kl. 10.00</p></div></section>`).join('')}
<section class="headings" id="headings"><h1>Maritime work, connected.</h1>${headings.map(t=>`<h2>${t}</h2>`).join('')}</section>
</main><div class="icon-exports"><img id="icon-16" width="16" height="16" src="../../public/brand/portlink-symbol-brand-mono.svg" alt="16 pixel favicon"><img id="icon-32" width="32" height="32" src="../../public/brand/portlink-symbol-brand-mono.svg" alt="32 pixel favicon"><img id="icon-48" width="48" height="48" src="../../public/brand/portlink-symbol-brand-mono.svg" alt="48 pixel favicon"><img id="touch-icon" width="180" height="180" src="../../public/brand/portlink-symbol-brand-mono.svg" alt="Touch icon"></div>
${[['company','Maritime work, connected.','Portlink','portlink-ch1-hero-readiness-2880x1800.webp'],['platform','One call. Shared context.','Portlink Platform','portlink-ch1-hero-readiness-2880x1800.webp'],['embark','Bookings meet the quay.','Embark by Portlink','embark-ch1-hero-departures-2880x1800.webp'],['wheelhouse','Tasks that follow the work.','Wheelhouse by Portlink',null]].map(([slug,title,label,src])=>`<div class="og-wrap"><article class="og" id="og-${slug}"><div class="og-copy"><img src="../../public/brand/portlink-symbol-light.svg" alt="Portlink"><h2>${title}</h2><p>${label}</p></div><div class="og-stage">${src?`<img src="../../public/product-pages/d14/${src}" alt="Complete ${label} product capture">`:'<p class="placeholder">Wheelhouse board capture slot.<br>Evidence supplied by Keel before export.</p>'}</div></article></div>`).join('')}
</html>`
outputs.set('docs/brand/symbol-specimen.html', specimen)
const failures = []
for (const [relative, content] of outputs) {
  const target = path.join(root, relative)
  if (check) {
    if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== content) failures.push(relative)
  } else {
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, content)
  }
}
if (failures.length) { console.error(`Generated asset drift: ${failures.join(', ')}`); process.exit(1) }
console.log(`${check?'Checked':'Generated'} ${outputs.size} symbol/specimen files from canonical geometry`)
