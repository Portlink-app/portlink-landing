# Unified landing baseline and consumer map

Source: 58ae55d21cef235bb91655fb6540d913b3234276. Execution-ID: portlink-unified-landing-20261124.
Measurements below are M (read or executed in this session), except explicitly marked historical source claims.

## Before measurements

- `npm run verify`: exit 0. Full output: /Users/nyx/Projects/_evidence/portlink-unified-landing-20261124/baseline/verify.log.
- `npm run build`: exit 0, including real prebuild and postbuild. Full output: /Users/nyx/Projects/_evidence/portlink-unified-landing-20261124/baseline/build.log.
- Built scene proof: 7 Wide + 7 Narrow, 7/7 scene IDs, one initial active panel.
- Built films: 12 pages inspected, 4 poster references, 0 film bytes in server markup.
- Built anchors: 183 fragment links resolve across 18 routes.
- Built acquisition HTTP: slash canonicalisation, 5 handoffs, 4 neighbours, assisted configuration.
- Harbour: 95664-byte HTML, 14 capture stills allowed, no video/sequence references.
- Generic wiring scanner: 38 links, 1 field, 0 form actions, 143 files. Its dynamic-form undercount is covered by the payload inventory below.

## System map and blast radius

Root `app/layout.tsx` imports globals, mounts skip link, consent manager, first-party tracker and organisation JSON-LD for every route. Global CSS imports font faces, vendored tokens/styles and Tailwind. A global selector change reaches Contact, campaign pages and Harbour. New theme overrides must stay beneath `[data-unified]`, never root html/body. Reversal is reverting this preview's commits; no database or remote state is involved.

`app/page.tsx` mounts Nav, FilmHero, PainSection, PlatformExplorer, EcosystemSection, TeamProofSection, AccessSection and Footer. The scene checker follows the literal homepage PlatformExplorer mount and registry, so retain it visibly. `components/scenes/chapters.ts` owns dashboard/calls/review/finance/work/messages/compliance and both authored layouts per scene.

`app/(product)/layout.tsx` imports product.css and acquisition fonts. Portlink and Embark child layouts mount ProductSession for their respective product; preserve that for topic routes and saved preferences. The four existing samples live in PortlinkLiveWorkspaceSample.tsx and EmbarkQuayCheckInSample.tsx. Their UI styles and fonts need scoped reconciliation, not a second demonstration implementation.

Harbour consumes shared PageNav, MotionProvider, ContactForm and Footer, plus its scoped tokens. Changes to those shared components require before/after Harbour comparison. Protected paths: app/harbour, components/harbour, public/media/harbour-2026-11, public/media/harbour-v2, app/_ds.

Landmines: generated app/_ds; Next .next cache and build-time public env; product.css scope; alias values resolved in parent theme; Next headers overriding route headers; scripts tied to literal source shapes; ProductSession and legacy fragments; film gate's positive poster control.

## Route inventory

Pages: /, /portlink/, /embark/, /contact/, /team/, /privacy/, /harbour/, /innovasjon-norge/, /portlink+griegconnect/, /leads/, /seatrade/, /seatrade/terms/, /seatrade/report/, /seatrade/me/, /seatrade/unsubscribed/.

Topic pages: /portlink/planning/, /portlink/coordination/, /portlink/accounts/, /embark/departures/, /embark/capacity/, /embark/bookings/. Metadata routes: manifest, robots, sitemap and favicon. /platform/ and /wheelhouse/ are additions.

POST handlers: /api/access, /api/havn, /api/seatrade, /api/seatrade/notes, /api/intel/v, /api/intel/cron. GET handlers: /start, /api/seatrade/leaderboard, /api/seatrade/stats, /api/seatrade/ref, /api/seatrade/export, /api/seatrade/verify, /api/intel/export, /api/intel/login. /api/seatrade/unsubscribe supports GET and POST.

Next uses trailingSlash. All paths preserve SAMEORIGIN, strict-origin-when-cross-origin and disabled camera/microphone/geolocation. /start uses 307, private/no-store, no-referrer and noindex/nofollow. A missing slash gives 308. Seatrade verification/unsubscribe and intel login retain 303 redirects.

## Conversion and fragment contracts

`resolveAcquisitionEntry` maps cruise/agent/tour to cruise_line/port_agent/dmc, requires a valid configured HTTPS origin and rejects duplicate/unknown selection. Vessel, Embark and Wheelhouse use assisted /#access. No new URL policy.

Contact payload: intent, role, name, email, company, fleetSize, portCallsPerYear, currentPdaTool, cruiseCallsPerYear, berths, currentSystem, portsOperated, cruiseLinesServed, agentSoftware, destinationsCount, groupSizeTypical, bookingLeadTime, need, timeline, existingSystems, keyPorts, message, website. Dynamic IDs come from useId; form names are contact-who/contact-detail. Browser tests must intercept transport; existing access tests exercise the actual handler with isolated mail. No test submission to a live mail transport.

Contact keeps intent=build. AccessSection keeps literal ContactForm intent=pilot. Harbour also mounts pilot intent. Personalisation controls carry company name, brand colour and role; topic state follows #demo-topic, popstate and hashchange.

Homepage IDs: main, hero, pain, dashboard, ecosystem, roles, port-call-story, team-proof, mission, access, pilot, and all chapter IDs. Delivered mail uses /#access. Existing Portlink IDs: overview, live-record, voyage-ais, gangway-signoff, pda-fda, demo, product-consent. Existing Embark IDs: hero, overview, quay-checkin, dispatch, paid-before, cruise-bridge, demo, product-consent. Keep legacy fragments as meaningful aliases.

## Provenance and claims traps

D14 assets are bound by components/product/d14Assets.ts to public/product-pages/d14. Historical source documentation calls them Tiller master captures under RESEARCH/PORTLINK_PRODUCT_LANDING_REFS_2026-11-05/phase5-assets-d14; do not upgrade that to newly measured production proof. Acquisition coast/operator imagery is explicitly generated, so cannot stand in for product screenshots.

Existing AccessSection advertises permanent pricing and response/trial promises. The new brief prohibits carrying unapproved commercial terms forward. It must offer scoped copy without changing unrelated Contact or Harbour mail contracts. Current handler and ContactForm themselves retain old demo wording; reconcile carefully within the authorized presentation scope and disclose any unresolved contradiction to Starboard.

## What is still unmapped

Tiller's new contract; resolved Wheelhouse screenshots and source truth; final copy-to-claim registry; post-change interactive acceptance; persistent host service and second-device verification. Baseline browser captures are recorded separately in baseline/consumer.json when complete.
