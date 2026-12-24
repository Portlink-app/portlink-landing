# Unified website visual contract

> **Superseded 27.11.2026.** David rejected Berth Link on 27.11.2026 ("Berth Link?? i also hate the new logo suggestion ... i think we already have the waypoint logo"), superseding the confirmation earlier that day. Its module, generator, exports and specimen are removed. The parent mark is today's Portlink P (`lib/brand/portlink-mark.ts`, vendored from portlink-platform `brand-marks.json`); product marks read from `lib/brand/product-marks.ts` and wait for his pick among the five brand families in `/Users/nyx/Projects/portlink/design/brand-family-2026-11-27/`. The Berth Link sections below are history, not instructions.

Tiller implementation handoff, 24.11.2026. Private preview only.

Source: recovered Master Plan, sections 2, 3 and 5. DIRECTION.md and app/master-palette.css settle live measurement corrections. Keel owns integration and truthful capability verification. This file is the local pinned implementation specification; no additional model run is needed.

Current-source precedence: docs/UNIFIED-LANDING-TRUTH.md overrides inherited capability and template claims below. Do not publish Almanac/Harbour/Compass template names or describe Embark-only departure automation/imports as shipped Platform Wheelhouse. Use generic template wording, neutral linked-record Wheelhouse copy, and keep any unverified automation demonstration clearly separate pending Starboard product-boundary resolution. DIRECTION.md owns the shorter verified heading choices.

## 2. Original Portlink AS Company Symbol Specification

### 2.1 Concept: Berth Link

The symbol contains two offset architectural brackets connected by a horizontal gangway.

- The left bracket represents a fixed quay.
- The right bracket represents a vessel alongside.
- The horizontal connection represents the shared operational record.
- The offset prevents a static box or generic chain-link appearance.
- The square construction and 8-unit bars belong to the same family as Embark's Gangway E.

This is a new construction for the preview. Company-wide adoption and trademark distinctiveness are separate decisions; do not describe the proposal as legally cleared.

**Chose:** Two offset berth brackets connected by one gangway.
**Over:** A letter traced from the production mark, an AI sparkle, an anchor, or a ship wheel.
**Because:** The silhouette encodes the company's actual ship-to-shore relationship and remains reproducible on an 8-unit grid.
**Revisit-if:** Raster tests fail at favicon size or founder evaluation finds confusion with an existing identity.

### 2.2 Exact geometry

Coordinate system: `viewBox="0 0 64 64"`.

| Element | Geometry |
|---|---|
| Optional application tile | `x=0`, `y=0`, `width=64`, `height=64`, `rx=12` |
| Quay bracket | `M8 8H32V16H16V40H32V48H8Z` |
| Vessel bracket | `M32 16H56V56H32V48H48V24H32Z` |
| Gangway | `x=16`, `y=24`, `width=32`, `height=8` |
| Symbol bounds | `x=8..56`, `y=8..56` |
| Bar thickness | `8` units |
| Tile inset | `8` units |
| External clearspace | At least `8` units beyond the tile bounds |
| Mark construction | Filled paths, no strokes, filters, masks, or external references |

All structural edges land on whole pixels at `16`, `32`, `64`, and `512 px` tile sizes.

Use a monochrome gangway at `16 px`. Two-colour rendering starts at `24 px`. Never place the full wordmark inside a favicon.

### 2.3 Ready-to-render SVGs

**Light variant:** `public/brand/portlink-symbol-light.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"
     width="64" height="64" role="img" aria-label="Portlink">
  <rect width="64" height="64" rx="12" fill="#ffffff"/>
  <path d="M8 8H32V16H16V40H32V48H8Z" fill="#0a2342"/>
  <path d="M32 16H56V56H32V48H48V24H32Z" fill="#0a2342"/>
  <rect x="16" y="24" width="32" height="8" fill="#176d7a"/>
</svg>
```

**Dark variant:** `public/brand/portlink-symbol-dark.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"
     width="64" height="64" role="img" aria-label="Portlink">
  <rect width="64" height="64" rx="12" fill="#16191d"/>
  <path d="M8 8H32V16H16V40H32V48H8Z" fill="#eef0f3"/>
  <path d="M32 16H56V56H32V48H48V24H32Z" fill="#eef0f3"/>
  <rect x="16" y="24" width="32" height="8" fill="#5fd1e0"/>
</svg>
```

