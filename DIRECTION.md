# The Working Berth: unified website visual contract

24.11.2026. Execution `portlink-unified-landing-20261124`. Private preview only.
Tiller owns this contract, palette and symbol. Keel owns route composition and integration. Starboard owns independent acceptance. The numbered One Harbour direction retained below applies only to `/harbour/`; its consumers and reference numbers remain unchanged.

## Positioning & Idea

Portlink connects port-call planning, excursion operations and linked tasks. The company page explains the suite; each product page proves a distinct job and has a direct acquisition path.

On this page, the ship-to-shore connection is carried by the Portlink P (Berth Link was rejected by David on 27.11.2026; see "Symbol and asset contract") and the relationship between substantial product evidence rows. The visitor's memorable action is working with a real product example. A departure-date example remains subject to the source boundary in docs/UNIFIED-LANDING-TRUTH.md.

Competitor test: a generic task app can show a board, but cannot supply Portlink's same-call workspace, quay check-in, cruise trade and linked-departure examples. Those working examples carry the idea. The symbol is recognition, never evidence of product functionality.

Inventory: shared port-call record, cruise line, port agent, Shorex DMC, vessel, gangway, estimate versus final account, direct booking, quay check-in, departure, linked task, Norwegian team. No invented customer logos, proof statistics or commercial promises.

## Information & Communication Architecture (13.12.2026 Rescore Direction)

### Audience, Context & Goal Matrix

| Primary audience | What they know on arrival | #1 question or objection | Single action the page must earn |
|---|---|---|---|
| Cruise line marine / shorex ops | Know port-call email chaos; do not know if Portlink covers agents, vessels and shorex together | Can all parties work on one port call without exposing private commercial terms? | Inspect the live Bergen port call and request a walkthrough |
| Port agent / terminal ops | Live in email, spreadsheets and PDA/FDA updates | Will this show what is still open on a call and who owns the next step? | Switch role views on the Bergen checklist and request a walkthrough |
| Tour & activity operator (maritime or land-based) | Need direct bookings, capacity and check-in; may not work with cruise ships | Does Embark fit my tour type (sauna, walking, kayak, RIB) and how is a season quoted? | Inspect a live departure, check tour-type fit and request a walkthrough |
| Maritime operations lead evaluating task boards | Familiar with generic boards (Trello, Monday, Asana) | How is Wheelhouse different from a generic board, and can we use it standalone? | Open a berth task linked to MS Aster Brisa and request a walkthrough |

### 3-Second Above-the-Fold Hero Contract

Every route establishes Category, Audience, Core Differentiator and Next Action on screen 1 at 1440x900, 1280x800 and 390x844 before scrolling, with company branding controls collapsed behind "Preview with my brand":

- `/` (Home): `Plan port calls and run tours` + supporting line naming cruise lines, port agents and tour operators + direct maritime/tour paths + live Bergen call, departure and task evidence.
- `/platform/`: `One record for each port call` + supporting line naming confirmed vs open arrangements and ownership + working Bergen open-items switcher (Port agent vs Cruise line) beside the copy on desktop and immediately below actions on phone.
- `/embark/`: `Tour bookings and check-in` + supporting line covering website bookings and arrival tracking + live departure board supporting both maritime (Fjord RIB Safari) and non-maritime (Floating Sauna) tours.
- `/wheelhouse/`: `Track work by port call` + supporting line stating vessel, owner, deadline and standalone option + interactive linked berth task card (`Confirm berth allocation · Skolten North 3`) openable on screen 1.

### Decision-Ordered IA & Stakeholder Visibility

1. **Immediate value prop + working task proof** (Screen 1 hero + interactive task card; brand customizer collapsed on demand).
2. **Audience or role routing + interactive product demonstration** (Home: maritime vs tour operator paths + linked call-change demo; Platform: Bergen workspace + roles; Embark: 20 tour types + bookings/dispatch/check-in; Wheelhouse: linked berth tasks + the labelled illustrative linked-departure sample; no shipped departure automation is claimed, per docs/UNIFIED-LANDING-TRUTH.md).
3. **Substantiated customer proof near the first task** (Vela Nordic in Greenland: 150+ shore excursions, 26 ports, 250+ contacts on Platform and Wheelhouse; on Embark attributed strictly to Platform and the DMC relationship, never direct Embark adoption).
4. **Practical details, pricing basis and roadmap separation** (Embark pricing inputs stated plainly; Wheelhouse standalone use and iPhone roadmap clearly separated from live web capabilities; Seatrade expired prize draw labelled closed in isolated preview).
5. **Low-friction walkthrough request** (`Request a walkthrough`, carrying product and role context, optional qualification details, clear distinction between a request and a confirmed booking, preview-safe submission).

### Copy & Voice Rules

