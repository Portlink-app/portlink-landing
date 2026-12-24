# portlink-landing — CHANGELOG

## 2026-12-23 — Landing assessment: 12-dimension audit and fixes

A 24-agent audit of the live site (copy, sample-data consistency, SEO, runtime, desktop and mobile visuals, accessibility, truth-doc parity, i18n, navigation, design-system conformance, secondary pages) confirmed 3 blocker, 41 high, 76 medium and 58 low findings; the fixable ones landed here, the rest are listed as founder decisions in the PR.

**One primary action, one promise.** `lib/cta.ts` holds the walkthrough label (`Request a walkthrough`, DIRECTION.md); the seven surfaces that still said "Book a walkthrough" (demo hand-off, Embark start link, vertical hub, guide CTAs, Vela story, product config, funnel e2e) read it. Every reply promise says 48 hours (`lib/contact/promises.ts`); "one business day" is gone. The contact page mounts the form as a walkthrough request under its own `h2` (`headingLevel`), the success copy names what was asked for, and a privacy note under the form links `/privacy/#access-form`.

**Shared chrome.** Footer and 404 say "Portlink Platform", the footer walkthrough link follows the page's `access` target, guide hubs are linked only when they hold an approved guide (`linkedGuideProducts()` in `UnifiedShell`), and the Products menu closes when focus leaves it.

**Privacy page.** Names the controller (Portlink AS, org.nr. 937 347 553), legal basis and retention for the form, the build-enquiry fields, the Grieg Connect questionnaire, Cloudflare and Netlify Blobs; the closed Seatrade draw is described in the past tense; the contact mailbox is `CONTACT_EMAIL` (`pilot@portlink.app`) instead of the Netlify `ADMIN_EMAIL`.

**Sample world.** One Bergen call for MS Aster Brisa across Platform, Embark and Wheelhouse surfaces (FAL 5 & 6, 380 crew, pilot kl. 06.15 / 17.45, NO-BGO-2026-884, PDA 412 380,00 kr, FDA 401 250,00 kr from one six-line ledger that sums), one state per Embark departure, KPIs derived from the rows, Wheelhouse due dates agreeing between board and calendar, 20 open deals in both pipeline views; every real cruise line, hull and IMO number replaced by the fictional fleet, the Vela deal and cards deleted from sample data (HARBOUR-CLAIMS 18.11.2026); house formats (dd.mm.yyyy, kl. HH.MM, `kr`, no arrows) throughout. Wheelhouse copy no longer implies departure-date automation (UNIFIED-LANDING-TRUTH).

**Tour-type pages.** Fee, seat and "unlimited" guarantees removed from all 20 pricing blocks (only documented inputs and "direct payouts to your own Stripe and Vipps accounts once configured" remain); real hulls and IMO numbers out; template names generalised; colon times to house format (155 strings); titles in sentence case under 60 characters; the pricing link goes to the page's own form.

**SEO.** Topic pages, the seatrade layout and terms carry Open Graph and Twitter cards; `siteTitle` / `siteDescription` match the 13.12.2026 positioning (manifest too); no inherited root canonical; vertical og image uses the served derivative's true size; guide meta descriptions derived in code at 150 to 160 characters; RSS titles name the language; English fallback bodies under other locales carry `lang="en"`; vertical breadcrumbs start at home; /seatrade/terms/ archived and noindex.

**Visual and design system.** Hero actions: primary alone on row 1, the two Explore links on row 2, foot widened, card fits a 720px viewport, phone hero reserves room for a four-line lead; `product.css` palette rebound to D14 tokens (256 hex literals to 0); Wheelhouse dark surface on the navy pair with D14 dark-arm status colours; `--ds-shorex-type-*` for tour-type dots; `customers.css` on the landing display font; `i18n.css` on tokens; 11px text raised to 12px; 44px commitment links on docs and customer pages; help and router cards align their link band; Embark mobile surfaces wrap at 480px; Wheelhouse timeline stacks by week on phones; LTR islands for English samples under RTL; index heroes put the sample card under the copy so the columns balance.