**Brand-scope variant:** `public/brand/portlink-symbol-brand.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"
     width="64" height="64" role="img" aria-label="Portlink">
  <rect width="64" height="64" rx="12" fill="#0a2342"/>
  <path d="M8 8H32V16H16V40H32V48H8Z" fill="#f2f5f9"/>
  <path d="M32 16H56V56H32V48H48V24H32Z" fill="#f2f5f9"/>
  <rect x="16" y="24" width="32" height="8" fill="#5fd1e0"/>
</svg>
```

For decorative inline use, remove `role` and `aria-label`, add `aria-hidden="true"`, and make the enclosing link's accessible name “Portlink home”.

The canonical geometry lives once in `lib/brand/portlink-symbol.ts`. SVG exports and WebGL geometry derive from those coordinates. Avoid independently maintained path copies.

### 2.4 Lockup rules

| Lockup | Construction |
|---|---|
| Portlink company | Berth Link tile followed by “Portlink” |
| Platform | Berth Link tile followed by “Portlink Platform” |
| Embark | Existing Gangway E followed by “Embark”; separate small “by Portlink” endorsement where needed |
| Wheelhouse | Berth Link tile followed by “Wheelhouse”; separate “by Portlink” endorsement |
| Legal company name | “Portlink AS” in footer text, not forced into the main header lockup |

Header tile: `32x32 px`. Wordmark: Schibsted Grotesk `24px`, weight `600`, tracking `-0.02em`. Gap: `8px`.

Large product lockup: `48px` tile, `32px` wordmark, `12px` gap.

Do not put the company and product marks side by side as two equal competing logos. Embark retains its own symbol. Wheelhouse does not acquire a wheel pictogram.

### 2.5 Site-wide adaptation map

| Surface | Implementation |
|---|---|
| Desktop header | `32px` tile and live-text Portlink wordmark |
| Mobile header | Same tile, shortened text only if necessary; no tiny product subtitle |
| Mobile drawer | `40px` tile above the product navigation |
| `/icon.svg` | Brand tile, light symbol; monochrome gangway for reliable small-size rendering |
| `/favicon.ico` | Rasterised `16`, `32`, and `48 px` entries from the same geometry |
| `/apple-touch-icon.png` | `180x180 px`, opaque navy background, symbol scaled within the existing clearspace |
| OG image | `1200x630 px`, neutral ground, navy field, symbol, route title, one truthful product image |
| Homepage hero | Procedural sculpture within a square stage; copy never overlaps it |
| Product heroes | Small company endorsement and readable product evidence; no repeated full 3D scene |
| Section dividers | At most two enlarged bracket fragments per page, decorative and outside reading columns |
| Watermarks | Neutral or navy tint at maximum `4%` opacity; no teal background wash |
| Footer | Brand-scope lockup on navy, legal name and working navigation |

Use the framework's existing metadata ownership. Do not create competing root icon files in both `app/` and `public/`.

New preview assets must not replace `portlink-platform/public/portlink-mark.svg`.

### 2.6 Procedural 3D sculpture

**Dependency decision:** Pure WebGL2, dynamically imported. No Three.js, React Three Fiber, spring package, `.glb`, HDR environment, or texture download.

**Chose:** One small procedural renderer for this fixed symbol.
**Over:** Importing the template's scene stack or adding a general-purpose 3D runtime.
**Because:** The object consists entirely of rectilinear geometry and requires one camera, one material family, and one animation.
**Revisit-if:** The approved scope later requires multiple interactive 3D products or a materially more complex scene.

Implementation files:

- `components/brand/PortlinkSculpture.tsx`
- `lib/brand/portlink-symbol.ts`
- `lib/brand/portlink-sculpture.webgl.ts`

Geometry:

1. Construct the two brackets and connecting bar in the same `64x64` coordinate system.
2. Union the occupied rectangles before meshing, removing interior faces and overlapping seams.
3. Centre the result at `(0,0,0)` using `(x-32, 32-y, z)`.
4. Extrude from `z=-3` to `z=3`.
5. Apply an exterior bevel of `0.75` units, two bevel segments.
6. Keep the full object below `2 000` triangles.
7. Use one combined vertex buffer with material indices for front, side, and bevel faces.