- Operational English, concrete nouns and verbs, zero marketing puffery, zero em dashes (U+2014) or en dashes (U+2013), always `Portlink` (Rule #36).
- Every `h1`-`h6` stays at 2 lines or fewer at 1440, 1280, 768 and 390.
- Updated 13.12.2026 catalog references (`design-catalog --org portlink`): Refero styles `cc4a63c8-2160-4006-8b5e-b70c9476b3da` (Asana, light-first enterprise coordination) and `5faa8caf-af3b-4cf9-a784-407a15c2347f` (Zendesk, compact interactive fragments); 21st.dev `14886` (Alqemist Interactive Demo) and `9679` (Spatial Product Showcase), adapted strictly into canonical `@portlink/tokens`.

## References

Primary composition: https://linear.app/ . Secondary paired evidence fields: https://akercompanies.com/ . Secondary exploration/acquisition separation: https://lightshiprv.com/ . All captured with playwright-cli at 1440x900 and 390x844, at 0/25/50/75/100 percent scroll on 24.11.2026. Evidence: `/Users/nyx/Projects/_evidence/portlink-unified-landing-20261124/tiller/references/` (expires 24.12.2026).

Measured browser values:

| Reference | Desktop | Phone | Bounded adaptation |
|---|---|---|---|
| Linear | H1 64px/64px, tracking -1.408px; x=78px, width 1282px; fixed 73px header | H1 38px/41.8px, x=23px, width 343px; fixed 65px header | Large product evidence and persistent direct navigation. Reject its four-line phone title, dark palette, pills and AI positioning. |
| Aker | First measured H2 36px/36px, tracking -0.72px; paired field 698px, x=22px | 24.7897px/24.7897px, x=15.25px, width 359.5px | Alternating paired fields and grounded photographs. This is a real-estate site, not maritime product evidence. Reject serif, pill/glass actions and decorative numbering. |
| Lightship | H1 72.0022px/72.0022px, tracking -3.60011px; x=28px | H1 40.1256px/40.1256px, tracking -2.00628px; x=28px | Product, technology and company destinations stay separate. Reject the star symbol, loading theatre and cinematic dependency. |

Aker exposes Lenis, GSAP, eight canvases and one video in the measured DOM. Lightship exposes Lenis and one video. Linear exposed neither Lenis nor GSAP globals in the probe. A missing global is not proof a bundled library is absent. Desktop Lightship's initial capture showed its loader; the stable recapture replaces that first measurement set.

Catalog evidence uses Portlink-isolated design-catalog: Linear style `3affd07f-e21e-46a4-8aee-26accba689a6`, Aker `9b254d6b-c287-43f0-bdc3-99f61afbdac1`, Lightship `236dd313-80f1-4778-a7dd-4edaa82e485e`. 21st search returned product hero 4710 and demo panel 26630; neither scaffold is imported because decorative overlap or mockup framing would obscure complete screenshots. GetLayers was absent from the current tool metadata inventory; no GetLayers composition ID or use is claimed.

Reference lock: preserve substantial product media, persistent navigation, short arguments and distinct chapter compositions. Change three axes: D14 faces instead of reference fonts; neutral/navy/teal semantic roles instead of reference palettes; complete product screenshots and interactive proofs instead of cropped decorative interfaces. No reference asset, stylesheet, font or bundle is shipped.

## Visual System

`app/master-palette.css` is the sole preview override. Import after vendored styles and Tailwind, before normal rules. Do not modify `vendor/portlink-tokens/`, and never apply `data-unified` to html or body. UnifiedShell carries `data-unified data-theme="light"` and the existing `display.variable` and `body.variable` classes from `components/acquisition/fonts.ts`.

Measured correction to the planning sample: next/font registers synthetic family names, not literal Schibsted/Manrope names in fonts.css. Bind `--ds-font-display` to `--acq-display` and `--ds-font-sans` to `--acq-body`. No mono face is registered or shipped: `--ds-font-mono` resolves to Manrope in `@portlink/tokens` (3.1.0 and 3.6.0 alike), so metrics use Manrope with `font-variant-numeric: tabular-nums`. The specimen uses the same local font files solely for independent raster inspection.

Measured contrast (canonical `@portlink/tokens` 3.1.0 values, recomputed 04.12.2026): #131313/#efefef 16.16:1; #67676c/#e5e7eb 4.54:1; #f2f5f9/#0a2342 14.42:1; #ffffff/#176d7a 5.99:1; #eaf0f4/#162334 13.80:1; #6bd9d4/#0a2342 9.39:1. Colours and every alias are in the CSS contract. Light (`--ds-*` in `vendor/tokens.d14.css`): canvas #efefef, white surface, ink #131313, muted #67676c, primary #25272b with white ink, link/accent #176d7a. Dark: canvas #0e0e10, surface #19191c, ink #f2f2f3, primary #eaf0f4 with #162334 ink, link/accent #6bd9d4. Brand: #0a2342 with #f2f5f9 ink; raised #1e3a5f. Brand uses dark action tokens, so a charcoal button never disappears on navy. Theme scopes also set their own foreground and background; rebinding variables alone would leave a dark section with inherited light-theme text.

60-30-10 means neutral remainder, 25 to 35 percent navy authored surface, and at most 10 percent interactive emphasis. Exclude genuine screenshots/photos from the histogram and report their share. Do not recolour product evidence. Lane colours and semantic status indicators remain inside relevant product examples; they are not extra marketing accents. Warning yellow is never small text on white.

Type: Schibsted Grotesk 600 headings, Manrope 400 body/600 actions, Manrope with tabular numerals for real metrics, timestamps and identifiers (the `--ds-font-mono` contract; no separate mono face ships). H1 clamp(2.25rem,1.1rem + 4.3vw,4.5rem), line-height 1, tracking -0.035em, 18ch. H2 clamp(1.75rem,1.1rem + 2.4vw,3.25rem), line-height 1.08, tracking -0.025em, 24ch. Body clamp(1rem,0.96rem + 0.15vw,1.125rem), line-height 1.6, 62ch. Shorten any heading exceeding two lines; never clip it. The full exact scale and scopes are executable CSS.

Radius 4/8/12/16px; commitment controls 8px, minimum 44px tall. Inline links underline. Focus uses a 2px ring and 2px offset; the offset shows the surface underneath, so no painted gap is needed, and brand scopes rebind the ring colour. No decorative shadow, glass, gradient, eyebrow or pill.

## Storyboard & Motion Spine

Complete route copy, anchors, component ownership, product truth limits, responsive geometry and sculpture specification are pinned in [the visual contract](docs/brand/VISUAL-CONTRACT.md). It carries the recovered Master Plan's sections 2, 3 and 5 without a second planning run.

- Company: split introduction and finite company sculpture (now the Portlink P; Berth Link rejected 27.11.2026); three horizontal product evidence rows; role links; retained PlatformExplorer; team evidence; existing access form and pilot terms; navy footer.
- Platform: heading and full-width readiness image; role descriptions; live workspace; AIS planning; upright gangway and season evidence; PDA/FDA sample; explicitly labelled pilot capabilities; access.
- Embark: departures hero; website booking; dispatch and quay check-in; payment support; cruise-trade sample; linked tasks; qualitative pricing; access.
- Wheelhouse: board hero; today's work; deterministic departure-date example; linked records; actual view captures; pipeline; import/access explanation; explicitly coming-soon iPhone; access.

**Ruling, 27.11.2026 (David, relayed by the coordinator in this session):** "you removed all the animation of the last version". The motion level he has seen (template test on :4330, harbour-v4 on :4320) is the floor. This replaces the earlier cap of 12px over 320ms once and the four-second sculpture.

Reference inventory (measured in Chromium at 1440x900 and 390x844, frames in `_evidence/portlink-unified-landing-20261127/motion/refs/`): :4330 has an intro loader, WebGL gradient field, a tilted hero card that flips into a suite card on scroll, a marquee band, a card stack that swaps product screens and turns into an emblem, a particle sphere, a horizontal product strip, a 3D scatter of screenshots and a chrome sculpture CTA (Lenis + own ticker). Harbour-v4 has Lenis, a sticky stage whose camera moves per chapter while the product screen under it changes, a chapter bar with progress and copy steps scrolling past the pinned stage.

Spine, all routes. Lenis on fine pointers from 1024px, synced to the GSAP ticker, adopting outside scroll jumps (fragment, keyboard, find). GSAP ScrollTrigger drives everything below the fold. Staged hero entrance in CSS keyed on `html[data-intro]`, which an inline script sets before first paint only when motion is allowed: the header drops in, the headline rises word by word out of a mask, the lead and actions follow, the hero picture opens from an inset clip; complete by 1.2 s. Each h2 rises word by word from a mask as its chapter enters; copy, lists and points follow in a stagger (24px, 0.7 s). Product pictures open with a scrubbed clip wipe and settle from 1.12 scale. Navy chapters expand from an inset rounded panel to full bleed as they arrive (the section-to-section transition). A 3px scroll progress bar under the header. Hover and press: actions press to 0.97, links thicken their underline, product pictures lift 1.5 percent inside their frame, product marks turn on hover.

- Company (superseded by the showreel section below; Berth Link rejected 27.11.2026): once per session an intro loader shows the mark on navy and wipes up (0.75 s). Hero: procedural Three.js sculpture of the mark in brushed metal on navy, assembling once, idling with bounded pointer parallax and turning with the scroll as the hero leaves. Suite: each product row reveals its capture by scrubbed wipe while its mark turns in like an emblem. A product marquee band runs between suite and roles.
- Platform, Embark, Wheelhouse: the hero capture becomes a camera stage (harbour-v4 pattern). On desktop it stays in place while three steps scroll past and the camera moves over the real screen to each region (Platform: readiness, checklist, activity stream; Embark: quay check-in, fleet and guide capacity, departure schedule; Wheelhouse: views, active lanes, review and done), with a step counter and progress bar, then pulls back to the whole screen.

Guarantees. Content is complete in server HTML; without JavaScript, with reduced motion or with the visible Motion toggle off, nothing is hidden, no renderer is imported and the stage is a picture with its three steps listed under it. Transforms and clip only, so no layout shift; stages use CSS sticky, never pin spacers. The 3D renderer is imported lazily when the hero is near the viewport, renders only while visible and the document is visible, caps device pixel ratio (1.75 desktop, 1.5 phone), disposes every GPU resource on unmount, and falls back to the SVG symbol if WebGL is missing. Phones keep the sculpture, reveals and wipes, without Lenis and without the pinned camera (steps listed instead). Pause media and animation outside the viewport and on hidden documents.

Chose: Lenis + GSAP ScrollTrigger + a procedural Three.js sculpture and a scrubbed camera over real captures. Over: the 12px/320ms cap, and over copying the template's particle sphere and sparkle star. Because: David's ruling sets the floor; the camera stage gives the reference's motion while showing only real product screens; the sculpture uses the canonical geometry, no model file. Revisit-if: phone frame time exceeds 20 ms p95 in Chromium or WebKit, or founders ask for a calmer register.

### Company home: the showreel (supersedes the company bullet above)

**Ruling, 27.11.2026 (David, relayed by the coordinator):** "Yes, build it", approving `/Users/nyx/Projects/portlink/design/unified-landing/PLAN-2026-11-27.md`: the home is built from the :4330 showreel, re-skinned to the master palette (first to Berth Link, which David then rejected the same day; see the ruling below), with three calm product pages. **Gates confirmed by David 27.11.2026** (relayed by the coordinator: "all confirmed, you are the boss"): the GetLayers template may be used on public portlink.app. The second gate, Berth Link as the public symbol, was reversed by David later on 27.11.2026.

**Ruling, 27.11.2026, later the same day (David, relayed by the coordinator):** "Berth Link?? i also hate the new logo suggestion ... i think we already have the waypoint logo". Berth Link is rejected, superseding the confirmation above. Nothing is named "waypoint"; the live Portlink mark is the traced rounded P (portlink-platform `src/design-system/assets/brand-marks.json`, vendored read-only as `lib/brand/portlink-mark.ts`). Five brand-family proposals for Portlink, Wheelhouse and Embark are at `/Users/nyx/Projects/portlink/design/brand-family-2026-11-27/`; David has not picked. Directions 1 to 3 keep today's P untouched, so the P is the parent mark now and product marks await his pick.
- Chose: today's Portlink P on every surface (header, loader, footer, the company card and dive, the finale sculpture, favicon, touch and share icons), and wordmark-only labels for Embark and Wheelhouse read from one module (`lib/brand/product-marks.ts`, rendered by `components/brand/ProductMark.tsx`).
- Over: keeping Berth Link until a family is picked (David rejected it), drawing any new symbol (not his ask; the five families are the proposals), and keeping Embark's older symbol on the unified routes (it would pre-empt his family choice).
- Because: the P is the live mark and survives directions 1 to 3 unchanged; one module means the chosen family drops in as a data change with no rework.
- Revisit-if: David picks a family (set each product's `mark` in `lib/brand/product-marks.ts`; if he picks direction 4 or 5, which alter the P, regenerate `lib/brand/portlink-mark.ts` and the icons with `npx tsx scripts/generate-brand-icons.mjs`), or Kris disagrees at release (rule #33). Kris's own agreement (rule #33) is not evidenced in writing here; Starboard carries it at release. Scope stays local commits and the private preview; release is a separate step.

**Ruling, 27.11.2026 (David, relayed by the coordinator): product marks are brand family 1, "Alphabet".** Source: `/Users/nyx/Projects/portlink/design/brand-family-2026-11-27/svg/d1-alphabet/` and its README.md. Portlink keeps today's P untouched (the family's P path is byte-identical to `lib/brand/portlink-mark.ts`). Wheelhouse is a W of three board columns; Embark an E whose middle arm runs past the stem as the gangway; Platform, Portlink's own product, is the P on the same family tile and is always labelled "Portlink Platform".
- Chose: Alphabet. Files copied unedited to `public/brand/alphabet/` by `scripts/import-brand-family.mjs` (`npm run check:brand` refuses an edited or stale copy); light grounds show the family tile, navy grounds the designed on-navy mark without its plate; all through `lib/brand/product-marks.ts` and `ProductMark` (never below 16px; tiles used at 18px and up).
- Over: the four other families (2 Bridge tile, 3 Signals, 4 Harbour cut, 5 Chart waypoint).
- Because: David's pick; it is also the clearest at small sizes in the family's own size test (all three read at 16px) and keeps the P unchanged.
- Revisit-if: trademark counsel objects. Open: Kris's written agreement (rule #33), and `/Users/nyx/Projects/portlink/design/brand-family-2026-11-27/TRADEMARK-CHECK-2026-11-27.md` (Wheelhouse and Embark are registered by others in the US for marine software; no legal clearance yet).

Storyboard (one scroll value p from 0 to 1 over the showreel track, 1 300vh on desktop and tablet, 1 100vh on phones; the template's timeline is re-implemented as Portlink's own pure functions of p, the 11 numbered moments are the plan's inventory):

1. Loader (#1, adapted): the Portlink P rises on navy and the panel wipes up, once per session, 0.78 s, never locks scroll.
2. Header drops in (#2, kept, 0.7 s).
3. Hero card (#3, #4): full-bleed navy card, a moving navy and harbour-cyan light field (Portlink's own WebGL shader, pixel ratio 1, 36 fps), the real h1, lead and actions; centre, a framed uncropped Platform readiness screen tilting with the cursor. Scrolling, the headline letters drop and blur out from the last letter, the card shrinks by clip (never by width or height) and turns 90 degrees into the first carousel slot, where the slider has panned to the upright gangway sign-off phone capture.
4. Marquee (#5, kept): product capabilities in navy display type behind the carousel, focusing in as the card turns.
5. Carousel (#6, re-skinned): four cards turn through -270 degrees: Platform (phone capture), Embark (departures), Wheelhouse (board), and a company card (the Portlink P with "Portlink AS, built in Norway. One record for ship and shore.").
6. Into the P (#7 slot): the particle sphere and star are dropped. The small navy P on the company card grows; the point held at the centre of the screen moves from the middle of the P to its solid stem, so the camera ends inside the letterform and the frame is navy; "One record. Ship and shore." rises letter by letter with its supporting line.
7. Edge glow (#8, adapted): a quiet harbour-cyan glow in two corners behind the navy chapters; desktop only.
8. Products rail (#9, adapted): four framed real screens slide in and pan sideways (port calls, voyage planning, departures, boards). No video until real recordings exist.
9. Camera flight (#10, re-skinned): the camera flies through 14 real screens across all three products in depth, uncropped on navy tiles.
10. Finale (#11, replaced): the camera arrives in a navy frame where the procedural Portlink P sculpture (the clean vector extruded in brushed metal) rises, turns to the viewer and gains its depth with the scroll and the call to action lands; a canvas-coloured frame closes the scene, and the server chapters follow (suite, roles, ecosystem, team, access).

Guarantees for the showreel. Every word, heading and link a reader needs is in server HTML: the hero card's h1, lead and actions, and the chapters after the track. Decorative copies (cards, rail, tiles, finale) are `aria-hidden` with non-focusable links. An inline script sets `html[data-showreel]` before first paint only when motion is allowed; only then does CSS give the track its height and make the stage sticky, so no layout shift ever comes from the showreel mounting, and scroll-driven motion uses transform, opacity, filter and clip only. Without JavaScript, with reduced motion or with Motion off the home is the navy hero card and the chapters, with no track and no WebGL. Turning Motion off removes the track at once. Shaders and the sculpture are created only while their scene range is near, render only while visible, and are disposed on unmount.

Chose: re-implement the showreel's choreography on the site's GSAP and Lenis driver with clip and transform geometry. Over: importing the template's react-spring engine and components (a second motion engine, template code inside the site, width and height animation that measured CLS 1.81) and over the harbour scene (WebKit p95 28 ms). Because: the reference look with one engine, no layout shift and content readable without JavaScript. Revisit-if: phone p95 above 20 ms in Chromium 4x or WebKit, or CLS at or above 0.1. (The licence question is closed: confirmed by David 27.11.2026.)

## Desktop + Mobile Product Choreography

1440x900: 1280px container, 80px gutters, 12 columns/24px gaps, 72px header, 96px anchor clearance. At 1280x800: 32px gutters, 1216px content. At 768x1024: 32px gutters, 704px content, 8 columns/20px gaps, 64px header and 88px anchor clearance. At 390x844: 20px gutters, 350px content, 4 columns/16px gaps, 64px header and 88px clearance.

Section gaps 96/64/48px desktop/tablet/phone. Hero padding after header 64/40/24px. No fixed hero height. Pair columns collapse below 1024px; every child min-width:0. Product heroes put evidence below copy; only the company hero uses a side sculpture. Primary acquisition is visible without animation; the header action becomes unfilled when the hero action or form submit is visible.

Desktop 2880x1800 product shots keep complete 16:10 bounds, width 100%, height auto, contain. Mobile 780x1688 captures remain upright. A desktop screen reduced to phone width is only an overview: pair it with a genuine phone capture, complete interactive sample or labelled enlarged Detail. No invented mobile UI. Product image frame 12px desktop/8px phone, no browser dots. Photography alone may crop with an explicit focus point. Actual Wheelhouse dimensions are measured by Keel before insertion.

Master Plan copy is authoritative except the following shorter headings, selected to avoid three-line phone headings: company suite "One connected operation."; company access "See Portlink at work."; Platform hero "One call. Shared context."; Platform planning "Plan the whole voyage."; Platform access "Explore your operation."; Embark bookings "Your website. Your bookings."; Embark pricing "Pricing for your operation."; Wheelhouse records "Context on every card." These keep the supporting explanations unchanged. Specimen browser checks must confirm the resulting two-line maximum.

## Symbol and asset contract

Updated 28.11.2026: the refined Alphabet set (review of 28.11.2026) replaces the earlier FINAL Alphabet files. Berth Link stays rejected (David, 27.11.2026); its geometry, generator and exports are gone and `check:acquisition` refuses any return.

**Chose / Over / Because / Revisit-if (marks, 28.11.2026).**
- Chose: the reviewer's refined set, path A, from `/Users/nyx/Projects/portlink/design/brand-family-2026-11-27/review-2026-11-28/svg/refined/` (REVIEW.md beside it). The P is untouched. W and E are redrawn from the P's stem, bowl and terminals at one scale, the Platform dot is the wordmark's i-dot, and the Embark gangway is tilted. Chosen in this session on David's "you are the boss"; reversible through the single marks module.
- Over: the earlier FINAL Alphabet set (`svg/d1-alphabet/`).
- Because: in the earlier set the company tile and the Platform tile were indistinguishable at 16 to 24px (one to three teal pixels apart, two navies, two radii), W and E were not drawn from the P, and the company lockup showed two different Ps.
- Revisit-if: David prefers the earlier set. That is a file swap: point `SRC` in `scripts/import-brand-family.mjs` back at `svg/d1-alphabet/`, run it, and set the paths in `lib/brand/product-marks.ts`.

Rules, enforced by `npm run check:acquisition` (journey contract) and `npm run check:brand`:
- **A navy tile always means a product.** Platform is the P with a teal dot in the bowl, Wheelhouse the W with a teal board column, Embark the E with a teal gangway. On navy grounds a product shows its light tile (`*-icon-on-navy.svg`).
- **The company never sits on a tile.** It signs with the traced Portlink wordmark (`components/brand/PortlinkWordmark.tsx`, minimum 14px tall) in the header (24px), the mobile menu (24px), the footer (36px, on navy) and the showreel company card. Its favicon is the bare P cropped to the letter (`portlink-favicon.svg`, which turns light in a dark tab strip). Its touch icon is the light tile. The intro loader shows the bare P (`components/brand/PortlinkP.tsx`).
- **Small-size rule:** below 24px Platform uses `platform-icon-small.svg` / `platform-icon-on-navy-small.svg` (the full counter fill), chosen in `markFile()`; product tiles never render under 16px.
- **One source:** every mark file is copied byte for byte into `public/brand/marks/` by `scripts/import-brand-family.mjs`; `--check` (in prebuild) refuses an edited, extra, missing or stale file against the design source. `lib/brand/product-marks.ts` is the only place a path is named.
- **Rasters:** `npx tsx scripts/generate-brand-icons.mjs` cuts `app/favicon.ico` (16/32/48, the bare P) and `public/icon-192.png`, `icon-512.png` and `apple-touch-icon.png` (the light tile) from the refined files, and stamps their digests in `public/brand/icons-source.json`. `--check` refuses a changed source or the return of the retired company tile (`public/brand/portlink-icon.svg` and its helpers).
- **OG:** 1200x630 `public/og/portlink-2026-11-28.png`, the traced wordmark (no tile) over the neutral ground with one real product image; re-cut only by `scripts/build-og-card.sh`.

Legacy routes outside the unified shell (havn, seatrade, mail) still carry their older marks until step 5 of the fix plan moves their shell.

## Chose / Over / Because / Revisit-if

Chose: product-performs composition, today's Portlink P (Berth Link rejected 27.11.2026), server-rendered product chapters and one optional company sculpture.
Over: dense-tiles (small fragments would obscure port-call evidence), quiet-instrument (440 to 560px reading column underserves dashboards), and a pinned cinematic route (delays role and access destinations).
Because: the delivered product examples do the persuasive work and remain usable without motion. Small-size raster checks decide silhouette viability, not a decorative 3D render.
Revisit-if: David picks a brand family, genuine product capture cannot support a claim, or Kris does not agree at release (Berth Link, confirmed and then rejected by David on 27.11.2026, is out; Kris's own agreement (rule #33) to the marks is not evidenced in writing here, Starboard carries it at release). Company-wide adoption and trademark clearance are outside this preview.

The random draw's founder letter, single-field form and shutter reveal are rejected against the explicit brief: retain verified team material, the complete existing form and visible static content. Product-performs supplies evidence scale, not authority to replace working acquisition.

signature-ok: mono https://linear.app/ Only genuine product timestamps, metrics and record identifiers use the required D14 mono; navigation and prose remain Manrope.
signature-ok: hairline https://linear.app/ Screenshot boundaries, forms and operational tables require separation; no decorative full-page grid.
signature-ok: outlined-box https://linear.app/ Readable product samples and actual form controls retain functional bounds; marketing sections use space and tone.

## Verification boundary and still unmapped

This is the section 6.2 design handoff, not completion of the integrated website. Tiller verifies symbol rasters, theme aliases, local font consumption and OG/specimen layout. Keel owns all four final route renders, Cold Hero Gates, full verify/build, wiring-kept, exact-HEAD website-verify receipts and private preview; Starboard owns acceptance. No route-wide receipt or live preview is claimed by this asset delivery.

Unmapped here: Wheelhouse source provenance, actual final viewport surface proportions, final route overflow/heading wraps and 3D runtime performance. Each has a named Keel integration gate in the local visual contract and execution state. No unresolved foundational design choice is delegated.

# Preserved One Harbour direction

The following historical contract is retained byte-for-byte. Its numbered sections, typography and waivers apply to `/harbour/` only. They do not override the unified route contract above.

# One Harbour: umbrella page direction, scroll script and execution plan

18.11.2026. Authored by Fable 5.2 on David's brief (event 22707ce6, with additions dc0eae0c, 80aec9d7, 28423d13). Keel builds, Tiller owns the shared design pieces, Starboard accepts. This is a new page beside portlink.app. It edits nothing on the existing landing page.

## Positioning & Idea (1. Verdict)

**One Harbour.** One cruise call into one Greenland harbour, followed by scroll from the planner's desk to the guide's phone, where every room the camera enters ends on the real screen that person works in.

Idea sentence: on this page, the route line the planner draws becomes the camera path the visitor scrolls along. Competitor test: a port cost system or a booking tool cannot make this sentence true, because only Portlink has a real product screen at each stop.

The one live thing: the thread map. It is always on screen, shows where you are in the harbour, and jumps you to your own desk in one click.

## 2. Chose / Over / Because / Revisit-if

Scores are my judgement of visitor outcome (1 to 5), not measurements.

| Direction | Gets it in 10 s | Keeps context | Product legible | Phone | Credible | Reaches own role | Sum |
|---|---|---|---|---|---|---|---|
| (a) Full AI-video scrubbed film | 3 | 2 | 2 | 2 | 3 | 2 | 14 |
| (b) Real-time 3D fjord (three.js) | 3 | 5 | 3 | 2 | 2 | 5 | 20 |
| **(c) Hybrid: layered harbour plate, AI-video dives, real captures** | 4 | 5 | 5 | 4 | 4 | 5 | **27** |
| (d) Real drone footage of Ilulissat | 4 | 3 | 4 | 4 | 5 | 4 | 24 |

**Chose:** (c). The harbour is one generated still, cut into depth layers and moved in real time. Generated video is used only for seven short dives through a window or door. Every claim sits on a real capture.

**Over:** (a), (b) and (d).

**Because (the honest technical reason):**
- Generated video is a fixed strip of frames. It cannot reframe for a phone, cannot guarantee that two clips show the same harbour, cannot hold legible UI, and cannot jump to a role without a long seek. Scrubbing it needs every frame stored as an intra frame, so weight grows with every second.
- Real time can do all of that, but a photoreal Greenland in three.js at web budgets reads as a game demo.
- So each tool does only what the other cannot. The layered plate carries geography, continuity and role jumps. Video carries the moments parallax cannot fake. Each dive is conditioned on a frame exported from the plate, so its geometry matches.
- Each dive plays forward on the way in and reversed on the way out. That halves the clip count and makes "zoom in and out" literal.
- (d) is the most credible, but no footage exists and it cannot be shot now. It stays as the upgrade path, since plate and clips are swappable slots.

**Revisit-if:** the one-dive slice (gate G5) fails the continuity check twice, real Ilulissat footage becomes available, or the founders decline the spend.

### Resolving the locked 09.2026 direction

`docs/LANDING-DIRECTION.md` rejected "an immersive 3D ship spectacle, which demonstrates little about the software and replaces the real product evidence". This direction keeps that judgement and binds the spectacle to four testable rules:

1. Every pinned stop ends on a real capture covering at least 55 % of the viewport, held for at least 0,7 screens.
2. The Atlantic crossing runs on the product's own chart (a real capture), not on generated ocean.
3. Generated footage is never on screen for more than 1,4 screens without a real product surface.
4. The reduced-motion page (stills, captures, full copy) makes every claim on its own. It is the server markup. The film is only its camera.

## 3. The world

One place, lit by low summer sun. The page labels it as an illustrated West Greenland harbour (see Q2 on naming).

| Anchor | Place | Role | Product |
|---|---|---|---|
| HQ | Cruise line office, far away, off the map edge | Itinerary planner, port ops | Portlink platform |
| A1 | Cruise ship at anchor in the bay, two tenders | Vessel, nav team | Portlink platform |
| A2 | Grey two-storey office, east end of the quay | Port agent | Portlink platform |
| A3 | Yellow timber office, centre of the quay | DMC | Portlink platform |
| A4 | Red hut with a jetty, west shore | Tour operator | Embark |
| A5 | Open tour boat among icebergs at the fjord mouth | Guide | Embark field mode |

**How context is kept:**
- **The ship is the carried subject.** It is drawn as a route on the planner's screen, crosses on the chart, anchors in the bay, and leaves at the end. It is a separate sprite, so it is always where the story says.
- **The thread.** A 2 px Low sun line starts on the last waypoint of the route in the hero capture, leaves through the HQ window, becomes the route, then links ship, agent and DMC. It draws as you scroll and never resets.
- **The thread map.** A schematic of the same harbour, drawn in code from the plate, with HQ as a node on the left edge joined by a dashed route. Current stop pulses, visited stops are filled, and each node is a button.
- **Two threads, honestly.** The Portlink thread ends at the DMC. Embark has its own thread (hut, jetty, boat). The camera walks between them along the quay. No data link between the two products is drawn or claimed (Q6).
- **Lit windows.** A role active on the call has a lit window. At the final pull-back all windows are lit, with copy stating that each role sees only its part.

## Storyboard & Motion Spine (4. Scroll script; Lenis and GSAP wiring in section 7)

Ranges are in screens (1,0 = one viewport height). Total 23,2 screens on desktop, about 16 on phone. One sticky stage of 100svh sits inside a tall track. Nothing is pinned by spacer.

**Stop grammar, used by S6 to S10 (2,0 screens each):** travel along the thread on the plate (0,5), dive in with the clip forward (0,4), hold on the real capture (0,7), dive out with the clip reversed (0,4). During the hold the capture lifts off the monitor to at least 55 % of the viewport. Three short paragraphs step in beside it: Today, With Portlink, On screen.

**Fallback grammar, unless a shot says otherwise:**
- Reduced motion: a normal section in document flow, with the interior still on one side, the capture on the other, and the same three paragraphs. No sequence file is requested.
- Phone (390x844): the plate reframes in portrait, a dive becomes a three-still scrubbed zoom (outside, threshold, inside), and the capture is the 390x844 product capture at near full width.

Claim status tags used below:
- **[C]** documented in `docs/CONNECTED-PORT-CALL.md`.
- **[T-shown]** shown or stated as existing by a founder in the pilot session. Verify in the capture.
- **[T-ask]** requested by the port-ops voice. Pilot work only, never present tense.
- **[E]** Embark facts from the brief.

**S0. Hero: the planner's desk** · 0,0 to 1,0 · Itinerary planner · Portlink platform
- Camera: static. Still K6 (desk, planner from behind), with capture P1 composited on the monitor at 45 % of the viewport or more.
- Copy: H1 "One port call. Every desk." Line: "Follow one cruise call from the planner's screen to the guide's phone, on the real screens each role works in." Buttons: "Follow the call" and "Book a working session".
- Out: scroll lifts P1 off the monitor to full frame.
- Fallbacks: this frame is the reduced-motion hero. Phone: H1 above, P1 phone capture below, K6 as a dimmed field.

**S1. The plan the bridge can load** · 1,0 to 2,6 · Itinerary planner · Portlink platform
- Camera: none. P1 holds large, with crops P2 then P3 replacing the right third.
- Pain today:
  - Planners "still stuck in Google Earth" (T:8).
  - Separate weather research for every new region (T:62).
  - The voyage order arrives three weeks before, against an itinerary planned two years earlier, causing retrospective changes (T:23).
- Portlink changes:
  - Routes follow chart markings and are trained on AIS tracks of passenger ships [T-shown, T:2, T:62].
  - Typical wind, waves and sea temperature for the planned dates [T-shown, T:62].
  - RTZ, GPX and CSV in and out, so the plan loads into the ECDIS [T-shown, T:14 to T:23].
  - Stated limit, on the page: planning software, not navigation. The nav officer still audits the track (T:32, T:38).
- Proof: P1, P2, P3.
- Copy: H "The plan the bridge can load." Line: "Draw the route on charts made for planning, check typical conditions for your dates, export RTZ for the ECDIS."
- Out: P1 shrinks back onto the monitor. The thread lights on the route's last waypoint.

**S2. Out through the window** · 2,6 to 3,6 · transition
- Camera: clip C1, pulling back from the monitor past the planner and out through the glass facade. The thread holds its screen position.
- Copy: none.
- Out: the exterior fades to a navy field and chart P4 scales in from the window position.
- Fallbacks: reduced motion omits the shot. Phone: two-still crossfade.

**S3. The crossing** · 3,6 to 6,0 · Cruise line port ops and cost forecasting · Portlink platform
- Camera: slow pan along the real chart capture P4, following the route. The ship marker travels the line. A mono counter shows distance run, read from the demo voyage's own figures.
- Pain today:
  - Forecast against actual on fixed port costs is the number port ops cannot close (T:128).
  - Agent PDAs arrive late and are prepared under sheer volume (T:122 to T:128, T:140).
  - Ports publish tariffs after the budget deadline, so planners argue for an inflation caveat (T:134).
  - Weekend and overtime windows move mooring, pilotage and towage (T:122, T:197).
  - En-route pilotage and immigration get left out and explained later (T:307).
  - The incumbent named in the session is MXP: import errors, slow paid support, hard ticketing (T:164, T:170, T:235).
- Portlink changes:
  - Fuel sits on the voyage from distance and speed, with rates you can override [T-shown, T:77].
  - Port costs join when the agent's estimate lands on the same call [T-shown, T:83; C].
  - Pilot work, worded as such: timestamped quotations and the lag between a tariff's publication and its arrival in the system as a published measure [T-ask, T:208].
- Proof: P4, P5.
- Copy: H "The cost is already moving." Line: "Fuel is on the voyage from the first waypoint. Port costs join it when the agent's estimate lands on the same call."
- Out: the chart zooms to the ship marker at the satellite layer and matches still K12.
- Fallbacks: reduced motion shows static P4 with the route and P5 beside it. Phone: P4 cropped tall, counter under the headline.

**S4. Into the fjord** · 6,0 to 7,2 · transition
- Camera: clip C2. Top-down over the ship, descend and tilt up to reveal the fjord, ending on the plate's wide view with the ship at the bay entrance.
- Copy: none.
- Out: the last frame is the plate. Real time takes over invisibly.

**S5. Arrival** · 7,2 to 8,2 · all roles
- Camera: real-time drift on the plate. The ship sprite moves to anchor, tenders leave, the thread map docks bottom left, and three windows light in turn.
- Copy: H "Anchored. Now it gets busy." Line: "One ship in the bay, four teams ashore and on board, one call record between them."
- Out: the thread runs from the ship to A2.

**S6. Port agent** · 8,2 to 10,2 · Portlink platform
- Camera: stop grammar, clip C3 through a first-floor window to the agent's desk.
- Pain today:
  - The volume of PDA requests, often prepared at entry level and chased by automated reminders (T:128, T:140).
  - Fees re-supplied call after call (T:128).
  - The standing suspicion that agents mark up (T:152, T:155).
- Portlink changes:
  - The cruise line requests an agent. Accepting creates or staffs the one call, never a duplicate [C].
  - The agent sends the estimate on that record and the cruise line reviews it there [C].
  - Not every party sees every cost line [C].
- Proof: P6, then crop P7.
- Copy: H "One request. One estimate." Line: "Accept the call, send the PDA on the shared record, and see the cruise line's review there."
- Out: C3 reversed to the quay. The thread runs to A3.

**S7. DMC** · 10,2 to 12,2 · Portlink platform
- Camera: stop grammar, clip C4 into the yellow building.
- Pain today: every cruise client sends a different format (Excel, PDF, email), so the day goes to data entry, not review (T:289). This is the only DMC pain in the transcript. A DMC session is needed before final copy (T:161, T:194).
- Portlink changes: a shore request arrives on the call it belongs to as tour intake marked "Quote requested". It is not a confirmed excursion [C].
- Proof: P8, with the status visible.
- Copy: H "The request lands as intake." Line: "A shore request arrives on its call, marked quote requested. Nothing reads as confirmed until you confirm it."
- Out: C4 reversed. The Portlink thread ends here. The camera follows a tender west across the water with no thread drawn.

**S8. Tour operator's hut** · 12,2 to 14,4 · Embark
- Camera: 0,7 of travel across the harbour, then clip C5 through the hut door to a laptop on a wooden counter.
- Pain today: none sourced. The transcript has no tour operator voice. Do not write one. Source it from the Ilulissat Tours deployment before final copy.
- Embark changes: departures, guide assignment, bookings, payments and a booking widget in one back office for small operators [E].
- Proof: P9.
- Copy: H "Tomorrow's departures, staffed." Line: "Embark runs departures, guides, bookings and payments for small tour operators. First deployment: Greenland."
- Out: C5 reversed to the door, then a real-time pan to the jetty. The Embark thread starts.

**S9. On tour** · 14,4 to 16,2 · Guide · Embark field mode
- Camera: clip C6. Low flight from the jetty between icebergs, catching an open boat and settling over the guide's shoulder on the phone.
- Proof: P10 (390x844), composited on the phone, then lifted to full height.
- Copy: H "The tour, in the guide's hand." Line: "Embark field mode is the guide's phone view on tour. This is the real screen."
- Out: P10 shrinks back to the phone.
- Fallbacks: on phone, P10 fills the visitor's own screen at 1:1. That is the strongest frame on the page.

**S10. The bridge** · 16,2 to 18,0 · Vessel, nav team · Portlink platform
- Camera: clip C7. Lift from the phone, cross to the anchored ship, up the hull and through the bridge window to a console monitor.
- Pain today:
  - Late voyage orders against old plans (T:23).
  - Lessons from the last call at the same port are saved nowhere (T:274).
  - Routes are re-keyed on board (T:20).
- Portlink changes:
  - The call is handed over to the vessel [C].
  - Once the voyage is active, a changed berth or a cross-day change is a material amendment with vessel-side acknowledgement. A same-day time change can apply directly [C].
  - Never claimed: timed automatic handover, guaranteed vessel notification.
- Proof: P11, an amendment with a changed berth marked material.
- Copy: H "A berth change is never small." Line: "On the call record a changed berth is a material amendment. A same-day time shift is treated differently."
- Out: C7's last 30 % reversed, out of the bridge window, then a short dissolve to the plate at A1. This is the page's only dissolve.

**S11. Departure** · 18,0 to 19,2 · Port ops and port agent · Portlink platform
- Camera: real time. Tenders return, the ship weighs anchor and moves to the fjord mouth. P12 sits at 55 % on the right.
- Pain today:
  - Reconciling estimate against actual by hand (T:155).
  - Finding what drove a variance after berth changes (T:283).
- Portlink changes: with the departure report complete and signed by both sides, a draft FDA is generated, using actual amounts where supplied and estimates otherwise [C]. Never claimed: automatic payment, fully actualised costs.
- Proof: P12.
- Copy: H "Estimate and actual, one record." Line: "The agent's estimate and the draft FDA sit on the same call, not in two spreadsheets."

**S12. The whole harbour** · 19,2 to 20,4 · all roles
- Camera: real-time pull back to the wide plate. Both threads complete, all windows lit, thread map fully filled.
- Copy: H "One call. Each role, its part." Line: "Shared context is not shared everything. Each workspace sees what its role on the call allows."
- Out: the plate scales down into the top of a Mist field.

**S13. Three products** · 20,4 to 21,8 · normal flow on Mist
- Layout: the plate, small, with three regions named on it. It is not a card row.
  - Portlink: HQ, ship, agent, DMC. One sentence, crop of P1.
  - Embark: hut and boat. One sentence, crop of P9.
  - Wheelhouse: a named node with a link and no claims (Q5).
- Copy: H "Three products, one company."

**S14. Working session** · 21,8 to 23,2 · normal flow
- Left: the offer, worded per role (section 9). Right: the existing `ContactForm` with `intent="pilot"`, unedited.
- Copy: H "Bring one port to a session." Line: "We block the time, open your port on screen and work through it with you."
- The footer closes with the wordmark at full width.

## 5. Asset list

### Real captures

All from one seeded demo call: same vessel, port and dates in every workspace, labelled as demo data. Each at 1440x900 and 390x844, 2x, via `capture.mjs`.

Shipped set (20.11.2026): P1, P3, P4, P5, P6, P8, P12 recaptured from a production build of platform `main` at `b4e545cd` with the merged #3230 seed (`demo_harbour_ilulissat.sql`), render clock pinned to 18.11.2026 kl. 15.25 UTC. Desktop: P1, P3, P4, P5, P6, P8, P9, P12. Phone: P1, P5, P6, P8, P9, P12. P9 is Embark (separate database), not recaptured. P2, P7, P10, P11 have no clean capture and stay removed.

| ID | Screen | Used in |
|---|---|---|
| P1 | Voyage planning: map, route, waypoint list | S0, S1, S13 |
| P2 | Crop: typical conditions for the planned dates | S1 |
| P3 | Crop: import and export menu (RTZ, GPX, CSV) | S1 |
| P4 | Voyage map, satellite layer, whole route, stitched to 4320 px wide | S3 |
| P5 | Voyage costs: fuel and port cost | S3 |
| P6 | Agent workspace: accepted request, estimate sent | S6 |
| P7 | Crop: cruise line review of the estimate | S6 |
| P8 | DMC tour intake, "Quote requested" | S7 |
| P9 | Embark: departures with guide assignment | S8, S13 |
| P10 | Embark field mode, 390x844 only | S9 |
| P11 | Amendment with changed berth marked material | S10 |
| P12 | Departure close-out with draft FDA | S11 |

### Generated stills

| ID | Still |
|---|---|
| K0 | Master harbour plate, 21:9, upscaled to 8192 px, cut into six layers: sky, far ice and mountains, water, quay and buildings, foreground rock, plus sprites |
| K1 to K4 | Close tiles of agent office, DMC office, hut door, and hut jetty looking to sea. Each is img2img from the K0 crop at its camera anchor |
| K2s | Ship close tile at A1 |
| K5 | HQ exterior from outside the window |
| K6 to K9 | Interiors: HQ desk, agent desk, DMC desk, hut counter |
| K10 | Over the shoulder of a guide holding a phone in an open boat |
| K11 | Bridge console with a monitor |
| K12 | Top-down open sea with ship and wake |
| Sprites | Ship side-on, two tenders, tour boat, as isolated cut-outs |

**Style block, prepend to every prompt:**

> Photoreal documentary look, West Greenland coastal town in summer, low golden sun from camera left, clear cold air, long shadows, deep navy water with drifting icebergs, painted timber buildings, natural colour grade. No text, no lettering, no logos, no watermark, no lens flare. People only from behind or over the shoulder, never facing camera. Any monitor, laptop or phone shows a flat, evenly lit light-grey panel with no content.

**K0:**

> Wide establishing still from a hillside about 60 m up, looking north-west across a small Arctic harbour. A stone quay runs left to right in the midground. A grey two-storey office stands at its east end, a yellow timber office at its centre. A small red hut with a jetty sits on the west shore. A mid-size white cruise ship lies at anchor centre-right, with two orange tenders between ship and quay. Icebergs at the fjord mouth, an ice-filled fjord beyond, bare rock foreground. 35 mm, deep focus, horizon on the upper third, 21:9.

**Interior template (K6 to K9, K11):**

> Interior of [room], a desk with one large monitor centred in frame and square to camera, filling one third of the frame width. One person seated at left, seen from behind. A window at right shows [the harbour or a city]. 28 mm, eye level, soft daylight plus low sun through the window, 16:9.

### Generated clips

Seven clips, eight if C7 has to split. All are image-to-video with first-frame and last-frame conditioning, 16:9, 1080p, 24 fps, subject in the centre third. Every prompt ends: "One continuous move, no cuts. Camera comes to a complete stop for the final second. First frame equals the start image, last frame equals the end image."

| ID | Shot | Start, end | Length | Prompt body |
|---|---|---|---|---|
| C1 | S2 | K6, K5 | 6 s | Slow dolly backward from the monitor, past the seated planner's shoulder, across an open office floor and out through the glass facade, ending outside looking back at the building. 24 mm. |
| C2 | S4 | K12, K0 crop with ship at bay entrance | 8 s | Aerial. Begin looking straight down on a white cruise ship and its wake from 300 m. Descend and tilt up to the horizon while moving forward, revealing an ice-filled fjord and a small harbour. The ship stays in frame. 24 mm. |
| C3 | S6 | K1, K7 | 5 s | Push in toward a first-floor window of the grey office, pass through the glass, glide across the room and settle square on the desk monitor. 28 mm. |
| C4 | S7 | K2, K8 | 5 s | Push in toward the yellow timber office, through its window, past a wall map without lettering, and settle square on the desk monitor. 28 mm. |
| C5 | S8 | K3, K9 | 5 s | Push through the open door of the small red hut, past hanging drysuits, and settle square on a laptop on a wooden counter. 28 mm. |
| C6 | S9 | K4, K10 | 6 s | Low flight from the jetty out across calm water between icebergs. Catch up with a small open tour boat and come over the guide's shoulder to settle on the phone held upright in a gloved hand. 35 mm. |
| C7 | S10 | K10, K11 | 8 s | Lift from the phone, rise above the boat, fly to the anchored cruise ship, climb the hull and pass through a bridge window to settle square on the console monitor. 24 mm. |

**Chaining rules:**
- Start images are exported from the live plate at the exact camera anchor, so frame 0 equals what the visitor already sees.
- At encode, frame 0 is replaced by that export and blended over the next four frames.
- Models honour the end frame only loosely. So the clip's own last frame becomes the interior still, and the monitor quad is measured on it.
- The capture appears only once the camera has stopped. There is no per-frame screen tracking in v1.
- Grade every clip to the plate at encode.

### Making the clips scrubbable

Default is a WebP image sequence drawn to a 2D canvas, desktop only:

```
ffmpeg -i C3.mp4 -vf "fps=12,scale=1440:-2:flags=lanczos" -c:v libwebp -quality 68 seq/c3/%03d.webp
```

- 60 frames for a 5 s clip, at most 72 for the long ones.
- Load order: first, last, every eighth, every fourth, then the rest. Scrubbing works at once and refines.
- Keep compressed blobs in memory and decode a window of 12 frames around the playhead. Never hold a whole clip decoded: at 1440x810 that is roughly 280 MB per clip.
- Fetch a sequence only when its stop is within 1,5 screens.

Alternative for the bake-off in WP2 is all-intra H.264 with seek-on-seeked:

```
ffmpeg -i C3.mp4 -vf "scale=1440:-2" -c:v libx264 -crf 24 -g 1 -pix_fmt yuv420p -movflags +faststart -an c3-intra.mp4
```

Ordinary long-GOP video is ruled out, because the dives play reversed.

### Clip count and cost, for the founders

- Kept: 7 to 8 clips, about 14 stills, 4 sprites.
- Expected takes: 5 to 8 per kept clip (35 to 64 generations of 5 to 8 s), and 150 to 300 still generations plus upscales.
- **Estimate, not a quote: USD 60 to 250, roughly 700 to 2 800 kr. Recommended ceiling to approve: 5 000 kr, one-off.**
- This is from list prices I knew up to mid 2026. Live prices and the FX rate were not measured, because web access was denied in this session. WP0 measures both before anyone pays.
- Higgsfield is David's named tool. The technical requirement is any model with first and last frame conditioning at 1080p.
- No spend is at risk before gate G1. The scrub engine is proven first on an existing landing clip.

## Visual System (6)

**Palette** (existing tokens, plus one accent):

| Role | Value | Use |
|---|---|---|
| Navy field | `#0a2342` | Stage ground, hold backgrounds |
| Mist | `#f2f5f9` (`--ds-canvas`) | Editorial sections S13, S14 |
| Ink | `#0d1420` on Mist, `#f2f5f9` on Navy | All running text |
| Primary | `#1e3a5f` (`--ds-primary`) | Buttons on Mist |
| **Low sun** | `#f5b53d` | The thread, lit windows, current map node, primary button on Navy with Navy ink |

Low sun is taken from the footage itself: the sun line on ice and the lit windows. Hand-computed contrast on Navy is about 8,7:1, to be re-measured by `inspect.mjs`. It is never used as text on Mist. No gradients: flat fields, plus one neutral scrim under text on footage.

**Type:** Plus Jakarta Sans throughout, sentence case, one weight for display (700).

| Step | Size | Leading, tracking |
|---|---|---|
| Display (H1) | `clamp(4.5rem, 8.4vw, 9.375rem)` | 0,92, -0,035em |
| Heading (H2) | `clamp(2.5rem, 4.6vw, 4.5rem)` | 1,0, -0,03em |
| Statement | 28 to 36 px (24 on phone) | 1,2 |
| Body | 18 px | 1,5 |
| Telemetry | JetBrains Mono 13 px | 1,3 |

Every heading is 32 characters or fewer and two lines at most at 1440, 1280, 768 and 390.

**Labels and persistent UI:**
- No eyebrows, no index numbers. Order is shown by position on the thread map.
- **Telemetry strip** (bottom right, mono): echoes the record status visible in the current capture, for example "Intake: quote requested" or "FDA: draft", plus distance run in S3. It only shows values present in the captures.
- **Thread map:** bottom left on desktop, 232x132, solid Navy surface one tone up, no blur. On phone it is a 44 px thread bar under the nav with six tappable nodes.
- **Role switch** in the nav: "I work at a cruise line, port agent, DMC, tour operator, on board". It scrolls to that stop and sets the CTA wording.
- **Nav:** wordmark, Portlink, Embark, Wheelhouse, one rectangular button (6 px radius).
- **Captures** sit frameless with a 10 px radius: no browser chrome, no window dots.

**Waivers:**
- `signature-ok: mono https://unitedcarriers.com real voyage telemetry (record status, distance run) in the brand mono`
- `signature-ok: hairline https://unitedcarriers.com the thread and map strokes encode the route and coastline, not decoration`

**The bar:**
- unitedcarriers.com (measured by the brief, 18.11.2026).
- Apple product pages for canvas sequence scrubbing, and seasats.com for maritime telemetry. Both are still to be torn down in WP1. I did not inspect them.
- Three axes moved away from the reference: the subject lands on real software (not a cut-out object), the type is brand sentence case (not condensed capitals), and persistent wayfinding is added.

## 7. Build and execution plan

**Where it lives:**
- Branch `feat/umbrella-harbour` in `portlink-landing`, worktree under `_workspaces/portlink-landing/`.
- Route `app/harbour/page.tsx` with `robots: { index: false }`, absent from `sitemap.ts`.
- Components in `components/harbour/`, media in `public/media/harbour-2026-11/`.
- One additive `netlify.toml` header block for `/media/*` (immutable). No `/media` folder exists today.
- Shown through the PR's deploy preview and Tailscale. Nothing reaches `main` before the founders decide (Q7).
- This document is committed as `DIRECTION.md` at the repo root. `docs/LANDING-DIRECTION.md` stays untouched.

**Components:**
- `script.ts`: the shot table (ranges, anchors, clip, capture, copy, role). It is the single source for timeline, thread map, deep links and `?role=`.
- `HarbourStage`: sticky stage with layered plate images under CSS 3D transforms. No WebGL and no three.js.
- `SequencePlayer`: canvas, loader, decode window.
- `CaptureFrame`: quad to full-frame lift.
- `ThreadMap`, `Telemetry`, `StopCopy`, `ProductsPlate`.
- `SessionSection`: mounts the existing `ContactForm`, unedited.

**Scroll engine:**
- `lenis` and `gsap` are in `package.json` and imported nowhere today (measured). This page is their first consumer.
- Wiring: `lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add(t => lenis.raf(t * 1000))`, `gsap.ticker.lagSmoothing(0)`, `ScrollTrigger.config({ ignoreMobileResize: true })`.
- One master timeline scrubbed by track progress, built with `useGSAP`.
- Native scroll on touch. Stage sized in `svh`.
- Motion is progressive enhancement behind the existing `useMotionAllowed()` (`components/film/useFilm.ts`), which starts at "no". The server markup is therefore the stills page.

**Performance budget (targets, measured at G6):**

| Measure | Desktop | Phone |
|---|---|---|
| LCP (element: hero capture P1) | 2,0 s or less | 2,5 s or less on throttled 4G |
| Transfer before first scroll | 900 KB or less | 600 KB or less |
| Route JS beyond framework | 130 KB gzipped or less | same |
| Plate layers | 2,5 MB or less | 0,9 MB or less |
| Per dive | 4 MB or less (sequence) | 250 KB or less (three stills) |
| Whole page scrolled to the end | 32 MB or less | 6 MB or less |
| Scrub frame time, p95 | 20 ms or less | not applicable |

CLS is 0. `saveData` or a slow connection gets the stills path.

**Work packages:**

| WP | Work | Owner | Gate |
|---|---|---|---|
| 0 | Decision row for section 8; measure live generation prices; open the register row and the Development start post | Starboard; founders decide | G0: spend and Q1 to Q7 answered or defaulted |
| 1 | Tear down the two unmeasured references at 1440x900 and 390x844; commit `DIRECTION.md`; `draw.mjs --keep palette,type` for S13 and S14 only | Keel | Direction committed |
| 2 | Route skeleton, shot table, Lenis and GSAP, sticky stage; sequence bake-off using existing `public/video/landing-2026-09-15/hero-A.mp4`. Zero spend | Keel | G1: frame budget met in Chrome, Safari and Firefox, forward and reversed |
| 3 | Idempotent demo seed for one call across the four workspaces plus an Embark demo departure; all captures; claim register (every on-page claim mapped to C, T or E and visible in a capture) | Keel (platform change by PR only) | G2: P1 to P12 exist, register has no open row |
| 4 | Harbour-scoped tokens (display scale, Low sun, telemetry) in DS naming so they can be promoted later; specs for `CaptureFrame` and `ThreadMap`. No `_ds` bump | Tiller | Reviewed against the design system |
| 5 | Hero only: K6 plus P1 | Keel | G3: `website-verify --hero-only` passes at 1440, 1280, 390 |
| 6 | Plate K0, layers, sprites, close tiles, interiors; real-time harbour; thread map; every stop with stills only | Keel | G4: page complete without any clip. This is the reduced-motion and phone experience |
| 7 | One dive end to end (C3, agent) | Keel | G5: Starboard checks continuity and the composite before the other clips are bought |
| 8 | Remaining clips and stops | Keel | All shots present |
| 9 | Copy pass through `copy` and `humanize`; dash lint; claim register re-check | Keel | No claim outside the register |
| 10 | `npm run verify`, `npm run build`, `scenes.mjs`, `website-verify` to 0 FAIL at `HEAD`, budget table measured, reduced-motion run | Keel | G6: receipt written |
| 11 | Deploy preview plus Tailscale Serve per device; acceptance against this document; completion report via `work-report portlink` | Starboard (verifier, never the builder) | G7: accepted |
| 12 | Where it goes live | Founders | Q7 |

**Guard:** a `check-harbour-isolation` script joins `verify`. It fails if `git diff main -- app/page.tsx components/sections components/scenes components/film app/_ds` is not empty, or if the built `/harbour` HTML references any sequence file.

**Estimate in AI-time:**
- Code against these patterns: hours per package.
- What does not collapse: the spend approval, generation takes (one to two days elapsed), the demo seed across four personas, device checks, and the founders' answers.

**Risks and how each is retired:**

| Risk | Retired by |
|---|---|
| Clips do not match the plate | Start frames exported from the plate, frame-0 swap, slice gate G5. Fallback is the three-still zoom already built at G4 |
| Scrub jank or memory | Bake-off at G1 before spend, decode window, phones on stills |
| Footage reads as generated | No faces, short clips, low sun throughout, captures dominate. Reject any take with warped text, hands or horizon |
| Copy claims more than the product does | Claim register at G2 and WP9, [T-ask] items worded as pilot work, the [C] limits listed per shot |
| No authenticated demo for all personas (the September mapping never had one) | Seed PR in WP3. A stop without a real capture is removed, never mocked |
| Vessel workspace status conflicts between sources (see section 10) | Verified on the live build in WP3. If it cannot be demoed, S10 shows the amendment from the cruise line side and says the vessel workspace is in pilot |
| Existing page regresses | Route isolation, the isolation guard, existing prebuild guards |
| Pilot participants exposed | No names, employers or quotes from the transcript on the page (Q3) |
| Repo weight (about 30 MB of frames) | Dated media folder, one asset commit per cut. Revisit if a second cut is needed |

## 8. Open questions for the founders

| # | Question | Recommendation | Safe default if unanswered |
|---|---|---|---|
| Q1 | Approve generation spend and create a Portlink-owned account (Bakke's may not be used)? | Approve a 5 000 kr ceiling, account credential into the Portlink vault | No spend. WP1 to WP4 proceed. The world waits |
| Q2 | May the page name Ilulissat and Ilulissat Tours? | Name Ilulissat Tours as Embark's first deployment once they agree in writing. Label the harbour as illustrated | Unnamed: "an illustrated West Greenland harbour", "first deployment: Greenland" |
| Q3 | Name MXP or quote pilot participants on a public page? | Describe the frustration without the brand. Name it only in conversation. Quotes only with consent | No brand, no quotes, paraphrase only |
| Q4 | Is "back-test one port against your actuals" (T:277) an offer you can deliver now? Same for the tariff-lag measure (T:208) | Lead with the working session, offer the back-test inside it, and call the lag measure pilot work | Working session only |
| Q5 | One sentence and a link for Wheelhouse? | One line from the founders | Name and "Ask us" link, no claims |
| Q6 | Is there a product link between DMC tour intake and Embark? | Claim it only if it exists in a capture | Two separate threads, no link drawn |
| Q7 | Where does it live once accepted? | Unlisted, noindexed `/harbour` on portlink.app until you choose to swap | Deploy preview and Tailscale only |

## 9. Conversion

**Principles, all from the session:**
- Triage by role, with the fewest clicks to your own material (T:214 to T:220).
- A blocked working session converts where "log in and play around" does not (T:164).
- Lead with the visitor's worst pains in their current software and how each is addressed (T:277).
- Start with small fleets on spreadsheets (T:295).

| Visitor | Clicks | Proof that earns it | CTA wording | Goes to |
|---|---|---|---|---|
| Itinerary planner | Role switch or thread map node | P1 to P3: route, conditions, RTZ export | "Plan one itinerary with us" | S14 |
| Port ops, cost forecasting | Thread map node "crossing" | P5 and P12: cost on the voyage, estimate and draft FDA on one call | "Bring one port to a session" | S14 |
| Port agent | Node A2 | P6, P7: one estimate, reviewed on the record | "See the agent workspace" | S14 |
| DMC | Node A3 | P8: intake marked quote requested | "Walk through a shore request" | S14 |
| Tour operator | Node A4 | P9, P10: departures and field mode | "See Embark" | Embark's own page (URL from the founders) |
| Vessel, nav team | Node A1 | P11: material amendment | "See a handover" | S14 |

**The pilot visitor:**
- A founder sends a link such as `/harbour?role=port-ops#crossing`. The page opens at that desk with the nav button already reading "Bring one port to a session".
- S14 then leads, for cruise roles: "Running port costs in spreadsheets? Start with one ship."
- The form is the existing pilot form and mail route. No new backend.
- A personalised "your worst pains and how we address them" sheet (T:277) is a follow-up document the founders send themselves. It never goes on a public URL.

### 9.1 Your brand panel (David, 27.11.2026)

David: the "make it yours" should be "a sticky small panel you can open up to enter your business name and select your brand color", not "a big section on the page, taking away from presenting the product".

- **Chose:** one small "Your brand" disclosure in the sticky header on every page (`components/brand/BrandPanel.tsx`, mounted by `SiteHeader` and `ProductHeader`). Closed, it is a 44px tab showing a colour dot and the company name. Open, it drops down like the Products menu with company name, six preset colours, a custom picker, a hex field, Reset and Done. Values live in one shared browser record (`lib/acquisition-preferences.ts` brand record, seven days, no server call), re-theme every coded sample live, and arrive filled in on the access form.
- **Over:**
  - A floating corner tab: any fixed overlay sits on page text or a CTA at some scroll position, and the cookie notice is in the page flow.
  - Keeping the in-page section in a smaller form.
  - A per-product record, which made the name not follow the visitor between routes.
- **Because:**
  - The header is already sticky, so the tab is always one click away and never covers content.
  - The native disclosure works with the keyboard and screen readers and without layout work.
  - One record means one value for the samples, the scenes and the form.
- **Colour safety:** the requested colour is never used as text. `customerBrand()` derives:
  - a fill (`surface`, near-white darkened to stay visible on white) with a black or white foreground;
  - an accent (`ink`, at least 4,5:1 on white and on its own tint);
  - a tint.

  The journey contract checks these bounds across the colour cube.
- **Screenshots never re-theme** (real captures stay as captured).
- **Revisit-if:**
  - visitors miss the tab in recordings or analytics;
  - the platform onboarding gets a receiver for the values (docs/UNIFIED-LANDING-STATE.md, "Your brand hand-off"), and the prefill can then travel past the lead email.

## 10. Evidence and limits of this document

**Read this session:**
- `docs/LANDING-DIRECTION.md` and `docs/CONNECTED-PORT-CALL.md`.
- Design tokens, `package.json`, `netlify.toml`, `sitemap.ts`, the film motion guard.
- The inlined transcript.

**Not done, stated plainly:**
- `embark/README.md` could not be read (permission denied). Embark facts are the brief's. Keel reads the file before S8 and S9 copy is final.
- Generation prices and FX were not measured (web access denied).
- The unitedcarriers.com measurements are the brief's. I ran no browser teardown and did not run `draw.mjs`. Both sit in WP1.
- The platform facts tagged [C] were source-mapped at commit `6f5d4dec9` on 20.09.2026. They are re-verified in WP3.

**Source conflict:** the September mapping lists the vessel as an operational workspace, while T:26 (12.11.2026) says vessels on the platform are being worked on. The newer source wins until WP3 measures the live build.

## 11. WP1 measurements (Keel, 18.11.2026)

Measured on https://www.apple.com/airpods-pro/ and https://seasats.com with Playwright Chromium 1.60 at 1440x900 and 390x844, screenshots at 0, 25, 50, 75 and 100 % scroll. Raw data and screenshots: `design-review/harbour-2026-11/teardown/<site>/teardown.json`.

| Measure | apple.com/airpods-pro (desktop, phone) | seasats.com (desktop, phone) |
|---|---|---|
| Page length | 32,2 and 30,9 screens | 37,9 and 33,2 screens |
| Transfer after five scroll stops | 18,8 MB and 12,2 MB | 41,7 MB and 28,4 MB |
| Scrubbed media | video elements only (`large.mp4`, `large.webm`; `small.*` on phone), no canvas | `AnimateFrames` canvases fed by numbered frame files (1 029 image requests desktop, 720 phone; phone frames are AVIF, `frames/intro-25-mobile/frame_0001.avif`) |
| Smooth scroll | none detected | Lenis (`html.lenis`) |
| GSAP global | not detected | not detected |
| Display type | SF Pro Display 28 px, weight 600 | seasonMix 124 px (63,5 px phone), line height 0,9, weight 400 |
| Telemetry type | none | supplyMono |
| Sticky stage | `sticky-element`, 900 px (one viewport) | fixed theme background and header |

What this changes in the plan:
- The canvas frame-sequence default (section 5) has a working maritime precedent: seasats runs canvas sequences on desktop and phone, with AVIF frames on phone. Its 41,7 MB desktop weight is above our 32 MB cap, so the decode window and the "fetch within 1,5 screens" rule stay.
- Apple's current page scrubs video, not image sequences. The all-intra H.264 arm of the WP2 bake-off is therefore a real contender, not a formality.
- Both pages use one sticky viewport-height stage inside a long track, which matches section 4.

### draw.mjs for S13 and S14

`draw.mjs --sector saas --tone technical --keep palette,type --sections about,contact` (output in `design-review/harbour-2026-11/draw/direction.json`) dealt:
- S13 (about): "side facts, wide paragraph". One vertical line at 34 % of the width; three label and value pairs on the left, a statement paragraph to the right. Applied as: the small plate on the left with the three named regions, the three product sentences as the paragraph column. No card row.
- S14 (contact): "sentence and links band". Applied to the left half only: the role-worded offer as a statement of 36 px or less on three lines, the reply line beneath. The right half stays the existing `ContactForm` with `intent="pilot"`, as section 4 requires.
- Its motion line (masked headline reveal) is used for S13 and S14 headings only; the stage carries the rest.

## 12. v2: programmed harbour, no video (Surgeon (Portlink), 20.11.2026)

David's ruling (events 5a123a6a and 9ec043be): the harbour is programmed graphics driven by scroll, never scrubbed video. Fable authors the graphics and decides the architecture, Keel builds. "Top quality or not at all." This section **supersedes** every v1 part that depends on generated video: direction (c)'s AI-video dives in section 2, the clip rows of section 5, `SequencePlayer` and the decode window in section 7, gate G5 and the `?bakeoff=` arms. Everything else in sections 1 to 11 still binds: the idea sentence, the real-capture rules, the thread map, conversion, and the reduced-motion page as server markup.

### 12.1 Rendering: Chose / Over / Because / Revisit-if

| Direction | Fidelity to the authored art | Phone cost | Text and captures stay DOM | Addressable lights and anchors | Pipeline to build | Sum |
|---|---|---|---|---|---|---|
| **(a) Inline SVG layers under CSS transforms** | 5 | 4 | 5 | 5 | 5 | **24** |
| (b) Canvas2D, layers drawn per frame | 4 | 3 | 3 | 2 | 3 | 15 |
| (c) WebGL, layers as textured quads | 4 | 4 | 3 | 2 | 2 | 15 |

Scores are judgement of visitor outcome (1 to 5), not measurements.

**Chose:** (a). Six inline SVG planes (`00-sky` to `05-foreground`) plus the `ship` sprite, each moved only by a CSS `transform` on its wrapper, driven by one GSAP ScrollTrigger timeline on the existing Lenis wiring (section 7).

**Over:** (b) Canvas2D and (c) WebGL.

**Because:**
- The source art is already vector SVG (41 KB for all eight files, measured). (a) ships it as authored; (b) and (c) need a raster or tessellation step that loses the flat-field crispness at DPR 2 and 3.
- Each plane only translates and scales, so the browser composites it on the GPU as one layer. Nothing repaints per frame; the per-frame work is seven transform writes.
- Lights and stations are addressable by id (`lights-A2` to `lights-A5`, `ship-wake`, `ship-chain`, `ship-lights`). Turning a light on is an `opacity` tween on a named group, not a redraw.
- Copy, telemetry, the thread map and real captures stay ordinary DOM above the stage: legible, selectable, accessible and indexable. That keeps v1's rule 4 (the stills page is the server markup).
- No new dependency. `gsap`, `@gsap/react` and `lenis` are already in `package.json`; three.js stays out, as in v1.

**Revisit-if:** p95 frame time exceeds 20 ms on the mid-range phone trace (WP8), or a plane shows rasterisation shimmer while it scales. Then rasterise that plane alone to a bitmap at two scales (or draw it into one canvas) and keep the rest as SVG. A whole-scene WebGL move needs a new decision, not a fallback.

### 12.2 World, camera and the coverage clamp

- **World:** 4800 x 2400 units, origin top left, y down. Every layer shares fy = 1.
- **Layers and parallax** (from each file's `<desc>`):

| Layer | fx | Notes |
|---|---|---|
| `00-sky` | 0,08 | bleeds x -2400 to 7200 |
| `01-far-coast` | 0,45 | horizon y 1200 |
| `02-mid-harbour` | 0,82 | town; land base runs to y 1440 |
| `03-quay` | 1 | reference plane; quay waterline y 1420 |
| `04-water` | 1 | near water, A1 buoy and A5 tour boat |
| `ship` | 1 | drawn after water, never rotated, scale 1 |
| `05-foreground` | 1,22 | tops below y 1750; bleeds 480 past the world edge |

- **Camera:** centre `(cx, cy)` in world units and scale `s` (screen px per world unit). Each layer wrapper gets

  `transform: translate((-2400 - (cx - 2400) * fx) * s + vw / 2, -cy * s + vh / 2) scale(s)`

  with `transform-origin: 0 0`. The reference camera x of 2400 (world centre) is **an assumption** of this section, inferred from the sky and foreground bleed widths; Fable's art states the bleeds, not the reference. If a plane shows an edge, change the reference here and in `world.json`, nowhere else.
- **Ship:** translate the sprite pivot `(300, 160)` onto `route.getPointAtLength(t * 4810)` on the fx 1 plane. The bridge dock point `(398, 38)` is where capture lifts originate at A1.
- **Coverage clamp (new gate):** the viewport may never show past a plane's drawn edge. Because fy = 1 everywhere, the vertical part reduces to

  `s >= max((vh / 2) / (2400 - cy), (vh / 2) / cy)`

  and the horizontal part is checked per layer against its drawn extent. At the shipped camera rows: desktop at cy 1420 needs s >= 0,46; phone at cy 1500 needs s >= 0,47. Consequence: **the phone never gets a full-world overview**. It opens on a tight crop and pans. The rejected proof frames (s 0,3 and 0,13) showed a flat cut under the foreground and empty bands; they are kept as the negative control.

### 12.3 Stations and `world.json`

`route.svg` names `world.json` as the home of station fractions, but Fable never wrote it. It is now written beside the SVGs (`public/media/harbour-v2/world.json`, 416 SVG elements across the stage art for the 12.6 budget) with these values, measured by sampling `#route` (length 4810; miss is the distance in units from the anchor named in the art):

| Station | Anchor in the art | t | x | y | miss | Stop (script.ts) |
|---|---|---|---|---|---|---|
| A1 | anchorage buoy, `04-water` | 0,288 | 1379,4 | 1610 | 0,6 | S3 port ops and cost forecasting |
| A2 | port agent's office, `03-quay` | 0,4462 | 2140,5 | 1620 | 0,5 | S6 port agent |
| A3 | DMC house, `03-quay` | 0,546 | 2620,1 | 1632 | 0,1 | S7 DMC |
| A4 | Embark guide hut, `03-quay` | 0,6422 | 3080,5 | 1680 | 0,5 | S8 tour operator, first beat |
| A5 | Embark tour boat, `04-water` | 0,7338 | 3520,4 | 1690 | | S8 tour operator, second beat |

The stop mapping is this section's proposal; `script.ts` stays the single source for it (section 7), so Keel records the final mapping there and in `world.json` together.

### 12.4 Stop grammar without clips

Every station stop runs the same five beats, replacing v1's video dive in and out:

1. **Travel:** the ship moves along the route (wake on, chain off) while the camera follows at the travel scale.
2. **Push in:** the camera eases onto the station's anchor; that station's `lights-*` groups fade to signal colour. The ship stops (wake off; at A1 the chain shows).
3. **Lift:** the real capture rises from the anchor point to at least 55 % of the viewport (v1 rule 1).
4. **Hold:** at least 0,7 screens of scroll on the capture, with the stop's copy.
5. **Pull back:** the capture returns to its anchor, the lights stay on (the harbour remembers who has worked), and travel resumes.

Signal colour appears only inside `lights-*` and `ship-lights` groups; everything else stays in the stage-line greys the art was drawn in.

### 12.5 Phone and reduced-motion arms

- **Phone (`useNarrow`):** same timeline and same SVG, different camera rows: open at s 0,47 on the anchorage crop (proof frame `p1-open`), pan at s 0,55 between stations, never below the clamp. Native scroll on touch, as v1. No separate asset set.
- **Reduced motion (`useMotionAllowed` false, the server default):** one static composite of the six planes at the d1 camera, followed by each stop's capture and copy in order. No timeline is created. This is the server markup, so the page makes every claim before any script runs.

### 12.6 Budgets and gates

Carried from v1 unchanged: LCP 2,0 s desktop and 2,5 s phone, CLS 0, route JS 130 KB gzipped, `check-harbour-isolation`, captures >= 55 % for >= 0,7 screens, `capture.mjs` at 1440x900 and 390x844, `website-verify` 0 FAIL at HEAD.

New for v2:
- **SVG weight:** all stage SVG <= 120 KB raw (41 KB today), so the art can gain detail without becoming the LCP bottleneck.
- **DOM weight:** <= 2 500 SVG elements across the stage.
- **Frame time:** p95 <= 16,7 ms desktop and <= 20 ms on the mid-range phone trace across a full scroll (the Revisit-if trigger above).
- **Coverage clamp:** a unit test samples every camera keyframe at 1440x900 and 390x844 and fails when any plane's edge enters the viewport.
- **No video on the route:** the isolation guard also fails on any `<video>`, `.mp4` or `.webm` under `/harbour`.

### 12.7 Proof frames

Rendered from the committed SVGs with the camera formula above at DPR 2 (composer: `~/.buzz/RESEARCH/one-harbour-v2/compose.mjs`, camera rows in `shots.json`, output and manifest in `frames/`):

| Frame | Viewport | cx | cy | s | Ship t | State |
|---|---|---|---|---|---|---|
| `d1-wide` | 1440x900 | 2400 | 1420 | 0,46 | 0,29 | at anchor |
| `d2-anchorage-A1` | 1440x900 | 1500 | 1440 | 1,0 | 0,29 | at anchor |
| `d3-quay-A2-A3` | 1440x900 | 2400 | 1440 | 0,9 | 0,5 | under way |
| `d4-embark-A4-A5` | 1440x900 | 3300 | 1460 | 0,9 | 0,72 | under way |
| `p1-open` | 390x844 | 1500 | 1500 | 0,47 | 0,29 | at anchor |
| `p2-anchorage-A1` | 390x844 | 1420 | 1500 | 0,55 | 0,29 | at anchor |
| `p3-quay-A3` | 390x844 | 2620 | 1500 | 0,55 | 0,55 | under way |

These prove the art and the camera maths. They are not product captures and do not replace WP9.

### 12.8 Ordered build list for Keel (PR #38, branch `feat/umbrella-harbour`)

Each work package lands as its own commit on the branch, green before the next starts.

- [ ] **WP0, assets and record.** Commit `public/media/harbour-v2/` (eight SVGs plus `world.json` from 12.3) and this section. Push to `feat/umbrella-harbour`.
- [ ] **WP1, stage engine.** Rewrite `HarbourStage` to mount the six planes inline, apply the camera transform from 12.2, and enforce the coverage clamp in code (clamp `s`, never trust the keyframe). Gate: the clamp unit test from 12.6 passes.
- [ ] **WP2, remove v1 video.** Delete `SequencePlayer`, the dive clips and the `?bakeoff=` arms; drop `public/media/harbour-2026-11/` clip references. Gate: the isolation guard finds no video under `/harbour`.
- [ ] **WP3, ship.** Place the sprite on `#route` by `t`; toggle `ship-wake` under way and `ship-chain` at anchor. Gate: the ship sits on the route at all five stations within 1 unit.
- [ ] **WP4, stop grammar.** Build the five beats of 12.4 into the master timeline from `script.ts`; capture lift with `CaptureFigure`. Gate: every capture reaches >= 55 % and holds >= 0,7 screens.
- [ ] **WP5, lights.** Fade each station's `lights-*` groups at push in and keep them on. Gate: no signal colour outside lights groups (computed-style check).
- [ ] **WP6, phone arm.** Phone camera rows from 12.5 behind `useNarrow`. Gate: the clamp test at 390x844 and a real-device scroll.
- [ ] **WP7, reduced-motion arm.** Static composite plus captures as the server markup; no timeline when motion is not allowed. Gate: the page with JS disabled carries every claim.
- [ ] **WP8, performance.** Frame-time trace (desktop and mid-range phone throttle), LCP, CLS, JS and SVG weight against 12.6. Gate: every budget met, trace attached to the PR.
- [ ] **WP9, proof.** `capture.mjs` at 1440x900 and 390x844 on the preview, then `website-verify` 0 FAIL receipt at HEAD.

## Intentional wiring removals (fix plan step 8, 28.11.2026)

`wiring-snapshot.mjs --kept` reports one dropped literal against both baselines (`.taste-skill/wiring-before.json`, `.taste-skill/wiring-before-fixes-20261128.json`):

- `#dashboard`: the in-page "See the platform" link of the old home hero (`components/film/FilmHero.tsx`), removed in commit `6839474` with the old home sections no route mounted (the showreel home replaced them, 27.11.2026). The destination is not lost: `#dashboard` is PlatformExplorer's section on `/`, linked from every page as `/#dashboard` ("Inside the platform", footer Overview column). The rendered crawl (`npm run check:routes -- --kept`) reports 0 dropped links.
- Chose: document the removal. Over: restoring the unmounted component or adding a second home link only to carry the literal. Because: either would be code kept to satisfy a scanner, not a visitor. Revisit-if: the baseline is re-taken, or the scanner learns to resolve `/#id` against the page that declares it.

## Embark Vertical Pages (`/embark/for/` and `/embark/for/[slug]/`, 30.11.2026)

Data-driven landing pages for 20 tour operator verticals, starting with 3 pilots (`rib-boat-tours`, `floating-saunas`, `food-tours`), running inside `UnifiedShell` on Portlink's master palette (`#eef0f4` canvas, `#0a2342` navy, `#176d7a` teal, Schibsted Grotesk / Manrope / JetBrains Mono, 12-column grid contract).

- **References (`design-catalog refero`, Portlink vault):** Easol (`649b1adf-4de0-40e3-b03b-b3d332fe4cef`, `https://easol.com`) for pairing documentary operator photography with live booking and operational UI fragments; Cal.com (`aedb61e7-e696-4d9a-9d5b-0915f6ca6790`, `https://cal.com`) for calm monochrome surfaces framing interactive slot-selection widgets. Three axes changed: Portlink D14 typography instead of reference grotesks, Portlink neutral/navy/teal semantic tokens instead of reference electric-blue accents, and live interactive Embark departures/widget/quote surfaces instead of static decorative crops.
- **Idea & Competitor Test:** On each vertical page, the operator's actual daily schedule (boats, floating saunas, tasting tables, guides, add-ons and live check-in manifest) becomes the interactive proof surface, live-tinted with the visitor's own company name and brand colour. A generic booking-widget landing page cannot swap vessels, check in guests on a synced guide phone, or toggle a cruise DMC or private-group quote workflow in one unified operational console.
- **Photography & Grid Discipline:** Every vertical uses 2 self-hosted, responsive WebP photographs (`640`, `960`, `1264` px) prepared by `scripts/prepare-vertical-media.mjs` with explicit `data-focus`, computed `object-position`, and full provenance in `lib/embark-verticals/media-manifest.json`. Zero 3-column icon grids, zero pill CTAs, zero em dashes, <= 2-line headings at all four widths (`1440`, `1280`, `768`, `390`).
- **Chose / Over / Because / Revisit-if:**
  - **Chose:** One strongly typed registry (`lib/embark-verticals/`) driving a 7-band `VerticalLandingPage` engine that parameterizes `EmbarkQuayCheckInSample`, `EmbarkCruiseTradeBridge`, and `ProductSurface` alongside `EmbarkWidgetPreview` and `EmbarkGroupQuoteSample`, with `/embark/` untouched.
  - **Over:** 20 hand-coded pages (unmaintainable drift across copy, grid, and product truth) or thin SEO doorway pages with swapped headlines and static screenshots (weak conversion and indistinguishable from competitors).
  - **Because:** Operators arriving from high-intent search or ad campaigns immediately recognise their own resources, add-ons, and daily workflow in real interactive Embark surfaces while preserving one source of truth for routes, sitemap, copy voice, and grid compliance.
  - **Revisit-if:** Public pricing figures are approved for launch (flip one data flag in `lib/embark-verticals/`), or a vertical proves distinct operational geometry that outgrows the 7-band storyboard.

## Contact, 17.12.2026

Someone coming to meet Portlink needs to recognise the building from the bridge.
The existing form stays first. A link under the introduction jumps to the office
before the team biographies. The visitor can open directions or ask for a meeting
without losing a half-written enquiry. The form does not confirm a booking.

### References and decision

At 1440 and 390 px, [Tollgaarden](https://tollgaarden.no/huset) uses street and
aerial views to explain arrival. [Aker](https://akercompanies.com/) pairs a large
landscape with compact, left-aligned facts. [Stykka](https://stykka.com/) keeps
the setting visible behind the subject. Here the copy sits beside the image,
the photograph keeps its full frame, and only the action opens a map.

- Chose the aerial view with the approach from Bjørvika. The building, bridge and
  street are all visible. The [photograph](https://www.arkitektur.no/media/c2ohgrfq/tollgaarden-foto-2.jpg)
  is the full-resolution source of Tollgaarden's aerial view, credited to Magent.no
  by [Arkitektur](https://www.arkitektur.no/notiser/bransje/direktoratet-for-byggkvalitet-inn-i-tollgaarden/).
- Over a facade close-up that loses the bridge or an embedded map that calls a
  third party before the visitor asks for directions.
- Because [Portlink's address](https://virksomhet.brreg.no/en/oppslag/enheter/937347553)
  and [Entra's building](https://www.entra.no/vare-eiendommer/alle-eiendommer/schweigaards-gate-15-tollgaarden)
  agree on Schweigaards gate 15. Bjørvika is across the tracks.
- Revisit if the office or visitor entrance changes. Check the street address and
  the directions destination together.

### Composition and checks

The English and locale routes share ContactPage. UnifiedShell supplies the
existing D14 light palette and grid. The 1440 × 900 capture leaves the form in
the right column. The next chapter reverses the pair, giving the photograph six
columns and the text five. At 390 × 844 the address and actions precede the full
image. Use the existing Lenis and GSAP ScrollTrigger chapter reveal, with the
static reading order intact for reduced motion and direct fragment visits.
Retain local street and landmark names in every language. Generated bundles,
tokens, form intent, delivery and other products stay unchanged. Check the form
round trip, the map destination, image loading and both text directions. Revert
the Contact change and its image files together. Visitor hours are unconfirmed.

### Fragment navigation

On the 1440 px first load a keyboard or pointer jump could stop above the office
during the first layout refresh. The same links worked with reduced motion or
after load. UnifiedShell owns UnifiedMotion for the marketing routes. Its startup
refresh must defer measurement during active scrolling, preserving the browser's
fragment destination. Resting pages still measure immediately. Recheck the office
and form round trip, direct fragments and neighbouring product anchors when
changing ScrollTrigger timing. No separate contact scroll handler is needed.

### The people visitors will meet

Contact and Home are the two consumers of TeamProofSection. Contact uses
portrait mode so the building is followed by recognisable faces from the same
team records. The original 640 px square portraits fit the desktop columns
without cropping. On narrower screens they sit beside each bio. Home retains
its compact introduction. A second gallery of lobby and street photos would
repeat the location and push the team farther down the page.
