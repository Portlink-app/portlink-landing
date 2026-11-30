# Unified landing media evidence

Execution-ID: portlink-unified-landing-20261124. Generated deterministically by scripts/prepare-unified-media.mjs.

## Scope and decisions

Only new responsive derivatives, five byte-preserved historical Wheelhouse originals, and their typed registry are owned here. Existing D14 and upstream Wheelhouse source files remain unchanged. Remove these scoped additions to reverse this preparation. No image editor, palette changes, cropping, fabricated product screen or new dependency is involved.

Chose: local responsive WebP derivatives and byte-preserved originals. Over: relying on the acquisition-only Next image configuration, or shipping full-resolution images at every size. Because: the new pages need complete screenshots at their intrinsic ratio and a bounded transfer size. Revisit-if: a shared image pipeline replaces both consumers with equivalent measured image quality.

## Consumer API

Import UNIFIED_MEDIA, ProductEvidence and evidenceSrcSet from lib/unified-media.ts. Each evidence entry supplies src, width, height, alt, caption, product, route, source, captureDate, provenance, status and derivatives. Render the complete intrinsic ratio with height:auto and object-fit:contain. Use evidenceSrcSet(asset) on a WebP source. The original src is a fallback. Never impose 16:10 on Wheelhouse or phone captures. Render asset.caption beside its image. The phone example is mobile web, never an iPhone app.

## Provenance

D14 metadata comes from the existing components/product/d14Assets.ts registry. Its cited historical master folder is PORTLINK_PRODUCT_LANDING_REFS_2026-11-05/phase5-assets-d14. No exact capture timestamp was established; captureDate is null rather than invented.

Wheelhouse originals come from portlink-platform/docs/redesign-shots/. The cited corpus manifest is portlink-platform/docs/a11y/manifest.json: source b32bde7b, capturedAt 2026-09-06T04:27:09.152Z, frozenAt 2026-09-03T16:54:32.124Z. These remain historical demonstration evidence. The five original hashes below are pinned before any import; the generator refuses a mismatch. Parent visual acceptance is recorded in UNIFIED-LANDING-TRUTH.md, not claimed as repeated by this worker.

## Verification

Generate: node --import tsx scripts/prepare-unified-media.mjs. First import only: add --source-root followed by the upstream docs/redesign-shots directory. Verify without writes: node --import tsx scripts/prepare-unified-media.mjs --check.

Every generated buffer is decoded to assert dimensions. --check regenerates into memory and compares SHA256, so corruption or generator drift fails. All source hashes are compared before and after transformation. Widths are 640, 960, 1440, 1920 and 2880 where possible, plus the native width; never upscale. Native 390px mobile gets only a 390px derivative. WebP quality 85, effort 6. Largest derivative up to 960px: 85960 bytes; up to 1920px: 215626 bytes. Budgets 220 KiB and 600 KiB respectively.

| Evidence key | Native dimensions | Original SHA256 | Derivatives |
|---|---|---|---|
| readiness | 2880x1800 | 783b1f69a6402cc811f2ad34968491c4b3f1daccc3b6e3146695ec0ae8515604 | 640x400: 34814 bytes; 960x600: 64340 bytes; 1440x900: 116296 bytes; 1920x1200: 158072 bytes; 2880x1800: 270932 bytes |
| voyage | 2880x1800 | 7560639314b6f0438c9aae44221f27165decb5b52ea4b3a1d56ec0642b96a55d | 640x400: 46162 bytes; 960x600: 85960 bytes; 1440x900: 155790 bytes; 1920x1200: 215626 bytes; 2880x1800: 375626 bytes |
| gangway | 780x1688 | bfe635b517dc01c7364d79efc2135cde83bdcb0656b0422908b861960b0b3357 | 640x1385: 52794 bytes; 780x1688: 68832 bytes |
| deployment | 2880x1800 | b8605370f4e5f8b74851d0902b558f89489d47a379c0ff76db6a420bbd37b2db | 640x400: 27274 bytes; 960x600: 50760 bytes; 1440x900: 92602 bytes; 1920x1200: 125518 bytes; 2880x1800: 219976 bytes |
| departures | 2880x1800 | 3160c618fb6f2e29b358783401adb43ef81746f0ab93b55503ee45729b277853 | 640x400: 32868 bytes; 960x600: 58590 bytes; 1440x900: 104526 bytes; 1920x1200: 143156 bytes; 2880x1800: 244660 bytes |
| dispatch | 2880x1800 | fecec919e4434101a338a40bc511a49caeeef2c025984d4ea79a75eeb2efc41a | 640x400: 26498 bytes; 960x600: 49768 bytes; 1440x900: 89550 bytes; 1920x1200: 123406 bytes; 2880x1800: 209352 bytes |
| bookings | 2880x1800 | 546b53ba25c2d03616cd672104157b575ee986f77c20f2284e51e89e8fcbcd60 | 640x400: 25818 bytes; 960x600: 48634 bytes; 1440x900: 86330 bytes; 1920x1200: 120156 bytes; 2880x1800: 203514 bytes |
| operator | 2880x1800 | f0cf358f1ec8fdff929a9c62cefbc41f05dd62109fecbb906a94221dad1fbde7 | 640x400: 25904 bytes; 960x600: 48534 bytes; 1440x900: 86316 bytes; 1920x1200: 117572 bytes; 2880x1800: 201060 bytes |
| wheelhouseBoard | 1440x1210 | acb60753581f8c744034f9dbac45a7566ae1da7ae912d78f9752e1e7b745e8c7 | 640x538: 32160 bytes; 960x807: 61834 bytes; 1440x1210: 115932 bytes |
| wheelhouseTimeline | 1440x900 | d20f40925b1b464926310a6bb197c9734ee85a6244e58aaa5c0c32f6f539ca41 | 640x400: 25114 bytes; 960x600: 47216 bytes; 1440x900: 93020 bytes |
| wheelhousePipeline | 1440x1105 | cfd02d00206c5bec1879c6468da8b874585c43606d941f66c3620a02cca3f341 | 640x491: 26244 bytes; 960x737: 48064 bytes; 1440x1105: 92186 bytes |
| wheelhouseCalendar | 1440x900 | 4705191139ac2d23b6ca6efce9ed824cf1a9ec96645270b54aabf32f9d73b212 | 640x400: 13866 bytes; 960x600: 24560 bytes; 1440x900: 47230 bytes |
| wheelhouseMobile | 390x1307 | 1089277d14a6a5e56400120ee94085317119fc052fd6ca6ebf9501f6842bcd8d | 390x1307: 40390 bytes |

## What is still unmapped

Final in-browser image legibility, responsive selection, image transfer under actual device pixel ratio, and layout belong to the parent consumer verification gate. These prepared assets do not establish current shipped capability or a live product capture.

## Media task handover

Status: asset preparation complete, consumer acceptance open. Owner: Keel integration session. Owned paths: lib/unified-media.ts, scripts/prepare-unified-media.mjs, public/wheelhouse/, public/product-pages/d14/responsive/ and this document. No commit or external write was made by the media worker. Source originals remain byte-preserved.

Next action: render UNIFIED_MEDIA entries with evidenceSrcSet and visible historical captions; validate selected network resources and complete aspect ratios on the four routes. The media worker has no running process or unresolved asset-generation dependency. Resume with the no-write --check command above. Preserve other sessions' changes. The parent should carry this handover into its existing execution state before compaction or a clean session handover.