Appearance:

- Front material: brushed navy `#0a2342`.
- Raised side material: `#1e3a5f`.
- Titanium-ice highlights: `#eaf0f4`.
- Teal rim: `#5fd1e0`, maximum `0.12` contribution to final linear colour.
- Brushing: procedural object-space variation, amplitude at most `0.025`; attenuate using screen derivatives to prevent shimmer.
- No mirror chrome, glowing aura, particles, star-shaped highlights, bloom, or postprocessing.

Camera and light:

- Orthographic camera, view width `84` object units.
- Initial rotation: `x=-10°`, `y=-18°`, `z=0°`.
- Key light from upper left.
- Weak ice fill from the right.
- Rim light behind the vessel bracket.
- Maximum object rotation: `6°` additional yaw and `3°` pitch.

Lifecycle:

- Server-render the SVG fallback at the final stage dimensions.
- Initialise only after `useMotionAllowed()` is true, an `IntersectionObserver` reports the stage intersects, and the document is visible.
- Homepage only. Mobile defaults to the SVG with an explicit “Animate symbol” control.
- Run one `4-second` arrival sequence, then stop.
- Pointer response only for fine pointers and only while interacting.
- Cap device pixel ratio at `1.5`; cap backing dimensions at `1024x1024`.
- Pause all animation frames outside the viewport or when `document.visibilityState !== "visible"`.
- Disconnect observers and dispose GPU resources on unmount.
- On context loss, show the SVG without a blank frame.
- Reduced motion and Motion off must prevent renderer import and context creation.

## 3. Unified Four-Route Architecture and Linking Map

### 3.1 Route tree

```text
/
  #main
  #suite
  #roles
  existing PlatformExplorer chapter anchors
  #company
  #access
  #pilot

/platform/
  #main
  #roles
  #cruise
  #agent
  #dmc
  #vessel
  #workspace
  #planning
  #memory
  #finance
  #pilot
  #access

/embark/
  #main
  #bookings
  #dispatch
  #payments
  #trade
  #tasks
  #pricing
  #access
  #pilot

/wheelhouse/
  #main
  #today
  #automation
  #records
  #views
  #pipeline
  #iphone
  #access
  #pilot

/portlink/
  HTTP 200
  shared Platform view
  canonical /platform/
  retained legacy fragments

Preserved:
  /start/
  /contact/
  /privacy/
  /team/
  /seatrade/*
  /harbour/
  /innovasjon-norge/
  /portlink+griegconnect/
  /leads/
  /api/access
  /api/havn
  /api/seatrade/*
  /api/intel/*
```

Page links use trailing slashes. Existing API endpoint semantics remain unchanged.

Each rendered HTML page has exactly one `<h1>` and one `<main id="main">`. Do not introduce nested `<main>` elements when wrapping existing components.

### 3.2 Shared composition

Use a shared `UnifiedShell` with a local `data-unified` wrapper. Preserve route ownership where it already exists. Do not reorganise the entire App Router solely to create a new route group.

Suggested ownership:

```text
components/unified/
  UnifiedShell.tsx
  SiteHeader.tsx
  SiteFooter.tsx
  CompanyPage.tsx
  PlatformPage.tsx
  EmbarkPage.tsx
  WheelhousePage.tsx
  ProductEvidence.tsx
  MotionControls.tsx

components/product/
  WheelhouseAutomationSample.tsx

lib/
  unified-content.ts
  unified-media.ts
  unified-pricing.ts

app/
  master-palette.css

docs/
  UNIFIED-LANDING-STATE.md
  UNIFIED-LANDING-TRUTH.md
  UNIFIED-LANDING-ACCEPTANCE.md
```

The shared page components are server components. Role selection, demonstrations, drawer behaviour, and optional motion are bounded client islands.

`/platform/` and `/portlink/` import the same `PlatformPage`. Their metadata differs only where compatibility requires it.

### 3.3 Company homepage