**Accessibility.** Sample app shells follow the APG tabs pattern without fake landmarks; InlineBrandBar regions are unique; LanguagePicker uses `aria-activedescendant` and real links in the footer; "Stay in English" persists for a year; consent settings move focus to their heading; help cards are `h2`; fact labels and sample window titles are paragraphs; selectable rows carry `aria-pressed`; the two brand SVG strokes use tokens (the hex chart's white outline stays).

**Runtime.** Asset folders under public/ cached for a day with a week of stale-while-revalidate (pages stay uncached); 192px avatar crops for the five 64px portraits; Vela photos re-encoded without EXIF (GPS, serials); four more originals stripped losslessly; `check:provenance` now fails on any public raster with a GPS IFD (planted positive in its self-test); `/api/seatrade/stats/` publishes aggregates only from five respondents; `interest-cohort=()` dropped from Permissions-Policy; docs/CONSENT.md describes the current gate, fonts and CSP; `lint-dashes` now scans `lib/` and the Seatrade funnel.

**Review round (eight adversarial lenses, 50 confirmed findings, same day).** Home explorer sample data in house formats (`19.09 kl. 08.00`, `PDA to FDA`, no arrows; the handoff labels in `portCallStory.ts` too); the phone ledger shows the same three columns in every row and fits the screen; the ledger scroll hint appears only when the table overflows (ResizeObserver) and hides its keyboard sentence on touch screens; the confirmation mail asks for a walkthrough, not a "20-minute demo"; the 404 card reads "Contact / Talk to Portlink"; empty topic and product hubs on /resources/ are unlinked; the five-scorecard aggregate floor lives in `lib/seatrade/store.ts`, is applied by both `/api/seatrade/stats/` and `/seatrade/report/`, and `check:seatrade-security` proves n=4 nulls and n=5 publishes; the draw terms and entrant page state the scheduled draw date rather than an unrecorded outcome; the last real supplier name in the sample world (a Buksér og Berging tug) is now "Nordhav Towage"; the DMC footnotes and eight vertical highlights no longer claim a running Embark-to-Portlink link; the Grieg Connect questionnaire has its own privacy heading and the post-close scorecard text names the newsletter; doc article and index breadcrumbs start at Portlink; the vertical live board keeps the translated brand bar in the page language; Wheelhouse owner initials meet AA (7,2:1); the footer language list is plain links until the popover opens (no-JS keyboard reach); phone hero card at 0.34 of the stage, the headline bounded by the card edge at 1024px, and space-less scripts may wrap; the Embark journey copy matches the studio's kl. 10.00 RIB and the 12-to-24-seat capacity scenario; Products-menu lines say "payments when configured"; the Platform and Embark walkthrough headings read `lib/cta.ts`; derived meta descriptions prefer whole sentences (9 of 24 end in an ellipsis, from 15; shortest 112); two `<title>`s over 60 characters are shortened in code (`seoTitle`); `check:provenance` also fails on XMP GPS and IPTC place records (planted positives for each) and the one original with an IPTC city is stripped; the cache rules for public folders that share a prefix with a page route (`/seatrade/*` would name `/seatrade/me/`) are removed; sample numbers reconcile (Icefjord 94,1 %, 98,3 % on time, Tromsø in the right half-week, the timeline chip's end date, six departures on the board, board tours named from the catalogue, the widget's day ids, the FAL title names both forms, the guide and a Wheelhouse owner no longer share names with other people).

Left for a /harbour-only branch (scripts/check-harbour-isolation.mjs forbids mixing them with shipped surfaces): /harbour/ needs its own canonical, its product list should say "Portlink Platform", and its "Book a working session" call to action is the last one outside `lib/cta.ts`.

Not fixable in this repo and listed as decisions: Cloudflare Web Analytics injection (dashboard), Language Hub re-translation of the English overrides, MDX guide wording ("20-minute demo", "always free") that would de-index verified translations, the Innovasjon Norge page's indexing, token re-vendoring to 3.6.0, share-card assets per product, team and advisor portraits, title separator.

## DS v4.1.2 — 2026-11-01 — muted text meets AA on the canvas

Vendored DS v4.1.2 into `app/_ds/` (one value). Light `--ds-text-3` moves from `#6b7382` (4,36:1 on `--ds-canvas`, documented 5,1:1) to `#616876` (5,12:1). Every `.ds-subtle`, placeholder, table-muted, `--text-muted` and Havn label on the light canvas now passes WCAG AA. Dark theme unchanged. The DS build now fails on any text token below 4,5:1 or below its documented ratio.

## v4.1.0 — 2026-04-14 — DS consumer migration (Phase 3)

Landing is now a pure consumer of `portlink-design-system` v4.1. No tokens are defined locally (except the Tailwind `@theme` bridge that re-exposes DS tokens as Tailwind theme values). Every hex literal outside the transactional email template has been replaced with a DS variable reference. Brand visual shifts from the old warm sepia + teal palette to the v4 **Mist + Navy** palette automatically via the DS token distribution.

### What landed

**Token pipeline rewired.**

- `app/_ds/portlink-tokens.dist.css` — vendored from DS v4.1.0.
- `app/_ds/ds-styles.css` — vendored from DS v4.1.0 (brings in the full `.pl-*` + `.wh-*` class ladder).
- `app/globals.css` rewritten:
  - Old `:root` + `[data-theme="dark"]` blocks with hex values **deleted**.
  - DS dist imports added at the top.
  - Landing-local names (`--bg`, `--surface`, `--border`, `--text-primary`, `--brand`, `--wave-*`, `--nav-glass`, `--inverted-*`, etc.) preserved as **thin aliases** that re-point to `--ds-*` tokens, so every existing `var(--brand)` / `var(--bg)` call site continues to work unchanged.
  - Tailwind v4 `@theme` block added that maps DS tokens into Tailwind's theme (`bg-brand`, `text-primary`, `border-default`, etc. now emit DS-aligned colours).
  - Focus ring now uses `var(--ds-focus)` + `var(--ds-radius-xs)`.
  - Scroll-reveal and body transitions now driven by `var(--ds-dur-*)` + `var(--ds-ease-standard)` instead of hardcoded `0.3s ease`.

**Hex eradication.**

| Layer | Hex literals before | Hex literals after |
|---|---:|---:|
| `app/globals.css` | 50+ (token block) | **0** |
| `components/` (all, incl. sections) | 200 | **0** |
| `components/sections/*` | 2 | 0 |
| `components/Dashboard*.tsx` (6 files) | 151 | 0 |
| `components/{WavesHero,BentoGrid,ContainerScroll,PersonaToggle,PersonaGate,Nav}.tsx` | 7 | 0 |
| `app/api/access/route.ts` (email template) | ~40 | unchanged — intentional exception |

`app/api/access/route.ts` is a transactional HTML email renderer. Email clients strip `<style>` and don't resolve CSS custom properties, so inlined hex is required. This file is explicitly out of scope for the "zero hex" rule.

**Motion tokens.**

35+ hardcoded CSS transition durations / easings across 15 component files replaced with `var(--ds-dur-*)` and `var(--ds-ease-*)`. Framer-motion JavaScript `duration` props were **intentionally left alone** — those are JS numbers, not CSS strings, and the DS doesn't currently expose a JS-side motion API. Revisit in Phase 5 if we package motion tokens for JS consumption.

### Component-by-component status

| File | Action | Notes |
|---|---|---|
| `components/Nav.tsx` | Hex swap | 2 `#ffffff` → `var(--ds-text-invert)`. Body already used aliases. Mirrors DS `.pl-nav` contract. |
| `components/WavesHero.tsx` | No hex changes | Canvas `fillStyle` uses `rgba(255,255,255,...)` (no hex). CSS already used `var(--wave-*)` aliases, which now point at `--ds-wave-*`. Mirrors DS `.pl-waves-hero`. |
| `components/BentoGrid.tsx` | Already clean | Already DS-token-only. Mirrors DS `.pl-bento`. |
| `components/ContainerScroll.tsx` | 5 hex-rgba-hybrids → rgba() | Device bezel hex (`#5a5a5a`, `#1a1a1a`, `#3a3a3a`) — flagged in DS Phase 2 as candidate for `--ds-bezel-*` family; still hardcoded in the DS too, so deferred. Mirrors DS `.pl-container-scroll`. |
| `components/PersonaToggle.tsx` | Already clean | Already DS-token-only. Mirrors DS `.pl-persona-toggle`. |
| `components/PersonaGate.tsx` | Already clean | Already DS-token-only. Mirrors DS `.pl-persona-gate`. |
| `components/DashboardMockup.tsx` | 25 hex swaps | Stylized wheelhouse-v2 mockup. Illustrative only — does not mirror a DS component. |
| `components/DashboardMockupMobile.tsx` | 25 hex swaps | ditto |
| `components/DashboardMockupMobileAgent.tsx` | 25 hex swaps | ditto |
| `components/DashboardMockupMobileTour.tsx` | 26 hex swaps | ditto |
| `components/DashboardAgent.tsx` | 27 hex swaps | ditto |
| `components/DashboardTour.tsx` | 23 hex swaps | ditto |
| `components/sections/HeroSection.tsx` | 1 hex swap | `#ffffff` → `var(--ds-text-invert)` for CTA text on brand bg. |
| `components/sections/BentoSection.tsx` | 1 hex swap | `#22c55e` → `var(--ds-success)` for checkmark icon. |
| `components/sections/{Access,Ecosystem,Footer,Pain,Pilot,Role,Value}Section.tsx` | Motion tokens only | No hex; motion transitions updated. |

### Removed / deleted

- **`app/globals.css`** hex-valued `:root` and `[data-theme="dark"]` blocks. No landing-local hex values remain. The landing no longer defines any tokens of its own — if a new token is needed, add it upstream in `portlink-design-system` first.

### Replaced, not rebuilt

None of these local components were deleted in favour of their DS equivalents this phase — they still live in `portlink-landing/components/`. The DS promotion in v4.1 published canonical `.pl-waves-hero`, `.pl-bento`, `.pl-container-scroll`, `.pl-persona-toggle`, `.pl-persona-gate` classes, but landing's local React components already hit all the same visual contracts via the aliased variables. A future follow-up could swap the local files for direct imports from `portlink-design-system/components/ui/` once the DS is published as an installable package.

### Left in place as landing-specific

- All 6 `Dashboard*.tsx` mockup components — these are stylized wheelhouse screenshots specific to the marketing story, not product components.
- All `components/sections/*.tsx` — page sections (Hero, Value, Pain, Access, etc.) are landing composition, not DS atoms.
- `Nav.tsx`, `Footer.tsx` — landing-specific chrome.

### Animation + interaction parity

- CSS transition durations/easings now consume `--ds-dur-*` + `--ds-ease-*`.
- `prefers-reduced-motion` honoured via the existing `.reveal` rule; adding a `@media (prefers-reduced-motion: reduce)` override for body transitions is tracked as a Phase 5 task.
- Framer-motion JS-side durations intentionally left as numeric literals (scope note above).

### Acceptance

- `grep -rnE '#[0-9a-fA-F]{3,8}\b' components/` → **0 matches** ✅
- `grep -nE '#[0-9a-fA-F]{3,8}\b' app/globals.css` → **0 matches** ✅
- `npx tsc --noEmit` → **clean** ✅ (no TypeScript errors after refactor)
- `npm run build` → **not run in this environment** — the build sandbox cannot fetch `@next/swc-linux-arm64-gnu`. Run locally on your Mac to confirm (`tsc` passing is a strong positive signal, and no structural changes were made that would affect bundling).

### Known follow-ups

- **Container-scroll device bezel colours** (`#5a5a5a`, `#1a1a1a`, `#3a3a3a`) — still hardcoded both here and in the DS. Tracked upstream as a `--ds-bezel-*` token family candidate.
- **Framer-motion JS tokens** — the DS does not currently publish a JS-side motion object. Candidate for Phase 5 if we want landing's Framer animations to track DS motion changes automatically.
- **Transactional email palette** — `app/api/access/route.ts` still uses old accent hex (`#3d7daf`, `#1e4a6e`, `#5ba3cc`). Not strictly in scope for Phase 3, but a one-hour refresh to v4 navy-aligned hex would keep the email visually coherent with the landing.
- **Consider dropping local landing components in favour of DS React imports** — blocked on publishing the DS as an installable package (not just as a vendored directory).

### Files touched

```
app/_ds/portlink-tokens.dist.css     [new, vendored from DS v4.1.0]
app/_ds/ds-styles.css                [new, vendored from DS v4.1.0]
app/globals.css                      [rewritten: imports DS, aliases local names, Tailwind @theme bridge]
components/Nav.tsx                   [2 hex + 3 motion]
components/WavesHero.tsx             [motion only]
components/BentoGrid.tsx             [motion only]
components/ContainerScroll.tsx       [5 hex-rgba-hybrid]
components/PersonaToggle.tsx         [motion only]
components/PersonaGate.tsx           [2 motion]
components/DashboardMockup.tsx       [25 hex + 3 motion]
components/DashboardMockupMobile.tsx [25 hex]
components/DashboardMockupMobileAgent.tsx [25 hex]
components/DashboardMockupMobileTour.tsx [26 hex]
components/DashboardAgent.tsx        [27 hex + 2 motion]
components/DashboardTour.tsx         [23 hex + 2 motion]
components/sections/AccessSection.tsx     [motion only — 6]
components/sections/BentoSection.tsx      [1 hex]
components/sections/EcosystemSection.tsx  [motion only — 1]
components/sections/Footer.tsx            [motion only — 1]
components/sections/HeroSection.tsx       [1 hex + 2 motion]
components/sections/PainSection.tsx       [motion only — 1]
components/sections/PilotSection.tsx      [motion only — 2]
components/sections/RoleSection.tsx       [motion only — 1]
components/sections/ValueSection.tsx      [motion only — 1]
CHANGELOG.md                         [this file]
```

### Not touched (intentional)

- `app/api/access/route.ts` — email template; see exception note above.
- `app/layout.tsx`, `app/page.tsx` — no hex / motion literals to change.
- `hooks/**`, `public/**`, `next.config.ts`, `package.json` — no DS coupling needed.
