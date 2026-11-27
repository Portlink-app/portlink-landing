# Unified landing claim and asset evidence

Execution-ID: portlink-unified-landing-20261124. Status: source inventory with the copy boundary accepted below; final rendered copy remains subject to acceptance.
M = primary session measured. R = scoped scan-worker findings, not independently exercised in the product.

## Product claims requiring correction before implementation

| Proof | Claim | Source | Disposition |
|---|---|---|---|
| R | Platform Wheelhouse board, pipeline, dashboard, calendar, timeline, table and to-do | portlink-platform src/modules/wheelhouse/components/wheelhouse-tabs.tsx:24 at 2fd760bf905f3238baa457d77babcdff09087872 | Source-backed; runtime acceptance pending |
| R | Timeline has point scheduling, not spanning Gantt bars | same repo timeline-view.tsx:18,28 | Keep copy factual; never promise Gantt spans |
| R | Backlog is read-only triage from Backlog-named lanes | src/app/(app)/backlog/page.tsx:6,10,17 | Source-backed |
| R | Restricted boards and access audit | src/modules/wheelhouse/board-actions.ts:63,88,94 | Source-backed; no security guarantee inferred |
| R | Card links include call, voyage, vessel, deal and contact | src/modules/wheelhouse/card-actions.ts:52 | Publish generic linked records, no invented entity count |
| R | Departure-moved automation, shift_due, Trello/Jira/CSV imports | EMBARK web/src/lib/boards/rules-linked-cron.ts:87; rules.helpers.ts:23,48,53; import/import.types.ts:9 at d7478f69c85867cecabd0aeaacca17f80256b418 | Present in Embark boards source. Not found in scanned Platform Wheelhouse source. Do not silently promote to shipped Platform Wheelhouse; reconcile product boundary with Starboard |
| R | Feedback-to-card automation | PLATFORM src/lib/fb/route-to-card.ts:43 | Dormant unless mapped, not generally available |
| R | Atomic booking capacity lock | EMBARK supabase/migrations/0106_seatless_guests.sql:100 and web/src/app/api/public/start-booking/route.ts:179 | Source-backed; no concurrency or production test in this task |
| R | Vipps/MobilePay | EMBARK web/src/lib/payments/vipps-offer.ts:13,23 | Conditional on active configuration and currency, never universal availability |
| R | Payment provider | EMBARK web/src/lib/payments/index.ts:82,91 | Configured Connect preferred; otherwise inactive config yields StubProvider. Avoid implying every deployment takes live payments |
| R | Accounting integrations | EMBARK web/src/lib/integrations/adapters.ts:17,23 | fiken, tripletex, e-conomic adapters, availability requires configured(). No live connection claim |
| R | Website templates | EMBARK web/src/lib/templates/catalog.ts:26,64,82,96,110,124,138 | Current catalogue names Atlas, Basecamp, Lumen, Mercado, Terminal, behind website entitlement. Plan names Almanac, Harbour, Compass are unsupported by this current source. Use generic template copy until reconciled |
| M | Pilot pricing and response/trial promises | landing components/sections/AccessSection.tsx; app/api/access/route.ts | Existing historical terms are not approval for new unified copy. Preserve payload/handler while replacing presentation promises only within approved scope |

## Wheelhouse asset candidates

The five exact filenames ending -portlink.jpg were not observed in four scoped roots (Platform, Embark, .buzz/RESEARCH, Projects/_evidence) using hidden/no-ignore filename enumeration. Five unsuffixed candidates exist under:

/Users/nyx/Projects/portlink/portlink-platform/docs/redesign-shots/

| Proof | File | SHA256 |
|---|---|---|
| R | A09-cl-cl-wheelhouse-1440-dark.jpg | acb60753581f8c744034f9dbac45a7566ae1da7ae912d78f9752e1e7b745e8c7 |
| R | A08-cl-wheelhouse-timeline-1440-dark.jpg | d20f40925b1b464926310a6bb197c9734ee85a6244e58aaa5c0c32f6f539ca41 |
| R | A09-cl-wheelhouse-pipeline-1440-dark.jpg | cfd02d00206c5bec1879c6468da8b874585c43606d941f66c3620a02cca3f341 |
| R | A08-cl-wheelhouse-calendar-1440-dark.jpg | 4705191139ac2d23b6ca6efce9ed824cf1a9ec96645270b54aabf32f9d73b212 |
| R | A09-cl-cl-wheelhouse-390-dark.jpg | 1089277d14a6a5e56400120ee94085317119fc052fd6ca6ebf9501f6842bcd8d |

R provenance: docs/a11y/manifest.json records source b32bde7b, clean capture at 2026-09-06T04:27:09.152Z, frozen data at 2026-09-03T16:54:32.124Z. A separate foundation-capture-2026-09-08 record is explicitly a branch probe, not a replacement canonical corpus. Do not mislabel these files as current runtime captures or rename and ship them without visual/provenance reconciliation.

M: inspected all five candidates with view_image. They show demo-tenant product screens, not fabricated marketing mockups. The phone capture is a full-page image with the product bottom bar part-way down; it must not be presented as an iPhone application. Preserve native aspect ratios instead of assuming 16:10.

M: dimensions measured with the installed sharp metadata API (no raw image bytes printed): board 1440x1210; timeline 1440x900; calendar 1440x900; pipeline 1440x1105; phone board 390x1307. The earlier sips path was refused by read-hygiene as a raw text read. The supported image viewer and metadata-only API resolved that instrument limitation. Historical dates and demo figures remain part of the captures; caption them as a product example and never claim current live data.

Chose: current source and exact provenance over blindly publishing the master plan's inherited claims. Because: template names and Wheelhouse automation source differ materially from the brief. Revisit-if: Starboard supplies a newer authoritative product contract or a reproducible shipped runtime proving the claims.

## Remaining evidence

Real product capture, dimensions and visual inspection; final claim selection after the boundary reconciliation; Embark pricing remains qualitative and disabled; iPhone remains roadmap-only. No live payment, accounting, email or customer-data mutation occurred.

## Accepted copy boundary

Source: Starboard event `0117f22817a9ae1471447b905ef9b3136d32e727ad8c94d989f00a1c01058f2a` in the existing Development thread. This decision controls implementation and final acceptance, superseding inherited template names and automation/import claims in the foundation plan and visual contract.

- Use generic Embark website-template copy. Do not publish Almanac, Harbour or Compass as available templates.
- Label the departure interaction **Illustrative workflow** immediately beside its controls. The label must remain visible in the initial, changed and reset states, including keyboard, mobile and reduced-motion use.
- Surrounding headings, descriptions, feature lists and calls to action must not imply shipped Wheelhouse departure automation or imports. A disclaimer beside the sample cannot qualify an availability promise elsewhere.
- Explain linked work using only the bounded source evidence above. Do not claim that an interaction in this website demonstrates a current shipped product feature.

Chose: source-bounded copy and an explicitly illustrative departure sample.
Over: inherited plan claims, or removing the sample entirely.
Because: the inventory establishes a product mismatch between Embark boards and Platform Wheelhouse.
Revisit-if: reproducible evidence from the intended product establishes the capability.

Acceptance: inspect every rendered route, metadata and interactive state for unsupported availability implications. A source check alone does not close this gate.