| Section | Headline | Supporting copy | Proof and destination |
|---|---|---|---|
| Hero | **Maritime work, connected.** | Portlink connects port calls, excursion operations and the work around them. Built in Norway for teams on shore and at sea. | Symbol sculpture. Primary: “Request a walkthrough” to `/#access`. Secondary: “Explore the products” to `/#suite`. |
| Suite | **Three products. One operation.** | Plan the call, run the departure and keep the work moving. | Three substantial product rows, each with a real screen and a product link. |
| Roles | **Start with your role.** | Find the part of Portlink that fits your day. | Four Platform role links plus Tour Operator to `/embark/`. |
| Shared record proof | **See one port call.** | Explore how the same call connects planning, readiness and the work on the quay. | Retain the literal `<PlatformExplorer />` mount, its existing chapter registry, Wide/Narrow layouts, and working chapter controls. |
| Company | **Built around the work.** | Software shaped by the practical work of maritime teams. | Existing verified team material and real maritime photography. Link `/team/`. |
| Access | **See your work in Portlink.** | Tell us what your team runs today. We will arrange a walkthrough around your operation. | Existing `AccessSection`, `ContactForm intent="pilot"`, `/api/access`. |
| Pilot terms | **Shape the next step.** | Explore a founding pilot with the team. Scope and commercial terms are agreed together. | Literal `id="pilot"`. No invented discount, trial length, or response promise. |

The suite uses horizontal product evidence rows, not three identical icon cards.

Keep the existing explorer as a compact, meaningful proof section. It must not become the homepage's entire narrative.

### 3.4 Platform page

| Section | Headline | Supporting copy | Proof and action |
|---|---|---|---|
| Hero | **One call. One shared record.** | Cruise lines, port agents, shorex teams and vessels work from the same port-call record, with access shaped around their role. | Readiness screenshot. Primary to `/platform/#access`. Secondary to `/platform/#workspace`. |
| Roles | **Your role, in context.** | Switch roles to see what each team needs from the same call. | Cruise Line, Port Agent, Shorex DMC, Vessel. |
| Workspace | **Work from the same call.** | Keep readiness, services, communications and tasks connected. | `PortlinkLiveWorkspaceSample`. Label “Interactive example”. |
| Planning | **Plan with the voyage in view.** | Bring route planning, passage evidence and seasonal conditions into the same planning conversation. | AIS image and optional clip. Explain two-way `.rtz`, GPX and CSV exchange. |
| Fleet memory | **Keep what the fleet learns.** | Carry berth notes, photographs and gangway details into the next call. | Upright gangway image and season deployment image. |
| Finance | **See where the costs change.** | Review the difference between an agent's estimate and the final account. | `PortlinkPdaFdaDiffSample`, visibly labelled as an illustrative example. |
| Pilot | **Build the cost picture.** | Founding Cruise Pilot / Co-design: timestamped rate sheets, tariff distinctions and clearer reasons for cost changes. | Bounded pilot capability list. Link to access. |
| Access | **Walk through your operation.** | Start with the roles, records and decisions your team needs. | Assisted form; eligible Platform self-service appears only when configured. |

Planning copy must distinguish historical climate from a weather forecast. Route planning must not imply replacement of approved bridge navigation or passage review.

The pilot section includes:

- Publication timestamps and rate-sheet freshness.
- Statutory versus negotiable tariff flags.
- Weekday and weekend overtime differences.
- Berth-change variance drivers.
- Pilotage and immigration cost forecasting.
- Agent estimate versus final-account drift.
- Open architecture and customer-approved AI or analytics connections.

None of those pilot items becomes a shipped claim through placement beside a shipped screenshot.

#### Role switching

- Public links: `/platform/#cruise`, `/platform/#agent`, `/platform/#dmc`, `/platform/#vessel`.
- Render all four role descriptions in server HTML.
- The hydrated control selects one description with accessible tab semantics.
- Initial fragment selection must reveal the corresponding panel before scrolling.
- Back/forward navigation restores the role.
- Without JavaScript, role links reach visible role sections.
- Preserve the four-seat record and four-stage behaviour of `PortlinkLiveWorkspaceSample`.

Acquisition mapping:

| Role | Eligible secondary entry |
|---|---|
| Cruise Line | `/start/?product=platform&audience=cruise` |
| Port Agent | `/start/?product=platform&audience=agent` |
| Shorex DMC | `/start/?product=platform&audience=tour` |
| Vessel | `/platform/#access` |

Use `resolveAcquisitionEntry`, not a second hand-written URL policy. Render “Start with Platform” only when the configured result is a trial entry. Otherwise render “Talk to the team”.

### 3.5 Embark page

| Section | Headline | Supporting copy | Proof and action |
|---|---|---|---|
| Hero | **Bookings meet the quay.** | Connect direct bookings, Nordic payments and the people running each departure. | Departures screen. Primary to `/embark/#access`; secondary to `/embark/#dispatch`. |
| Bookings | **Sell from your own website.** | Add booking to your existing site or launch with an Embark website. | Widget evidence, atomic seat-lock explanation, Almanac, Harbour and Compass templates, custom domains, gift cards and discounts. |
| Dispatch | **Know what leaves today.** | Bring departures, resources, guides and check-in into one operational view. | Dispatch screenshot and `EmbarkQuayCheckInSample`. |
| Payments | **Built for Nordic payments.** | Support the way local guests and business customers pay. | Vipps MobilePay, Stripe, KID, EPC-QR, deposits, credit notes and supported accounting connections. |
| Cruise trade | **Connect to cruise demand.** | Handle requests, agreements and partner bookings alongside daily operations. | `EmbarkCruiseTradeBridge`; link `/platform/#dmc`. |
| Tasks | **Keep the follow-up moving.** | Bring operational follow-up into Wheelhouse. | Link `/wheelhouse/#automation`. |
| Pricing | **Pricing that fits your operation.** | Transparent Nordic pricing, zero per-seat tax. | Qualitative explanation and assisted enquiry. |
| Access | **See Embark in your day.** | Walk through your bookings, departures and partner work with the team. | Existing pilot-intent form. |

Do not publish competitor fee percentages without a fresh, attributable comparison. Do not present Viator or GetYourGuide synchronisation as available.

Pricing contract:

- `EMBARK_PRICING_PUBLIC=false` by default.
- Server-only configuration in `lib/unified-pricing.ts`.
- Missing, unapproved, or invalid pricing data forces the flag off.
- Disabled pricing must not appear in HTML, JavaScript payloads, metadata, or structured data.
- The calculator's data model includes currency, VAT treatment, billing period, minimum fee, fee basis, validity date, and approval reference.
- Enabling requires Kris's completed pricing review and a recorded approved data source.
- No guessed values or placeholder prices.

### 3.6 Wheelhouse page

| Section | Headline | Supporting copy | Proof and action |
|---|---|---|---|
| Hero | **Tasks that follow the work.** | Keep maritime tasks connected to departures, port calls and commercial records. | Board image. Primary to `/wheelhouse/#access`; secondary to `/wheelhouse/#automation`. |
| Today | **Start with what needs you.** | Bring assigned work, overdue tasks and today's operational attention into one morning view. | Explain permission-scoped information and missing-crew alerts. |
| Automation | **Move the departure.** | See how a linked task's due date follows the operational change. | New `WheelhouseAutomationSample`. |
| Records | **Keep the context on the card.** | Open the live operational record behind the task. | Linked record example with visible status. |
| Views | **Choose the view you need.** | Move between boards, tables, calendars, timelines and the backlog. | Real Board, Timeline and Calendar images. |
| Pipeline | **Follow the work to payment.** | Connect leads, quotes, confirmed work and invoices in one pipeline. | Pipeline image; explain drafts and settlement-driven movement. |
| Adoption | **Bring your work with you.** | Import existing tasks, search quickly and keep access appropriate to the team. | Trello/Jira/CSV import, duplicate guard, restricted boards and audit trail. |
| iPhone | **Coming soon on iPhone.** | A native companion is in development for daily work, notifications and offline drafts. | Roadmap-labelled concept only. No App Store badge or unsupported TestFlight invitation. |
| Access | **See Wheelhouse in context.** | Walk through the tasks and records your team works with. | Assisted form. |

A mobile web screenshot must be captioned as mobile web. It cannot serve as evidence that the native companion has shipped.

### 3.7 Cross-linking matrix

Every product has a direct conversion destination. Product discovery links supplement it.

| From | Company | Platform | Embark | Wheelhouse | Conversion |
|---|---|---|---|---|---|
| `/` | Logo to `/` | `/platform/` | `/embark/` | `/wheelhouse/` | `/#access` |
| `/platform/` | `/` | Local section navigation | `/embark/#trade` | `/wheelhouse/#automation` | `/platform/#access` |
| `/embark/` | `/` | `/platform/#dmc` | Local section navigation | `/wheelhouse/#automation` | `/embark/#access` |
| `/wheelhouse/` | `/` | `/platform/#workspace` | `/embark/#dispatch` | Local section navigation | `/wheelhouse/#access` |
| `/portlink/` | `/` | `/platform/` | `/embark/#trade` | `/wheelhouse/#automation` | `/portlink/#access` |

Local form sections reuse `AccessSection`. Keep its required literal `ContactForm intent="pilot"` mount. Product context may be added only through the existing validated payload schema; do not invent API fields.

### 3.8 Compatibility decision

**Chose:** `/portlink/` remains HTTP 200 and imports the shared Platform page.
**Over:** Introducing a redirect in this preview.
**Because:** It preserves the measured acquisition HTTP contract, rendered fragment checks, and old links without adding a separate implementation.
**Revisit-if:** A later production release deliberately migrates inbound URLs and updates every redirect-sensitive gate.

Requirements:

- Canonical URL: `https://portlink.app/platform/`.
- Preview responses carry `noindex, nofollow`.
- Preserve old `/portlink/` fragments where the wiring baseline identifies them.
- New internal navigation uses `/platform/`.
- Extend `check-acquisition-http.mjs` to check `/platform/` and `/wheelhouse/` as additional HTTP 200 neighbours.
- Keep its existing `/portlink/` assertion.
- Do not change `/start/` redirect semantics.

### 3.9 Navigation and footer

Desktop header:

1. Portlink logo, `/`.
2. Platform, `/platform/`.
3. Embark, `/embark/`.
4. Wheelhouse, `/wheelhouse/`.
5. Team, `/team/`.
6. Motion control.
7. “Request a walkthrough” (`lib/cta.ts` WALKTHROUGH_CTA), current route's `#access`.

Use a `72px` header slot on desktop and `64px` below `1024px`. Prefer solid surfaces. Segmentation comes from spacing and borders, not glass effects.

Mobile drawer:

- Menu button with `aria-expanded` and `aria-controls`.
- Modal focus containment, Escape dismissal, focus restoration.
- Product links, Team, Contact, Motion, one acquisition button.
- Close after navigation.
- Body scroll restored exactly after dismissal.
- No hidden links left keyboard-focusable.

Only one visually filled commitment CTA may be visible at a time. Header CTA becomes a text action while the hero CTA or form submit is visible. This must not remove keyboard access or change layout width.

Footer:

- Portlink AS.
- Short statement: “Connected software for maritime operations.”
- Platform, Embark, Wheelhouse.
- Team, Contact, Privacy.
- Pilot link to `/#pilot`.
- Consent settings using the existing consent manager.
- Motion control if the header control is no longer available.
- Existing verified company details only.

No dead “Learn more” links, empty `href="#"`, fabricated social accounts, or footer-wide teal fill.

## 5. Screen Framing, Alignment and Technical Efficiency

### 5.1 Screenshot contract

| Asset class | Required treatment |
|---|---|
| `2880x1800` desktop screenshot | `aspect-ratio: 16 / 10`; `width:100%`; `height:auto`; full image visible |
| `780x1688` mobile screenshot | `aspect-ratio: 780 / 1688`; upright, maximum display width `390px` |
| Wheelhouse `1440` images | Read actual dimensions first; use their intrinsic ratio, never assume `16:10` from the filename |
| Wheelhouse `390` image | Native mobile-web evidence, upright and clearly labelled |
| Product MP4 | Read encoded dimensions; poster and video use identical aspect ratio |
| Maritime photograph | `object-fit:cover` allowed with explicit focal position and crop inspection |

Product screenshots use `object-fit:contain`. Exact-aspect `cover` is allowed only when it produces no crop.

No perspective rotation of dense product screenshots. No animated crop that cuts labels. No portrait mask around a desktop dashboard.

A complete desktop screenshot on mobile is an overview, not the sole readable proof. Pair it with:

- The real mobile capture where available.
- The existing responsive interactive sample.
- A deliberate enlarged detail from the same capture, including the entire relevant control or record and captioned “Detail”.

Do not fabricate mobile product screens.

### 5.2 Asset destinations and provenance

Existing verified D14 assets remain under:

```text
public/product-pages/d14/
```

Use the supplied readiness, AIS, gangway, season deployment, departures, dispatch, widget/invoicing, operator overview, and two video assets.

Wheelhouse destination:

```text
public/wheelhouse/
  A09-cl-cl-wheelhouse-1440-dark-portlink.jpg
  A08-cl-wheelhouse-timeline-1440-dark-portlink.jpg
  A09-cl-wheelhouse-pipeline-1440-dark-portlink.jpg
  A08-cl-wheelhouse-calendar-1440-dark-portlink.jpg
  A09-cl-cl-wheelhouse-390-dark-portlink.jpg
```

These Wheelhouse filenames were supplied as available local assets, but were not found in the inspected baseline public paths. Keel must resolve their actual source, record dimensions and hashes, and copy the originals into the preview. Do not silently substitute unrelated images.

`lib/unified-media.ts` records:

- Exact source and public URL.
- Intrinsic width and height.
- Product and route.
- Alt text.
- Capture date and source reference.
- Whether the image is shipped product evidence or a concept.
- Responsive derivative list.

Generate derivatives without changing content or palette. Do not retouch screenshots to imply new product behaviour.

### 5.3 Image delivery

**Chose:** Responsive `<picture>` and `<img>` for the new product media.
**Over:** Expanding the existing acquisition-only optimiser configuration.
**Because:** The baseline optimiser uses narrowly selected widths and quality settings for phone acquisition images. Product dashboards need a separate, explicit width ladder.
**Revisit-if:** A later unified image pipeline replaces both systems with measured equivalent quality.

Preserve the existing `next.config.ts` acquisition `localPatterns`.

Generate widths `640`, `960`, `1440`, `1920`, and `2880` where the source permits. Never upscale.

```html
<picture>
  <source
    type="image/webp"
    srcset="/product-pages/d14/responsive/readiness-640.webp 640w,
            /product-pages/d14/responsive/readiness-960.webp 960w,
            /product-pages/d14/responsive/readiness-1440.webp 1440w,
            /product-pages/d14/responsive/readiness-1920.webp 1920w,
            /product-pages/d14/portlink-ch1-hero-readiness-2880x1800.webp 2880w"
    sizes="(max-width: 767px) calc(100vw - 40px),
           (max-width: 1279px) calc(100vw - 64px),
           1280px"
  />
  <img
    src="/product-pages/d14/portlink-ch1-hero-readiness-2880x1800.webp"
    width="2880"
    height="1800"
    loading="lazy"
    decoding="async"
    alt="Port-call readiness view with linked operational records"
  />
</picture>
```

Above-fold LCP media uses `loading="eager"` and `fetchpriority="high"`. Only one image receives high priority per route.

Explicit dimensions prevent layout shift. Browser optimisation behaviour is documented separately from the repository's pinned configuration. [Next.js Image documentation](https://nextjs.org/docs/app/api-reference/components/image)

Frames:

- Border: `1px` subtle token.
- Radius: `12px` desktop, `8px` mobile.
- No fake browser toolbar.
- No traffic-light dots.
- No decorative device chrome around desktop screenshots.
- Optional caption outside the image bounds.

### 5.4 Responsive geometry

| Viewport | Outer gutters | Content width | Grid | Gap | Header slot | Anchor clearance |
|---|---:|---:|---:|---:|---:|---:|
| `1440x900` | `80px` | `1280px` | 12 columns | `24px` | `72px` | `96px` |
| `1280x800` | `32px` | `1216px` | 12 columns | `24px` | `72px` | `96px` |
| `768x1024` | `32px` | `704px` | 8 columns | `20px` | `64px` | `88px` |
| `390x844` | `20px` | `350px` | 4 columns | `16px` | `64px` | `88px` |

Rules:

- Maximum content width: `1280px`.
- Section spacing: `96px` desktop, `64px` tablet, `48px` mobile.
- Internal rhythm: `4`, `8`, `12`, `16`, `24`, `32`, `48`, `64`, `96`.
- Hero top padding after header: `64px` desktop, `40px` tablet, `24px` mobile.
- Hero height follows content. No fixed height that truncates at `1280x800`.
- Company hero may split copy and sculpture.
- Product heroes place substantial product evidence below the headline rather than squeezing a dashboard beside it.
- Collapse paired text/media sections below `1024px`.
- All grid children use `min-width:0`.
- Controls have at least `44x44px` touch targets.
- Document horizontal overflow must equal zero.
- Do not hide overflow globally to conceal layout defects.
- Full-screen image inspection, if provided, must have keyboard dismissal and focus restoration.

All hero headings and primary acquisition choices remain visible without waiting for animation.

### 5.5 Server rendering and motion

Server-render:

- Navigation.
- Heading and supporting copy.
- Product descriptions.
- Real image posters.
- Role descriptions.
- Forms and labels.
- Footer.
- Pilot and roadmap status labels.

Client islands:

- Header drawer.
- Role switcher.
- Existing interactive samples.
- Wheelhouse automation sample.
- Optional sculpture.
- Video playback enhancement.
- Motion preference controls.

No page-level mounting guard. No crawler-specific alternate page. No `/robot-view` rewrite.

Retain `MotionProvider` for existing consumers. Its Framer Motion configuration alone does not stop custom WebGL, GSAP, or video; those must use `useMotionAllowed`.

The inspected hook uses:

- `document.documentElement.dataset.motion`.
- `setManualMotion`.
- `portlink:motion-change`.
- A false value during server rendering and the first client render.

Use that mechanism. Do not introduce an unrelated motion store.

Motion choreography:

- Lenis: desktop fine-pointer enhancement only, disabled when motion is off.
- GSAP: optional `12px` translation and opacity reveals over `320ms`.
- Content is visible before enhancement and when JavaScript is unavailable.
- No section pinning, horizontal scroll interception, or scroll-controlled reading order.
- No spring dependency.
- Existing Framer Motion remains only where existing consumers need it.

Video component shape:

```tsx
const motionAllowed = useMotionAllowed()

if (!motionAllowed) {
  return <ProductPoster />
}

return <InViewProductVideo />
```

Keep hooks unconditional. The early return must precede `<video>` in the same component in the shape recognised by the existing gate.

Film URLs must not be passed through server-rendered props or emitted into the initial HTML. Resolve them inside the motion-enabled client boundary.

Playback:

- `muted`, `playsInline`, `preload="none"`.
- Source assigned only after motion permission and viewport eligibility.
- Pause offscreen and when the document is hidden.
- On mobile, explicit play.
- Motion off restores the poster.
- No video bytes for reduced-motion visits.
- Videos that explain interactions need an equivalent textual explanation.

### 5.6 Performance budgets

These are acceptance targets, not measured results.

| Budget | Desktop | Mobile |
|---|---:|---:|
| LCP target | `<=2.5s` | `<=2.5s` |
| CLS | `<=0.05` | `<=0.05` |
| Interaction latency target | `<=200ms` | `<=200ms` |
| Initial transferred JS, compressed | `<=250 KiB` | `<=250 KiB` |
| Added unified-route JS above baseline | `<=60 KiB` | `<=60 KiB` |
| Optional sculpture chunk | `<=25 KiB` compressed | No automatic download |
| Initial page transfer before optional motion | `<=1.2 MiB` | `<=750 KiB` |
| Initial video transfer | `0 bytes` | `0 bytes` |
| Visible desktop product image | `<=600 KiB` | Responsive derivative `<=220 KiB` |
| Optional clip | `<=4 MiB` | User initiated |
| Sculpture draw calls | `<=4` | Static by default |

Measure cold-cache production builds. Record device, browser, CPU throttling, connection profile, and median of three runs.

Lab interaction tests are not field INP. Do not label a Lighthouse result as a verified field Core Web Vitals pass.

If the baseline exceeds a total budget, measure the cause and resolve avoidable route-owned cost. Do not hide a failing total behind a small incremental change.


## Scope of delivery

The canonical symbol is lib/brand/portlink-symbol.ts. Generated SVG exports come from scripts/generate-portlink-symbol.mjs. Only new preview metadata may consume these assets. Existing production marks and root metadata remain unchanged in this design handoff.
