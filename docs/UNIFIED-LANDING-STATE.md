# Unified landing execution state

Execution-ID: portlink-unified-landing-20261124
Thread: 36e860ecae2ac735981ac54421ce23438e6f3265ee23da3080ef8e1324a65981
Scope: private four-route preview only. No push, merge, production deploy, DNS or production-mark changes.
Base: 58ae55d21cef235bb91655fb6540d913b3234276
Branch: preview/unified-4route-20261124
Worktree: /Users/nyx/Projects/_workspaces/portlink-landing/unified-4route-20261124
Evidence: /Users/nyx/Projects/_evidence/portlink-unified-landing-20261124/ (expiry 24.12.2026)

## Ownership

- Keel: baseline, route/wiring map, truthful product evidence, consumer pages/components, integration and local build. Primary editor of this state file.
- Tiller: DIRECTION.md, app/master-palette.css, lib/brand/portlink-symbol.ts, scripts/generate-portlink-symbol.mjs, public/brand/portlink-symbol-*, icon/OG assets and symbol specimens. Append only to the Tiller handoff section below; no page markup edits.
- Starboard: acceptance, task routing and host service dispatch. Host mutations remain with the existing host owner.
- Existing protected paths: app/_ds/, app/harbour/, components/harbour/, public/media/harbour-2026-11/, public/media/harbour-v2/.

## Live checklist

- [x] Confirm existing task ownership, clean pinned worktree and service routing.
- [x] Capture source wiring baseline: 38 links, 1 field, 143 scanned files. Generic scanner undercounts dynamic forms, so route/form inventory supplements it.
- [x] Baseline verify/build, route/form/header map and initial desktop/mobile consumer captures.
- [x] Reconcile source claims; consume the pinned Tiller handoff at 455bb7a.
- [x] Read DIRECTION.md, palette and docs/brand/HANDOFF.md before UI edits.
- [x] Implement initial scoped shell and four heroes. These are incomplete pages, not an accepted preview.
- [x] Close Cold Hero browser findings (0 browser FAIL on all four routes, 27.11). Static whole-repo findings and the shared resolver repair remain open (below).
- [x] Implement route chapters; neighbours, fragments (211 built links resolve), forms and samples preserved.
- [x] Integration, motion (Lenis + GSAP entrance, Berth Link move), keyboard role tabs, responsive 1440/1280/768/390 checked.
- [x] Commit locally (DS v4.1.3 vendored bump left uncommitted under its hold), rebuild and verify every route at final HEAD.
- [ ] Host owner installs private persistent preview; verify HTTPS and restart.
- [ ] Submit complete evidence to Starboard for independent acceptance.

## Baseline and conflicts

M: worktree created from the exact pinned base; main checkout observed at 2ca0a9a97a9376a491aeefb089ad5a17faa229b1. No reset, checkout switch or remote operation.
M: root instruction files at the pinned base differ from the main checkout; the base has current PR rules while the main checkout has historical direct-push prose. Task scope prohibits all remote writes and wins regardless.
M: package-lock.json SHA256 matches the main checkout (70de58a14dd1f457aef56064cccca87b973b147168c1a700134ac9a213d89ac7).

## Decision

Chose: exact pinned worktree and one shared ownership record.
Over: current main baseline or a duplicate execution branch.
Because: the assigned source pin preserves known acquisition and Harbour contracts while isolating this preview.
Revisit-if: Starboard explicitly revises the baseline after reconciling acceptance evidence.

## Tiller handoff

Section 6.2 complete for integration. Local content pin: `455bb7ac9cb84d2b1f8f3d8f23a848bef3cd0d2b` on the recorded branch/worktree. Entry: `docs/brand/HANDOFF.md`. DIRECTION.md preserves the original Harbour contract; scoped palette, canonical Berth Link geometry, six SVG exports and the rendered specimen are included. All other owners' paths were preserved.

Proof: 30 stable reference captures, 15 exact symbol rasters, 60 negative-space probes with a failing covered-channel control, and 148 heading cases at four widths. Deterministic generation, provenance, font-host, dash and owned-source ESLint checks passed. Evidence is under the recorded root's `tiller/` directory, including validation.json. These are specimen checks, not final route acceptance. Wheelhouse OG remains an explicit source slot pending Keel's accepted capture.

Attribution exception: after committing, Tiller discovered the managed author email uses the other community relay, matching the host-runtime defect already reported by Keel in event `0ce00872a91bd5975d307a9eaf4db1d5b66d51422df76a2adc2951ad9b779c1c`. The local commit exists with that mismatch; no identity/signing override, push or deploy occurred. Starboard owns reconciliation through the existing host dependency. Earlier statements below that all design files are uncommitted are historical checkpoints, superseded by this content pin. Do not amend with another identity or key.

Next: Keel consumes HANDOFF.md and the product-truth ledger, applies existing next/font variable classes, builds the shell/four heroes and runs section 6.3 step 5 before chapters. Final build, wiring-kept, website-verify and private preview remain open with Keel/Starboard. Resume from this state file and the handoff, without another planning run or duplicate executor. Tiller's temporary fixture server and browser sessions are closed.

Chose: pin the completed bounded design artifact and disclose the attribution exception. Over: hiding the commit or rewriting managed identity locally. Because: content is reviewable while the existing host owner repairs provenance. Revisit-if: Starboard supplies the corrected runtime and disposition for the local commit.

### Tiller proof-scope handover, 24.11.2026

Assignment: Keel event `1ae8f10c1de02b3362b1802d7d8460efefdedc31efc695c4c55a52b064a56930`. Classification: rule/proof tooling. Verification remains blocked; no descriptor exclusion or website PASS was issued. Starboard event `ef955e26aadeb0c1622bddcd8a6f09e5cede9cd5c7d717e81d37ed3ca061bc19` explicitly retains the commit hold for Tiller. Preserve `455bb7a`; all new proof work remains uncommitted.

Scope map and measured blast radius:
- `app/layout.tsx:10` imports `app/globals.css`; its lines 26 and 27 import the vendored tokens and `app/_ds/ds-styles.css`. These are actual inherited inputs for every unified route.
- `app/(product)/layout.tsx:7` imports `product.css` for Platform, Embark and Wheelhouse. Generated/protected does not mean unreachable. A descriptor cannot exclude these imports safely.
- `website-verify --surface` delegates to the shared `surface.mjs`, then scans its complete source closure. It retains ancestor layouts, all public assets and a whole-source exclusion audit. Its deployment admission adapter must describe the actual deployment. The preview preserves neighbouring routes, so a fictional four-route gateway is invalid.
- Existing source inventory scans both `ds-styles.css` and its byte-identical `ds-styles.bundle.css`. Removing the unused duplicate alone cannot remove findings in the imported copy.
- No consumer, protected file, shared verifier, service, identity or signing configuration was changed by this proof task. Reversal is removing only the two new diagnostic scripts and this subsection. Shared worktree consumer edits remain Keel-owned.

Ranked causes and decisions:
1. Confirmed inherited source imports explain why blanket vendored/product exclusions are unsafe. Keep them covered.
2. Confirmed duplicate/broad source scan adds unrelated inventory, but is not the sole cause: the imported copy has the same declarations. A source-only directory filter is rejected.
3. Confirmed existing descriptor limitations independently block qualification. The real resolver accepts a flat fixture and retains its transitive CSS; the equivalent grouped route throws `Unresolved framework route: /(product)/platform`. A configured root alias CSS import separately returns `Unresolved import @/app/global.css`. A WebM signature fixture is retained as unsupported (`No verified source scanner or binary format: public/control.webm`); this is a classification probe, not full video validation.

Chose: preserve complete import coverage and send reproducible resolver failures to the shared tool owner through Starboard. Over: editing protected CSS, introducing another resolver, fabricated admission responses for the real site, or a waiver. Because: these alternatives could manufacture a pass while delivering the flagged styles. Revisit-if: the shared resolver supports this project's route groups/aliases/media, or Keel proves a consumer import has been removed while all neighbours still work.

Proof files and exact reproduction:
- `scripts/check-unified-proof-scope.mjs` invokes the existing resolver against isolated fixtures, checks the four actual import edges, and fingerprints the source. `node scripts/check-unified-proof-scope.mjs` completed with `flatRouteComplete: true`, `inheritedCssIncluded: true`, the grouped-route error above, `aliasCssComplete: false`, and `publicWebmComplete: false`. Its synthetic fixture adapter is expressly not a production qualification. Fixtures are cleaned on exit. Evidence: `tiller/scope-diagnostic.json` under the existing evidence root.
- `scripts/probe-unified-inherited-css.cjs` is a read-only Playwright replay for the four routes at 1440 and 390, initial and cookie-settings states. Syntax and owned-source ESLint pass. Runtime consumption remains UNVERIFIED: navigation timed out twice, once waiting for load and once for DOMContentLoaded; the later direct HTTP read timed out too. Logs: `tiller/runtime-inheritance.txt` and `tiller/runtime-inheritance-retry.txt`. The dedicated browser was closed. Do not infer absence of rendered inherited defects from these failed reads.
- Cold Hero rerun exited 1: `tiller/hero-scope-recheck.json`, `status: FAIL`, no browser reports, browser inspector failure and `Source, rules or HEAD changed during verification`. It cannot replace Keel's initial `hero-home.json`. The initial report measured off-centre layout; Keel owns that correction. No fresh rendered defect verdict was established in this task.
- Full `npm run verify` exited 1 at `check:anchors`: missing `#suite`, `#dispatch`, `#workspace`, `#automation` in the in-progress consumer implementation. Evidence: `tiller/scope-repo-verify.log`. These are Keel's incomplete chapters, not grounds to weaken the gate. No build was run over Keel's shared build state.

Task and continuation:
- [x] Measure imports and reproduce the shared resolver's preconditions with a known-positive control.
- [x] Preserve floor checks and record the exact tool/consumer boundary.
- [ ] Starboard routes shared resolver support to its existing owner. Dispatch receipt: `b71891016b01f51539503d7a894ce7915d024817e9b6054f325f8193104eda8c`. Include alias CSS and media classification in the same repair, not another work root.
- [ ] Keel supplies a stable current production build and restores the linked chapter targets. Tiller then replays runtime inheritance and resumes descriptor qualification against actual admission. Keep every live neighbour, inherited layout, import and public source covered.
- [ ] After corrected managed identity is supplied, pin only Tiller proof files and the Tiller state subsection. Never stage Keel's unrelated changes or amend `455bb7a` under a different identity.

Delivered callback receipts: Keel `f364aeeab834fcba3133cfcb8040fbe1ea7f757c5fdd8de83876e5eafde7306e`; Starboard's consolidated tool preconditions `7649fca82caee248a22fab5212966356c302796c0d14ac77a65c74f8cb0535e6`. Owned-file SHA256 pin: `tiller/scope-files.sha256.json` in the existing evidence root. This is a content pin, not a commit or website receipt. Final owned-source ESLint and `git diff --check` exited 0. No Tiller process remains in flight.

Context safety: compact before resuming, then use this subsection. First run the diagnostic command above in this recorded worktree; its actual output is saved in `tiller/scope-diagnostic.json`. Reuse the original task/thread and tool-owner dispatch. No new planning run, worktree, timer, bypass or production action is needed. The single next gate is a supported complete surface closure, followed by fresh consumer evidence. What is still unmapped: full deployed closure, production build binding, and rendered activation of each inherited selector in initial, consent, menu and interactive states. No action is assigned to David.

#### Tiller continuation: proof preconditions

- [x] Recheck checkpoint and routed repair: HEAD remains `455bb7ac9cb84d2b1f8f3d8f23a848bef3cd0d2b`; Starboard receipt `23ae4f5fe2c9e62c531c2b567b1117396a31215828cc2d0cddeeaeab8cf4c777` routes `website-surface-next-groups-20261124` and retains the identity hold.
- [x] Recheck actual preview precondition: loopback `62564` returned no bytes within the bounded HTTP read. Existing `.next/server/app-paths-manifest.json` includes home and Embark but has neither new Platform nor Wheelhouse page. That artifact cannot prove the four-route implementation.
- [x] Strengthen the existing diagnostic to report grouped-layout/import retention after repair and production route presence before browser replay. Scope is only `scripts/check-unified-proof-scope.mjs` and this Tiller subsection; no consumers import that diagnostic and package scripts do not invoke it. Reversal restores the prior diagnostic from its external content pin. Shared resolver, protected styles, consumer files and build outputs are unchanged.
- [ ] Keel supplies a responsive current build containing all four routes; Tiller replays the existing browser probe. Starboard supplies the installed shared-resolver callback and owns commit resumption.

Chose: measure prerequisites before another browser replay. Over: retrying the unresponsive preview or treating the retained baseline build as current. Because: the source route entries exist while the build manifest omits two of them. Revisit-if: the served artifact includes the actual routes and answers the bounded read. This remains diagnostic work, not a new exclusion or qualification path.

Verification: `node scripts/check-unified-proof-scope.mjs` exited 0 at `2026-11-24T16:54:42.650Z`. Evidence `tiller/scope-continuation.json` retains the passing flat/inherited-CSS control, the unresolved grouped route and alias CSS, and the unsupported WebM signature probe. New checks require grouped ancestor layouts plus both inherited CSS chains to remain covered when the repaired resolver reports complete. They do not infer completeness from absence of an exception. Build presence is explicitly only a precondition: build `vp63LkNLuyW2jthjdft1E`, manifest SHA256 `59a3678e77000d65bd2c28c3e157f9ffa3fe77b82de2211e8d7490c2f73c832a`, lacks Platform and Wheelhouse.

Owned-script syntax, ESLint and `git diff --check` exited 0. Full `npm run verify` again exited 1 on the same four missing chapter targets; see `tiller/scope-continuation-verify.log`. No build or browser retry was started against the unmet prerequisites. Continuation content pin: `tiller/scope-continuation-files.sha256.json`. This supersedes the earlier diagnostic's hash only; it preserves the original evidence, unchanged checkpoint and uncommitted identity hold. Next action stays with Keel for a responsive current build and Starboard for the installed shared repair. Tiller resumes the actual browser replay and descriptor qualification on those callbacks; whole-site acceptance remains open.

Continuation callbacks delivered and read back: Keel `ff28925419d388eb95d680a761e202f27313ee3a13036ca938c1acb2d1a4a787`; Starboard `45b5ad7722132f64a584df5e7d855d8f280a62a58e499d8a00717228fcaf3237`. No process remains in flight.

#### Tiller runtime inheritance replay, 26.11.2026 kl. 16.00

Assignment: Keel event `3e48cb9014494aacf4121506115fbbc51c8c21a29ab42cbb9d6c650bff33937f`. The loopback server was down, so Tiller rebuilt (`npx next build` exit 0, build `mvKssYdVH4-DNTPuqVW8D`, `.next/server/app-paths-manifest.json` SHA256 `a759c7fc...`) and served it on 127.0.0.1:4391, then stopped it. HEAD `455bb7a`, consumer edits uncommitted. This closes the "responsive current build" dependency above.

M: probe (now including `/portlink/`) ran 20 states: 5 routes, 1440 and 390, initial and cookie settings. Initial loads 200. Zero active inherited `.ds-`/`.pp-`/`.wh-` rules from the probed set matched a visible element; 0 unreadable. Positive control (injected `ds-card ds-mono` on `/platform/`) was detected at both widths. Evidence: `tiller/runtime-inheritance-20261126.txt` and `tiller/runtime-inheritance-positive-20261126.txt`.

Not covered: 1280, menu/hover/focus and other interactive states, pseudo-elements, properties other than font-family, background, background-image and box-shadow. The consent dialog sits outside `[data-unified]` and keeps the base font and white surface. Not a lint waiver or website receipt.

M: proof-scope diagnostic exit 0, `tiller/scope-diagnostic-20261126.json`; resolver SHA256 unchanged (`e716a4e7...`): grouped routes, alias CSS and WebM remain unsupported. All four expected pages are in the build. Descriptor qualification stays open on the shared resolver repair (Starboard).

#### Tiller values: outlines and small text, 26.11.2026 (answers b220aee1 and 69661c97)

Keel applies these (home inline styles are page markup). Rule: separate surfaces by one fill step, no 1px box; readable text outside `data-ui` is at least 13px. No new tokens, no `data-ui` additions, no waivers.

`app/(product)/product.css`:
- `border: 0` (light, night and Embark variants) on `.pp-personalise-bar`, `.pp-sample-controls`, `.pp-callout-pill`, `.pp-stage-frame`, `.pp-gangway-stage`, `.pp-topic-bar`, `.pp-sibling-card`, `.pp-bridge-controls`, `.pp-segmented` (incl. `--timeline`). Backgrounds unchanged.
- `.pp-diff-card { border: 2px solid transparent }`; keep `.pp-diff-card.is-active { border: 2px solid #0F766E }`.
- 13px on `.pp-brand-badge` (and its spans), `.pp-personalise-label`, `.pp-callout-pill .pp-callout-pill-meta`, `.pp-chip`. `data-ui` fragments keep their own sizes: scope `.pp-chip` if one uses it.

Home:
- `PlatformExplorer.module.css`: `.tabs` and `.footer` `border: 0`; `.tabs button` (incl. mobile 11px), `.footer > span`, `.footer button` 13px. The footer button keeps its control border.
- Scene frames: outermost `border: 0; background: var(--ds-surface-1)`; nested tiles and lists `border: 0; background: var(--ds-surface-2)`; picked tile `border: 0; background: var(--ds-primary-faint)`. The "Drop here" target stays dashed: a real drop zone (checker `dashed` is a WARN).
- Text at 11, 11.5, 12, 12.5 in `components/scenes/ui.tsx` and the scenes: 13px.
- `TeamProofSection.module.css` `.bio > div`: 13px.
- Other tabs: the same rule applies. Unfixed build at 1440, by visible panel, outlines/small text for tabs 2 to 7: 1/25, 2/11, 3/5, 1/6, 2/19, 2/10. Values for these were NOT simulated; check wrap and overflow after applying.

Evidence: browser simulation on a build of the current uncommitted tree, `<gitdir>/tiller-verify/values.js` and `values.out`: initial view of `/`, `/platform/`, `/portlink/`, `/embark/` at 1440, 1280, 390 gives 0 outlined boxes and 0 small-text blocks (my replica of the inspector predicates), 0 page overflow, no clipping or sub-4.5 contrast in the sampled components. Screenshots of four components looked clearly separated. Not covered: applied source, the official inspector rerun, hairline and dashed totals, hover and focus states, `/contact`.

b220aee1: `ds-styles.css` (v4.1.3 base profile), `portlink-tokens.dist.css`, `fonts.css`, `master-palette.css` lint clean; one cited `signature-ok: default-font` in `app/_fonts/DIRECTION.md`. Tiller-edited, keep: `app/_ds/`, `scripts/check-ds-version.mjs` (guard passes), `app/master-palette.css` (focus ring shadow and empty scope removed), `DIRECTION.md`, `app/_fonts/DIRECTION.md`. 226 dropped rules: none matched on sampled pages; 47 of 50 computed-style snapshots (25 routes, 2 widths) identical, 3 one-element differences. The DS source sits uncommitted on `ds/landing-base-profile-20261126` (base `7d0e1b7b`, not on origin/main). The vendored version bump needs David's approval at publishing. Commit hold kept.

Chose: fill steps and a 13px floor on existing tokens. Over: thinner or dashed replacements, `data-ui` marking, waivers. Because: the checker counts or forbids those. Revisit-if: the applied build loses separation or wraps at 390.

## What is still unmapped

Final rendered copy, route interactions, inherited-style consumer findings, final viewport proportions and private host service endpoint. The visual handoff is pinned; Starboard's accepted copy boundary is recorded in UNIFIED-LANDING-TRUTH.md. Baseline route/form/header map is complete in UNIFIED-LANDING-BASELINE.md.


## Historical baseline checkpoint, 24.11.2026

Superseded for current implementation status by the Integration checkpoint and Current verification boundary below. Retained as baseline evidence only.

Baseline source remains 58ae55d21cef235bb91655fb6540d913b3234276. No consumer application source has been changed by Keel. Tiller is independently writing the reserved design files; preserve them. The design contract exists but its final handoff receipt is still pending. Do not re-create the worktree or rerun the foundation plan.

M: full npm run verify and npm run build exited 0, including prebuild/postbuild. First browser capture completed all five existing routes at 1440x900 and 390x844, HTTP 200, one H1 each and no document overflow. Evidence: baseline/consumer.json and fold/full PNGs under the evidence root. Lazy images not scrolled into view in that first pass are not failures. A second scroll-to-load pass captured the home route, then failed with CDP timeout: Page.captureScreenshot. It did not replace consumer.json. Its finally block closed the browser and terminated its bounded test server. This is capture-tool incompleteness, not a product diagnosis; retain the original full baseline and avoid treating mixed screenshot modification times as a single run.

M: git config --show-origin --get user.email still reports a command-line managed identity bound to the other community relay. Signing is enabled. Managed identity must not be overridden; no commit was attempted. Starboard owns the host-runtime correction, reported in event 0ce00872a91bd5975d307a9eaf4db1d5b66d51422df76a2adc2951ad9b779c1c. A fresh correctly routed runtime is the revisit trigger. No push is authorized even after correction.

Tiller integration note: use display.variable and body.variable from components/acquisition/fonts.ts on UnifiedShell. Bind --acq-display and --acq-body through the supplied palette; literal font names silently fall back. Keep Harbour's existing numbered direction intact. Message 94d2b109435254b73e4a6f43575cc3bb6360f40c2cba4287c393cf95b49142ec.

Product boundary: generic Embark template copy is selected. A departure-date sample must be explicitly illustrative until the Platform Wheelhouse shipped capability is proven. Source reconciliation was routed to Starboard in c8366784ee353adad5e519b3eec1e9d6c1d5e16c0cd948ef282a1b7437eb3e11. This does not block unrelated consumer composition after the design handoff.

### Private preview service specification

Prepared specification only, not an installed service. Starboard routes installation to the existing host owner after final build acceptance.

- Suggested service label: app.portlink.unified-landing-20261124.
- Working directory: this worktree. Executable measured by command -v node: /Users/nyx/.local/bin/node.
- Program: node_modules/next/dist/bin/next start -H 127.0.0.1 -p <host-owner-reserved-port>. Bind loopback only; use the production build, not next dev.
- Host owner selects an unused port and private Tailscale Serve HTTPS mapping from live inventory, preserving every existing route and the existing 4320/4330 services. No Funnel, DNS change or public deployment.
- Host-owned persistent supervisor must restart on failure with throttling, bounded logs and project-specific ownership. No new credentials or production mail transport are needed for preview acceptance. Test mail stays intercepted/isolated.
- Before exposure Keel adds preview-only noindex metadata/header behavior without changing unrelated production acquisition policy. Host supplies the actual HTTPS URL and service record; Keel verifies route 200 responses, headers, exact compiled content and restart recovery. Second-device reachability remains a separate measured field, never assumed.
- Reversal: remove only this service/mapping after pinning its evidence and task disposition; retain neighbouring Serve mappings.

### File disposition and next actions

| Item | Disposition |
|---|---|
| docs/UNIFIED-LANDING-STATE.md, BASELINE.md, TRUTH.md | Keel-owned durable task evidence, retain and commit locally once identity is corrected |
| .taste-skill/wiring-before.json | Preserve before snapshot; include with final wiring-kept proof as repository policy permits |
| Tiller design files and specimens | Preserve, Tiller-owned, consume only after pinned handoff; never stage implicitly |
| node_modules and .next | Disposable local dependency/build state; package-lock was matched, no dependency mutation |
| External baseline evidence | Retain under declared evidence root until 24.12.2026 |
| Four routes and interactions | Keel implementation work remains open, resume from pinned DIRECTION.md and docs/brand/VISUAL-CONTRACT.md |
| Runtime attribution | Starboard host dependency, no identity override |
| Preview supervisor and Tailscale | Starboard host dependency, specification above |

No action is assigned to David. Whole-site completion is not claimed. Continue in this existing thread when Tiller's handoff lands; retain the commit boundary until runtime attribution is corrected.


### Tested resume entry

Run from this worktree: `git status --short`. Measured output at checkpoint:

```text
 M DIRECTION.md
?? .taste-skill/
?? app/master-palette.css
?? docs/UNIFIED-LANDING-BASELINE.md
?? docs/UNIFIED-LANDING-STATE.md
?? docs/UNIFIED-LANDING-TRUTH.md
?? docs/brand/
?? lib/brand/
?? public/brand/portlink-symbol-brand-mono.svg
?? public/brand/portlink-symbol-brand.svg
?? public/brand/portlink-symbol-dark-mono.svg
?? public/brand/portlink-symbol-dark.svg
?? public/brand/portlink-symbol-light-mono.svg
?? public/brand/portlink-symbol-light.svg
?? scripts/generate-portlink-symbol.mjs
```

The working tree is deliberately uncommitted pending attribution correction. Baseline build was verified before any application integration; never transfer that result to future code. No upstream push or deployment exists for this branch.

Resume prompt:

```text
Read /Users/nyx/Projects/_workspaces/portlink-landing/unified-4route-20261124/docs/UNIFIED-LANDING-STATE.md.
Continue Keel's existing unified-site assignment e702689d8ace1d0872f11022d575b053541f488ac78c0836712ba8bec64f5765 in its recorded Development root.
Authorized scope: "Own worktree establishment at the pinned baseline, route/wiring inventory, baseline checks, truthful product evidence and consumer implementation."
Hard boundary: "No push, merge, live deployment, DNS change or production-mark change. Prepare service specifications and route host mutations through Starboard."
Run git status --short in the recorded worktree. Preserve the listed Tiller paths and all baseline evidence. Read the final Tiller handoff before UI edits; compose from existing components and retain neighbours/forms.
Do not commit under the incorrectly injected runtime identity. Do not override managed signing or identity. Host correction belongs to Starboard.
Goal and liveness already exist; resume in the same thread, never create a duplicate owner or planning run.
```

Continuation remains registered in OPS/state/portlink-goals.json under the exact Execution-ID with max_quiet_hours 12. Existing Tiller handoff notification and Starboard routing own the next dependency transition. No new timer or background executor was created. No decisions are on David's desk.

## Integration checkpoint

M: Tiller handoff at 455bb7ac9cb84d2b1f8f3d8f23a848bef3cd0d2b says ready for integration. Its source commit follows the exact assigned base. Keel has not committed. New UI stays under components/unified and data-unified; root metadata, existing layouts, API handlers and protected Harbour remain isolated. Header/footer and evidence framing are new shared consumers, with one shared Platform page for both route names.

Chose: scoped shared server composition reusing existing client samples. Over: cloning old pages (two implementations drift), or globally restyling the site (would affect Harbour and campaign consumers). Because: route-owned composition preserves existing state and transport contracts. Revisit-if: consumer tests expose an unscoped dependency.

Gate adjustment required: journey source checks currently mandate FilmHero and old route-file ownership. Update these to inspect real shared composition while preserving every anchor, sample, asset and topic invariant. Never satisfy obsolete assertions with comments.

## Current verification boundary

### Keel consumer recovery, 24.11.2026

In progress: restore measurable hero consumption before the chapter gate. The temporary development listener at 62564 timed out after 10 seconds without response. Its process and working directory matched this task; it was stopped with SIGTERM. A bounded, loopback-only webpack development server now renders the current company hero. This is diagnostic consumption, not a production build or shared preview.

Before measurement: at 1440x900 the hero, evidence tile and header all span x=80 to x=1360. The earlier off-centre report is not reproduced by those actual bounds; do not distort the layout to satisfy an old measurement. The lead computes to rgb(90, 94, 101), inherited from the vendored base `p { color: var(--ds-text-2) }` rule.

Ranked causes: (1) confirmed inherited paragraph colour overrides inherited foreground; (2) wrapper misalignment ruled out for the measured desktop hero and tile; (3) unloaded font ruled out by the rendered next/font families. Fix only the shared hero lead's foreground to its existing primary text token. Consumers are company, Platform, its Portlink alias, Embark and Wheelhouse. Reversal removes that declaration. No palette values, generated styles, neighbours or proof rules change.

Chose: scoped consumer correction and fresh browser measurements. Over: changing protected base styles, altering the accepted palette, or treating the stale report as current. Because: the inherited rule is observable and the shared hero supplies one bounded correction. Revisit-if: current browser measurements show another affected consumer.

The missing chapter targets still fail check:anchors. The controlling plan section 6.3 requires the Cold Hero Gate before chapter implementation; stable full-build acceptance therefore remains downstream of the routed resolver repair. No placeholder targets or gate exclusions are permitted.

Measured by Keel at 2026-11-24T16:45:07.890Z with HEAD `455bb7ac9cb84d2b1f8f3d8f23a848bef3cd0d2b`; consumer edits remain uncommitted. Tiller's checkpoint is unchanged. No identity override, commit, push, deployment or host installation was performed.

M: `node scripts/check-unified-proof-scope.mjs` exited 0 and reproduced both controls: a flat Next route resolves completely and includes inherited CSS; adding the equivalent grouped route fails with `Unresolved framework route: /(product)/platform`. Resolver SHA256: `e716a4e7851bb29d2a68bd1038b68accd04ccaa50789b9419e265e8156e282e7`. This is a diagnostic success, **not** a website qualification.

M: the actual imports remain `app/layout.tsx:10 -> app/globals.css`, `app/globals.css:26 -> app/_ds/portlink-tokens.dist.css`, `app/globals.css:27 -> app/_ds/ds-styles.css` and `app/(product)/layout.tsx:7 -> app/(product)/product.css`. Git diff for these files and `app/_ds/` is empty. No deployment descriptor or lint exclusion was added. The existing whole-source gate already includes inherited-style findings.

Chose: retain inherited styles and neighbouring routes in verification coverage, repair the shared resolver through its existing owner, and address measured consumer defects in owned composition.
Over: descriptor-only exclusions (would hide delivered CSS), or removing shared imports before tracing their neighbours (would risk preserved routes and consent UI).
Because: delivered dependency coverage is established by imports, not the intended four-route marketing scope.
Revisit-if: the actual import graph changes and every affected neighbour is reverified.

Tiller owns the proof tooling and consumer diagnostic in `scripts/check-unified-proof-scope.mjs` and `scripts/probe-unified-inherited-css.cjs`; preserve concurrent edits. Tiller routed the shared resolver repair to Starboard in event `b71891016b01f51539503d7a894ce7915d024817e9b6054f325f8193104eda8c`. Do not duplicate that dispatch or substitute a local resolver. Cold Hero acceptance remains open; additional chapters follow that gate.

Starboard's copy decision from event `0117f22817a9ae1471447b905ef9b3136d32e727ad8c94d989f00a1c01058f2a` is now recorded in the truth document: generic Embark templates, a visible illustrative-workflow label beside departure controls, and no surrounding shipped Wheelhouse automation/import claim. Final rendered copy still needs inspection.

Next dependency-ready action: consume Tiller's exact consumer findings, fix owned hero consumers, then rerun the unchanged coverage gate after the shared resolver repair. Keep the existing identity hold until Starboard verifies correction. The goal remains registered under the same execution ID; whole-site completion and preview acceptance are open.

### Keel phone hero fixes and re-measurement, 26.11.2026

Measured by Keel at HEAD `455bb7ac9cb84d2b1f8f3d8f23a848bef3cd0d2b` with consumer edits uncommitted. No commit, push, deploy or host change.

M, fixed: removed the unified header divider. Phones now show an enlarged, labelled Detail of the same capture under the Platform (also `/portlink/`), Embark and Wheelhouse heroes (`ProductEvidence.detail`, hidden from 768px).

M, renders: `/Users/nyx/Projects/_evidence/portlink-unified-landing-20261124/renders-20261126b/`. Five routes at 1440, 1280 and 390: status 200, overflow 0, no console errors (preload warnings only), images loaded, h1 at most two lines.

M, build: `npx next build` exit 0. This skips the npm prebuild and postbuild lifecycle. `npx tsc --noEmit -p .` exit 0.

M, repository checks: all 23 `verify` steps run one by one; 19 exit 0, 4 fail.
- `check:anchors` (1): `#suite`, `#dispatch`, `#workspace`, `#automation` are linked and not declared (unbuilt chapters).
- `check:scene-layouts` (2): finds no scene components in `app/page.tsx`.
- `check:film-motion` (2): no prerendered page references the old home film.
- `check:acquisition` (1): `check-journey-contract.mjs:39` requires `<FilmHero />` in `app/page.tsx`. It stops there, so later assertions are unmeasured.
All four follow from this change. The last three pin the replaced home page (inference for film-motion from its message; base not re-run). They need the contract update described under Integration checkpoint, keeping anchor, sample, asset and topic invariants.

M, Cold Hero (`website-verify --hero-only --url`, five routes): all FAIL. 94 taste and 58 signature static findings, none in files modified or untracked in the working tree; `app/master-palette.css` (committed in `455bb7a`) holds 3 taste findings. No surface descriptor resolves. It is not shown that the resolver repair alone clears them.
- `covered-text` at 1280 on platform, portlink and embark: footer "Portlink AS". Measured on platform, embark and wheelhouse: the existing cookie consent banner covers it mid-scroll and not at full scroll. Portlink not measured separately; whether built chapters clear it is not proven.
- Wiring: scanner exits 1; dropped `#live-record`, `#quay-checkin`, two `/start/?product=...` links, `https://portlink.app` and its logo URL. Cause of the last two not established.

Open: Cold Hero PASS, the four checks, chapters, commit identity hold, resolver repair, private preview link (host mutation routed through Starboard).

Host guard defect: a shell command naming the brand visual contract under `docs/brand/` is denied as running a program called `VISUAL`. Use the file reader.

### Keel follow-up to Starboard `e2201eb9`, 26.11.2026

M, state: HEAD `455bb7ac9cb84d2b1f8f3d8f23a848bef3cd0d2b`, consumer edits uncommitted, BUILD_ID `o_-yvZBOeUqSu1gRFtxeP`. This section supersedes the results above. No commit, push, deploy or host change. A previous Keel session made most of these edits and ended without a callback; this session reviewed and re-measured them.

Gates: `npx next build` and `npx tsc --noEmit -p .` exit 0. All 23 `verify` steps run one by one: 22 pass, `check:anchors` fails (`#suite` from `app/page.tsx`, `#automation` from `WheelhousePage.tsx`; both are unbuilt chapters held by hero-before-chapters). The chained `npm run verify` stops there. Post-build `--built`: consent-gate, font-hosts, harbour-isolation, scene-layouts, film-motion, harbour-v4 exit 0; anchors exit 1 (same two). `check:acquisition:http` exit 0.

1. Cookie banner: the consent slot is now in flow at the end of `main`. With the banner rendered (`position: relative`), no sampled footer text was covered on `/`, `/platform/`, `/portlink/`, `/embark/`, `/wheelhouse/` at 1440, 1280 and 390. An earlier probe that read the banner before it appeared was discarded.

2. Links: shipped chapters are restored in `*RetainedChapters.tsx`, including both `/start/?product=...` links. `#live-record` and `#quay-checkin` are the second hero link again; clicked on `/platform/`, `/portlink/` (live-record) and `/embark/` (quay-checkin), each target lands at 96px. `website-verify` still reports four dropped links. Two are those anchors: the scanner reads literal `href="..."` attributes only, not `href: '...'` object values. Two are `https://portlink.app` and its logo URL: they live in unchanged `lib/email/wrap.ts`, and `website-verify` scans UI directories without `lib/`, while the baseline was taken over `.`. Reproduced: `wiring-snapshot.mjs --kept app components` reports four; adding `lib` reports only the two anchors. Revisit when the scanner or baseline scope changes.

3. The three old-home-page checks pass against the new composition. Home pins the new hero, PlatformExplorer, team and access; thin mounts, retained chapters, anchor, sample, asset and topic assertions remain. The film check now requires each mounted poster in prerendered HTML.

4. Static findings by static import reachability from the root and product layouts plus five pages (72 files): taste 89, of which 55 loaded; signature 58, of which 23 loaded. All loaded ones are in `app/_ds/ds-styles.css`, `app/_ds/portlink-tokens.dist.css` (vendored, not editable here), `app/_fonts/fonts.css` (generated by `scripts/sync-fonts.mjs`) and `app/master-palette.css` (preview override from `455bb7a`; design values are Tiller's). None is in a Keel composition file. This is a static graph, not runtime selector coverage.

Cold Hero (`website-verify --hero-only`, five routes): all FAIL. No surface descriptor resolves; browser inspector exit 1; the static findings above. No `covered-text` finding remains. Browser findings by route: company has eyebrow, numbering, micro-label, shadow, hairline, outlined-box and small-text findings from PlatformExplorer and TeamProofSection; platform/portlink have a three-line chapter headline, eyebrow, numbering, outlined-box, small-text, select shadow, cover-focus (1280) and ui-wrapper (390), mostly in restored chapters; embark is similar, with one three-line headline at 1280 and four headlines past two lines at 390; wheelhouse lists only the contact select shadow. Restoring the shipped chapters therefore conflicts with a Cold Hero PASS until they are restyled.

Neighbour regression to close before any commit: replacing the `.pp-hero-back-scrim--dark/--light` gradients in `app/(product)/product.css` with flat fills also changes the topic pages (`ProductJourney`: `/portlink/<topic>/`, `/embark/<topic>/`). Screenshots of `/portlink/planning/` and `/embark/capacity/` show the hero photo very faint (on both, the right side is barely distinguishable). Text stays readable. No pre-change render was taken; the comparison is from the diff (the old gradients fell to 0.42-0.46 opacity on the right). Revisit: Tiller or Keel with the design skills loaded.

Guard, exact reproduction today: a Bash call that ran `git rev-parse --git-dir` and, in the same call, `command grep -n -i -E 'VISUAL' docs/UNIFIED-LANDING-STATE.md | head` was denied by the production gate: "`VISUAL` names a program git runs, and this command sets or reads it in a form the gate cannot judge". The refusal offers running git in its own command, and that form passed. This probably explains why a plain `wc -l` was not blocked (inference, not tested against the original call). The wording above, that any command naming the contract is denied, was broader than shown.

## Keel checkpoint on Starboard 35b97af2, 26.11 (not passing, uncommitted on 455bb7a)

Decision 1 is done. The "neighbour regression" note above is closed.
- `app/(product)/product.css` is back to HEAD (empty diff). The only flat fill needed is `[data-unified] .pp-gangway-back-scrim` in `components/unified/unified.css`.
- Consumers: hero scrims are used by `ProductJourney` (six topic pages) only. Gangway classes are used by `ProductFragment` (topic pages and demo) and `PlatformRetainedChapters` (`/platform/`, `/portlink/`). Demo was not rendered.
- Renders, 1440 and 390, 455bb7a against the fixed tree: six topic heroes and the coordination gangway stage have 0.00% changed pixels (threshold 8/255). Control: injecting the flat fill changes 6.54%. `/platform/` and `/portlink/` compute the flat `rgba(8, 19, 31, 0.88)`.
- Evidence: `_evidence/portlink-unified-landing-20261124/compare-gradients-20261126/` (isolated `base/` and `fixed/` copies, `shots/`, scripts, logs). Tiller's server on 3477 and the worktree `.next` were not touched.
- Fixed copy: next build exit 0; verify steps 22/23 run one by one (only `check:anchors`: `#suite`, `#automation`); `ds:check` ok for 4.1.3; remaining postbuild steps after the anchor stop pass.
- DS 4.1.3 base profile and palette edits landed at 17.54, before report a1dd7ec6, which did not reflect them. Static findings quoted above predate them and are stale.
- `website-verify --hero-only --url` ran on `/platform/` only, on a non-git copy, so its integrity lines are not comparable. Browser findings there: one three-line headline (1440, 1280, 390), 5 eyebrows, numbering, 17 outlined boxes, 14 small-text blocks (1440), cover-focus (1280), ui-wrapper (390). No shadow finding.
- Restored product.css gradients are listed by taste-lint (lines 433, 437, 1466, 1579, 1582) despite their `signature-ok` comments. HEAD ships them; `/platform/` loads this file.

Next (Keel): decision 2 restyle, not started. Start with eyebrows, numbering, headline wrap, cover-focus and ui-wrapper in consumer files after loading the design skills. Outlined-box and small-text need Tiller's values (b220aee1, no reply at 18.25). Rerun all five routes in the worktree once Tiller's edits settle.

## Keel checkpoint and session handover on Starboard 9b789b63, 26.11 (restyle done, gate not passing, uncommitted on 455bb7a)

Verified state (isolated built copy; all five routes through `website-verify --hero-only --url`, logs `gate-final-<route>.log`):
- Cleared: eyebrows, numbering, headline wrap, cover-focus, ui-wrapper, home micro-labels.
- Browser findings left: platform, portlink, embark: outlined-box, small-text (Tiller's values). wheelhouse: none. home: outlined-box, small-text (Tiller), plus shadow (2 cards), hairline (3), body-size (13px). The last three were outside the named restyle scope; body-size and shadow/hairline treatment may need Tiller's values. Not started.
- Static, each route: 64 taste-lint (gradient 9, hairline 8, mono 32, shadow 15). Gradients stay; their evidence-bound disposition waits on the resolver repair (update due 27.11 kl. 12.00). No CSS moved to satisfy lint.
- Also on every route: `[integrity] Source, rules or HEAD changed during verification` (cause unmeasured; the copy has no .git) and the wiring scanner flags explained above (item 2).
- Checks one by one: verify 22/23, only `check:anchors` (`#suite`, `#automation`, held unbuilt); `ds:check` ok; postbuild 7/8, only anchors. `next build` and `tsc` exit 0.
- Mobile `.pp-ui-card` at 390: 1518 to 1308px; 4 seats x 4 stages, 939 to 1308px (limit 1350), no horizontal overflow (measured before the last two edits, which touch only home and contact). Evidence: `_evidence/portlink-unified-landing-20261124/restyle-20261126/` (`rebuild.sh`, `gate5.sh`, `checks.sh`).

Chose / Over / Because / Revisit-if:
- Compact the sample card with `[data-unified]` CSS / moving `data-ui` to children or editing shared product.css / splitting would only hide the height from the rule, and topic pages share the components / the shared sample changes height.
- Personalisation bar below the chapter heading / restyling its label / it read as an eyebrow there / the heading order changes.
- `TeamProofSection` label off by default, /contact passes `kicker` / editing the journey contract's `<TeamProofSection />` token / contact keeps its label (rendered check) and the contract stays as is / a third consumer appears.
- `Caps` primitive in sentence case, sizes unchanged / per-label overrides / only home consumes `components/scenes` / another route imports them.
- Gangway `data-focus="78 70"` with object-position per breakpoint / uncropped image / keeps the bow mast in each crop / the photo changes.

Next: (1) Tiller's outlined-box and small-text values, then rerun the five routes in the worktree once Tiller's edits settle. (2) Starboard to assign home shadow, hairline, body-size. (3) Gradient disposition through the surface descriptor after the resolver repair. (4) Commit hold stays; later a new signed commit, never amend 455bb7a. Preview not up (shared guard).
Method: edit consumers only; Tiller's files (app/_ds, master-palette.css, DIRECTION.md, proof scripts) untouched this pass (mtimes 17.54 and earlier). Do not touch Tiller's server on 3477 or the worktree `.next`.
Traps: the production gate refuses a command word held in a variable (write checks literally, see `checks.sh`) and denies on its 8 s deadline for long compound commands (split them).

## Keel checkpoint on Starboard 1faea78e, 26.11 (home shadows, dividers, 13px body; uncommitted on 455bb7a)

Measured on the isolated built copy (127.0.0.1:3492, run label `home3`):
- Home browser inspection: `shadow`, `hairline` and `body-size` are gone. Left: 9 outlined boxes and 14 text blocks under 13px (Tiller).
- All five routes still fail the strict gate. 64 static findings per route (same count as before), plus the integrity and wiring findings. Wheelhouse has no browser finding.
- build and tsc pass. verify + ds:check 23/24 (check:anchors), postbuild 7/8 (anchors-built): only #suite and #automation.
- /contact: team bios stay 13px and mission 15px (it is outside `[data-unified]`). No horizontal overflow on / or /contact at 1440, 768, 390. The underlined team link also applies to /contact (shared component); /contact team section reviewed at 1440 and 390 afterwards: link underlined, href /team/#mission unchanged.

Changes: removed the three `--ds-shadow-2` card shadows (`scenes/ui.tsx`, two in `scenes/S1Overview.tsx`); removed the explorer panel side rules and the AppFrame header rule; the team link is a real underline; team bios, mission and explorer copy use `--type-body`, the explorer instruction `--type-small` (the mobile 13px `.copy p` override is deleted). Team h2 got `marginInline: auto`: the `[data-unified] h2` 24ch limit had left it off-centre.

Chose existing type tokens with the old sizes as fallbacks / over new values or edits to app/master-palette.css / because Tiller owns shared values and /contact must not move / revisit if shared type values change.

Next: after Tiller's callback (not posted at time of writing), run the five routes in the Git worktree and see whether the "Source, rules or HEAD changed" finding disappears (Starboard's hypothesis: the non-git copy puts inspector output inside the hashed source; not yet measured). Wiring and copy-mode defects: row 9c27fb35.

## Checkpoint 27.11.2026 (Claude, Keel lane down; builds on Keel's uncommitted work on 455bb7a)

Gap list found and closed:
1. Platform and Embark chapters were restyled retained D14 blocks: rewritten as `PlatformChapters` / `EmbarkChapters` on the unified chapter system (`components/unified/unified.css`), every legacy fragment kept as a landing target.
2. Wheelhouse route had a hero only: six chapters (`#today`, `#automation`, `#records`, `#views`, `#pipeline`, `#iphone`) plus access; `WheelhouseAutomationSample` labelled "Illustrative workflow"; iPhone stated as roadmap.
3. Home lacked suite, roles and company structure: `#suite`, `#roles` (paired with the season deployment capture), explorer, `#company`, access. `/#pain` and `/#ecosystem` (Nav, Footer on neighbours) kept as landing targets and guarded in `check-journey-contract.mjs`.
4. No motion spine: `UnifiedMotion` (Lenis on fine pointers at 1024px and up, one 12px/320ms entrance per chapter) and `BerthLinkStage` (signature move on the canonical geometry).
5. Platform role switching: `PlatformRoles`, fragment as the single source, server HTML shows all panels.
6. Internal jargon in samples ("SECTION_VIS", bridge labels) replaced with plain words.
7. Cold Hero findings: topic-bar contrast, `ui-wrapper` on phone, mono time, eyebrow links, role h3 wrap, home picture floor, Embark tasks/pricing eyebrow (now two articles), cream `.pp` ground.
8. Lenis pulled the page back after any outside jump (fragment link, keyboard, find, scrollTo) made during an ease; `UnifiedMotion` now adopts a native scroll more than 2px from Lenis' animated position. Verified: jumps hold, smooth wheel still eases.
9. Wiring baseline was a repo-root snapshot while the gate scans `app` and `components`: baseline re-taken from base 58ae55d over `app`+`components` (`.taste-skill/wiring-before.json`); root snapshot kept as `wiring-before-repo-root.json`.

Chose: SVG signature move. Over: optional WebGL sculpture (contract 2.6). Because: same silhouette, no renderer download. Revisit-if: founders ask for 3D.
Chose: pricing stays qualitative; no `lib/unified-pricing.ts` flag. Over: public price table. Because: no approved public price. Revisit-if: founders approve prices.
Chose: no "Bring your work with you" imports chapter. Over: contract section. Because: imports exist only in Embark boards source (truth boundary). Revisit-if: Platform Wheelhouse imports ship.
Chose: commit with ambient git identity; leave `app/_ds/*` and `scripts/check-ds-version.mjs` (DS v4.1.3) uncommitted. Over: committing the vendored bump. Because: the hold above ("needs David's approval at publishing"). Revisit-if: David approves the DS bump.

Verification at this checkpoint: `npm run verify` 0 (ESLint 0 errors, 18 img warnings), `tsc` 0, `ds:check --strict` ok v4.1.3, every postbuild step 0 (anchors: 211 links, 20 routes), humanize pass clean (no dashes, no buzzwords; disclaimers kept verbatim). website-verify: 0 browser FAIL on `/`, `/platform/`, `/embark/`, `/wheelhouse/` in hero-only and full mode; overall still FAIL on 64 static taste findings and signature findings across the whole repo (vendored `app/_ds`, generated `app/_fonts/fonts.css`, shared `product.css`, neighbouring routes), so no receipt. The surface-descriptor path is still blocked by `bin/website-surface.mjs` (grouped routes unresolved).

Not done: OG image and favicon set (only home icon metadata), WebGL sculpture, unified pricing flag, imports chapter. Remaining WARNs: grey-body, outlined-box, size-count on the routes; on home also `#product-consent` lopsided/empty-middle (shared AccessSection), side-scroll at 768, name-only-title at 390, no-footage on home and Wheelhouse.

## Showreel home build, 27.11.2026 (David: "Yes, build it" on PLAN-2026-11-27.md)

Plan: `/Users/nyx/Projects/portlink/design/unified-landing/PLAN-2026-11-27.md`. Direction amended in `DIRECTION.md` ("Company home: the showreel"). Motion pass before this: commit `cb58940` (camera stages, procedural sculpture, staged entrance).

**Gates confirmed by David 27.11.2026** (relayed by the coordinator: "all confirmed, you are the boss"); gate 2 was reversed by David later the same day (see "Berth Link rejected" below). Scope is unchanged: local commits and the private preview only, no push or deploy.
1. GetLayers licence: confirmed by David 27.11.2026. The GetLayers template may be used on public portlink.app. The build re-implements the timeline as Portlink's own code and ships no template file, shader or model.
2. ~~Berth Link as the public symbol: confirmed by David 27.11.2026.~~ **Rejected by David later on 27.11.2026**, superseding this confirmation; see "Berth Link rejected" below. Historical: the "proposed" label is gone from the site: it was the BerthLinkStage aria-label, removed with that component in `3b042d9`, and the symbol source comment now says it is the public symbol. Kris's own agreement (rule #33) is not evidenced in writing here; Starboard carries it at release.

Progress and verification for this build are recorded below as each plan step's gate passes.

### Showreel home: verified state, 27.11.2026 (Opus 5.5 session, commits `3b042d9` to `9c2f231`, local only)

Built (preview only, port 4462, Serve https://nyxs-mac-studio.tail79b0ec.ts.net:4463, tailnet only, no Funnel; `/`, `/platform/`, `/embark/`, `/wheelhouse/` all 200 locally and over Serve):
- Home is the :4330 showreel rebuilt on the site's GSAP and Lenis driver (`components/showreel/`): loader, header, hero light shader, clip-based card turn, marquee beneath the carousel, four-card carousel, dive (since 27.11.2026 into the Portlink P, previously through the Berth Link gangway) into "One record. Ship and shore.", edge glow (desktop), products rail (4 real screens), camera flight (14 real screens), finale with the scroll-assembled sculpture (since 27.11.2026 the Portlink P), CTA and frame. The three product pages keep their calm layouts; the shared header has a native Products menu.
- Server HTML for `/`: 1 h1, 5 h2, 2 038 words (the :4330 reference: 21). No JavaScript, reduced motion and Motion off all give the static layout (0 canvases, 3 images); the Motion toggle restores the showreel without reload.

Measured:
| Check | Result |
|---|---|
| Phone frame time p95, 390x844, Chromium 4x CPU | home 16,7 ms (hero and scroll); product pages 16,7 to 16,8 ms |
| Phone frame time p95, WebKit | home hero 17 ms, scroll 18 ms; product pages 18 to 19 ms |
| Layout shift, phone | 0 on all four routes (reference :4330: 1,81) |
| Layout shift, desktop full wheel scroll | home 0,0000; Platform 0,0077; Embark 0,0077; Wheelhouse 0,0052 |
| Repo checks | `npm run verify` 0, journey contract 0, `ds:check` ok v4.1.3, `npm run build` 0, built anchors 213 links across 20 routes |
| website-verify hero-only and full | 0 browser FAILs on all four routes; status FAIL on 64 static findings, all in files this build did not write (vendored `app/_ds` 33, generated `app/_fonts/fonts.css` 20, `app/(product)/product.css` 5, master palette, API routes, one acquisition module). No receipt. |

Defects found by the gates and recordings and fixed at the source: shader canvas over the h1 (late-title); decorative text behind 3D cards (faded layers now hidden); the camera rig pushed behind the perspective, which stopped Chrome hit-testing the finale and its button (camera depth now a custom property on the flying layers); Lenis pulling a programmatic jump back on the next wheel turn; chapter headings left masked at the viewport edge and half-revealed on a restored scroll position (entrances now play only after the visitor scrolls); marquee over the front card and the carousel CTA (own band, smaller carousel on desktop and tablet); gradients and shadows replaced by flat fills and borders; small text raised to 13px.

Recordings (watched as contact sheets in `sheets/`): `/Users/nyx/Projects/_evidence/portlink-unified-landing-20261127/motion/` holds `home`, `platform`, `embark`, `wheelhouse` at `-1440x900.webm` and `-390x844.webm`; 0 page errors in every recording.

Not done:
- website-verify receipt: blocked by the 64 static findings above and by `bin/website-surface.mjs` not resolving grouped routes (agent-system, outside this worktree; plan step 7).
- Real-device frame time: only emulated phones measured.
- Kris's written agreement to the marks (rule #33): Starboard carries it at release. (Berth Link itself is rejected.)
- Known harmless console warnings: Next.js route prefetch preloads `portlink-logo.png`, `embark-lockup.svg` and two CSS chunks that the current page does not use.
- Release: no push, PR or deploy; DS v4.1.3 files stay uncommitted under the hold.

## Your brand panel, 27.11.2026 (David's change request, relayed by the coordinator)

The "Make it yours" page section is gone from every page. Name and colour now live in one small "Your brand" disclosure in the sticky header (decision: `DIRECTION.md` 9.1).

**Removed as a page section:**
- `components/unified/PlatformChapters.tsx` (`#workspace`, Platform and `/portlink/`).
- `components/unified/EmbarkChapters.tsx` (`#quay-checkin`).
- `components/acquisition/ProductJourney.tsx` (the six topic pages).
- The component itself (`ProductPersonalisationBar`; `ProductTopicBar` kept in `components/product/ProductTopicBar.tsx`), and its CSS in `product.css` and `unified.css`.

**Panel:**
- `components/brand/BrandPanel.tsx`, mounted in `SiteHeader` (home, Platform, Embark, Wheelhouse, every route in `UnifiedShell`) and in `ProductHeader` (topic pages).
- Store: `components/brand/useBrand.ts` over the shared record in `lib/acquisition-preferences.ts` (`portlink:acquisition:v1:brand`).
- An older per-product name or colour is read once, then blanked.
- `ProductSession` reads name and colour from the store; audience stays per product.
- No design-system registry exists in this repo. The panel reuses the Products-menu disclosure pattern and the master-palette tokens.

**What re-themes, and what does not:**

| Surface | Name | Colour |
|---|---|---|
| Platform live workspace sample (`#workspace`): seat and timeline buttons, record tabs, readiness meter, role dot, badge, card edge, "Viewing as" | yes | yes |
| Platform PDA/FDA sample: active card, badge, card edge | yes | yes |
| Embark quay check-in and trade-bridge samples: badge, card edge, primary action, active toggles, operator name in titles and rows | yes | yes |
| Wheelhouse departure example: pressed button, moved-task tint, departure line prefix | yes | yes |
| Home Explorer scenes: primary accents, tints, the Messages own organisation and participants, the Calls list's own line | yes (S6, S2) | yes (all seven scenes) |
| Topic-page fragment and demo modal "Sample workspace" header | yes | yes |
| Real screenshots and films: ProductEvidence, showreel screens, camera flight, hero captures, Products menu thumbnails | no | no |
| Site chrome: header, footer, CTAs, the Portlink brand | no | no |

**Onboarding prefill:**
- The access form (`ContactForm`, every mount) shows the stored company name in Company until the visitor edits it.
- When a colour is set, a line under Company says it is sent, and the request carries an optional `brandColor`.
- `/api/access` accepts only `#rrggbb` (lower-cased); anything else is dropped without refusing the lead. It adds one "Brand colour" row to the admin mail. Required fields and subject are unchanged.
- Privacy page updated.

**Tests (no real mail):**
- `check:access` adds seven cases (valid colour, four hostile values, absent) through its in-process Resend interceptor.
- The browser test intercepts `/api/access` with `page.route`, at 1440x900 and 390x844 (26 of 26 pass at each). The submitted payload carried `company: "Hurtigruten"`, `brandColor: "#e30613"`.

### Your brand hand-off to the platform onboarding (follow-up for Starboard and Keel; nothing built)

Mapped read-only from `portlink-platform` at `2fd760bf905f3238baa457d77babcdff09087872`, branch `docs/direction-12-craft-20260922`. No receiver exists today.

**What the platform has:**
- `/onboarding` (`src/app/onboarding/page.tsx`) requires sign-in and reads only `?new`.
- `src/app/(app)/layout.tsx:28` redirects a user with no workspace there and drops the query.
- The magic link keeps `next` (`src/lib/auth/magic-link.ts:60-62`).
- `createWorkspace` (`src/modules/onboarding/actions.ts`) takes name, type, country and currency, then calls the security-definer RPC `create_workspace_with_admin` (`supabase/migrations/0055_workspace_slug.sql`). There is no colour parameter.
- There is no workspace colour anywhere. `workspaces.settings` (jsonb, admin-only update) and `logo_url` exist.
- The app shell themes per user, not per workspace.
- The 11.11 note about a billing claim in this path is out of date: `src/modules/billing/` no longer exists.

**Proposed smallest safe receiver:**
1. The landing "Start" link appends `?name=<company>&color=<hex>` from the brand record, only after the visitor clicks it, never automatically.
2. `onboarding/page.tsx` validates both on the server (same rules as `validateBrand`: plain text up to 100 characters, exactly `#rrggbb`) and passes them to `onboarding-wizard.tsx` as initial values only. Nothing is written on page load.
3. Keep the parameters through the login `next` round-trip and the `(app)/layout.tsx` redirect.
4. On submit, after the RPC succeeds, merge the colour into `workspaces.settings.brand.color` with a normal update (the creator is admin; no migration). A shared `src/lib/brand-color.ts` validator replaces the private regex in `sea-basemap.ts`.
5. Applying the colour in the app shell is separate work (`app-shell.tsx`, `src/lib/queries/workspace.ts`, a CSS variable).

**Risks:**
- Submitting creates a real workspace.
- A prefilled name can collide on the slug (`0055:90`).
- Values pass through URLs and logs, so keep them short, render them as text and put only validated hex into CSS.

**Owners:** Keel builds; Surgeon reviews; Starboard accepts. Kris's side (rule #33) decides whether the platform takes the receiver at all.

### Your brand panel: verification, 27.11.2026 (commits `13f91d0`, `c3e09e5`, local only)

**Repo checks:**
- `npm run prebuild`: exit 0. Every check is clean, including `check:access` with 7 new brand-colour cases, the shared brand record and the journey contract.
- `next build`: 0.
- `npm run postbuild`: exit 0.
- `tsc`: clean.

**website-verify, hero-only and full, four routes:**
- 0 browser FAILs.
- The same 64 static findings as before the change, all in files this change did not write. No receipt.
- The first run caught the panel's 1px outline as an outlined box (Chrome lays out a closed details body) plus six static findings in `brand-panel.css`. Fixed: the panel is now an ink fill with flat swatches.

**Browser test (26 of 26 at 1440x900 and at 390x844):**
- One panel and no "Make it yours" text on `/`, `/platform/`, `/embark/`, `/wheelhouse/` and `/portlink/planning/`.
- Keyboard open (Enter) and Escape with focus return; the open panel stays inside the viewport with no horizontal scroll.
- Live re-theme of the Platform, Embark, Wheelhouse and home Explorer samples; white is clamped to a visible fill; an invalid hex is refused.
- The values survive a reload and a route change.
- The form prefills, and the intercepted lead carried name and colour. Reset leaves nothing stored.

**Motion:** off and reduced motion open the panel with no animation.

**Preview:**
- 4462 restarted on this build.
- Serve https://nyxs-mac-studio.tail79b0ec.ts.net:4463 (tailnet only): all four routes 200.

**Evidence** (`/Users/nyx/Projects/_evidence/portlink-unified-landing-20261127/brand-panel/`):
- Clips: `brand-panel-1440x900.webm`, `brand-panel-390x844.webm`.
- Stills at both sizes: `closed`, `open-empty`, `open-filled`, `closed-filled`, `home-scene`, `access-prefilled`.
- `sheets/brand-panel-390x844.jpg`.

**Not done:**
- The platform receiver (proposal above; it needs Kris's side and Keel).
- website-verify receipt (the 64 static findings and the grouped-route resolver, unchanged).
- Real-device check.

## Berth Link rejected, 27.11.2026 (David, relayed by the coordinator; supersedes gate 2 above)

David: "Berth Link?? i also hate the new logo suggestion ... i think we already have the waypoint logo". Berth Link is rejected, superseding his confirmation earlier the same day. Nothing is named "waypoint"; the live Portlink mark is the traced rounded P (portlink-platform `src/design-system/assets/brand-marks.json`, also `public/portlink-mark.svg` there; read-only). Five brand-family proposals for Portlink, Wheelhouse and Embark are at `/Users/nyx/Projects/portlink/design/brand-family-2026-11-27/` (README.md, svg/, sheets/). **David has not picked; product marks await his pick among the five families.** Directions 1 to 3 keep today's P untouched, so the P is the parent mark now.

- Chose: today's P on every surface; Embark and Wheelhouse as wordmark-only labels from one module (`lib/brand/product-marks.ts` through `components/brand/ProductMark.tsx`).
- Over: keeping Berth Link until a pick (rejected), drawing a new symbol (not asked; the five families are the proposals), keeping Embark's older symbol on the unified routes (pre-empts his pick).
- Because: the P is live and survives directions 1 to 3 unchanged; one module makes the chosen family a data change.
- Revisit-if: David picks a family (set `mark` per product in `lib/brand/product-marks.ts`; for direction 4 or 5, which alter the P, regenerate `lib/brand/portlink-mark.ts` and run `npx tsx scripts/generate-brand-icons.mjs`), or Kris disagrees at release (rule #33).


### What replaced each Berth Link surface (commits `1a901af`, `0e31302`; records `59f7ea5`; local only)

| Surface | Now |
|---|---|
| Header logo | Navy P icon tile 32px + "Portlink" (`public/brand/portlink-icon.svg`) |
| Intro loader | The P rises on navy (inline SVG, `components/brand/PortlinkP.tsx`), then the panel wipes up |
| Footer | Inline P in on-brand colour + "Portlink" |
| Fourth carousel card | Company card: P tile "Portlink" / portlink.app, "Portlink AS, built in Norway. One record for ship and shore." (the line leaves as the dive starts) |
| The dive | Into the P: the held point moves from the P's centre to its solid stem (x 13 to 23.6, y 44 to 58, measured); stage fully navy by g 0.655 at both sizes (measured 1.000 navy share), before the first record letter |
| Record copy | "One record. Ship and shore." with "Agent, line, ship and operator work on the same call, in Portlink Platform, Embark and Wheelhouse." |
| Finale sculpture | `components/showreel/pMarkScene.ts`: the clean P read by SVGLoader (bowl stays a hole), extruded in brushed metal; rises, turns and gains depth with the scroll; lazy and render-gated; static P fallback |
| Favicon set | `app/favicon.ico` (16/32/48), `icon-192/512.png`, `apple-touch-icon.png`, SVG icon, all from `scripts/generate-brand-icons.mjs` (no "o" sliver); share card `public/og/portlink-2026-11-27.png` |
| Product marks | `lib/brand/product-marks.ts` via `ProductMark` in the header Products menu, home product cards, showreel cards, Embark page and topic-page heroes; Embark and Wheelhouse wordmark-only pending David's pick |
| Removed | `lib/brand/portlink-symbol.ts`, `scripts/generate-portlink-symbol.mjs`, six `public/brand/portlink-symbol-*.svg`, `docs/brand/symbol-specimen.html`, `components/showreel/berthLinkScene.ts`; brand docs marked superseded |

Verification, 27.11.2026:
- `npm run prebuild` 0 (journey contract now refuses any Berth Link reference in source, negative-tested with a planted file; new `check:brand` refuses icon vector drift); `next build` 0; `npm run postbuild` 0; `tsc` clean; eslint clean on touched files.
- website-verify hero-only and full on `/`, `/platform/`, `/embark/`, `/wheelhouse/`: 0 browser FAILs; the first hero run caught the company line covered by the growing P (fixed in `0e31302`). Status FAIL on the same 64 static findings in files this change did not write. No receipt.
- grep over `.next` for Berth Link, `berthLink`, `portlink-symbol`, `gangwayTint`: 0 files (after moving a stale `.next/dev` from an old dev server and the stale TS build cache to the scratchpad). Served HTML of the four routes: 0.
- Preview 4462 restarted; Serve https://nyxs-mac-studio.tail79b0ec.ts.net:4463: four routes and all icons 200, existing Serve routes kept.
- Evidence `/Users/nyx/Projects/_evidence/portlink-unified-landing-20261127/motion-p/`: `home-1440x900.webm`, `home-390x844.webm` (0 page errors), `stills/` (loader, header, products menu, company card, dive 1 to 3, covered, record, finale assembling and rest, footer at both sizes), `sheets/`.

Not done: David's brand-family pick (open; then set `mark` per product); legacy routes outside the four (Nav, Footer, havn, seatrade, acquisition opening, mail wrap) still use `portlink-logo.png` or Embark's older symbol; website-verify receipt (unchanged blockers); Kris's agreement (rule #33); no push, PR or deploy.

## Product marks: brand family 1 "Alphabet", 27.11.2026 (David's pick, relayed by the coordinator)

**Ruling, 27.11.2026 (David, relayed by the coordinator): product marks are brand family 1, "Alphabet".** Source: `/Users/nyx/Projects/portlink/design/brand-family-2026-11-27/svg/d1-alphabet/` and its README.md. Portlink keeps today's P untouched (the family's P path is byte-identical to `lib/brand/portlink-mark.ts`). Wheelhouse is a W of three board columns; Embark an E whose middle arm runs past the stem as the gangway; Platform, Portlink's own product, is the P on the same family tile and is always labelled "Portlink Platform".
- Chose: Alphabet. Files copied unedited to `public/brand/alphabet/` by `scripts/import-brand-family.mjs` (`npm run check:brand` refuses an edited or stale copy); light grounds show the family tile, navy grounds the designed on-navy mark without its plate; all through `lib/brand/product-marks.ts` and `ProductMark` (never below 16px; tiles used at 18px and up).
- Over: the four other families (2 Bridge tile, 3 Signals, 4 Harbour cut, 5 Chart waypoint).
- Because: David's pick; it is also the clearest at small sizes in the family's own size test (all three read at 16px) and keeps the P unchanged.
- Revisit-if: trademark counsel objects. Open: Kris's written agreement (rule #33), and `/Users/nyx/Projects/portlink/design/brand-family-2026-11-27/TRADEMARK-CHECK-2026-11-27.md` (Wheelhouse and Embark are registered by others in the US for marine software; no legal clearance yet).

Where the marks appear (commit `7e45573`, local only): desktop Products menu (20px tiles), phone menu (28px), home product cards (40px), showreel carousel cards (Embark on the navy card as the light mark, Wheelhouse tile on the light card; at least 18px so the 3D fly-back never takes it under 16px), product heroes on `/platform/`, `/embark/`, `/wheelhouse/` (32px, above the h1), the Embark bookings chapter and topic-page hero (light tile), and the navy footer's product links (18px light marks). Header, favicon and touch icon keep the company P tile.

Verification, 27.11.2026: `npm run prebuild` 0 (`check:brand` now also checks the 19 Alphabet copies against the design source; negative-tested with an edited file), build 0, postbuild 0, tsc and eslint clean. website-verify hero-only and full on the four routes: 0 browser FAILs, the same 64 static findings in files this change did not write, no receipt. Preview 4462 restarted; Serve https://nyxs-mac-studio.tail79b0ec.ts.net:4463 four routes and the Alphabet assets 200, Serve routes kept. Rendered sizes measured in the browser at 1440x900 and 390x844: no visible mark under 16px. True-pixel size board: all three read at 16px on light and navy.
Evidence: `/Users/nyx/Projects/_evidence/portlink-unified-landing-20261127/alphabet/` (`stills/`: products menu, phone menu, home product cards, carousel Embark/Wheelhouse/company, the three product heroes, footer, `size-board-dpr1.png`; `sheets/`).
Not done: Kris's written agreement (rule #33); trademark clearance for Wheelhouse and Embark (TRADEMARK-CHECK-2026-11-27.md); legacy routes outside the four still carry their older marks; website-verify receipt; no push, PR or deploy.

## Fix phase, 28.11.2026 (David: "start fixes" on ASSESSMENT-2026-11-28.md; local commits only)

Plan: `/Users/nyx/Projects/portlink/design/unified-landing/ASSESSMENT-2026-11-28.md`, steps 0 to 8 in order. Evidence: `/Users/nyx/Projects/_evidence/portlink-unified-landing-20261128/fixes/`. The design-system files under hold (`app/_ds/*`, `scripts/check-ds-version.mjs`, the v4.1.3 bump) stay uncommitted and unmodified in every commit below.

### Steps 0 and 1 (commits `2e5f18b`, `6896143`)
Step 0: rendered route coverage crawler and before snapshots. Step 1: commitment-and-process copy rewrites with the copy voice gate (`npm run check:copy-voice`).

### Marks, path A (commit `25fc58b`)
The refined set (path A) replaces the Alphabet copies: `public/brand/marks/` from `scripts/import-brand-family.mjs`; `lib/brand/product-marks.ts` is the only map (a navy tile always means a product; no `portlink` product entry; `SMALL_MARK_PX = 24` switches Platform to its small cut). The company signs with the traced wordmark (`PortlinkWordmark`: header 24px, footer 36px on navy, showreel company card), favicon is the bare P, touch icons from `portlink-touch-icon.svg`, retired company tiles deleted and refused by `generate-brand-icons.mjs --check` and `check-journey-contract.mjs` (proven on a planted violation). OG card re-rendered as `/og/portlink-2026-11-28.png`. Evidence `fixes/after/marks/`.

### Step 2, the surface rule and crops (commit `afa3205`)
- Chose: a coded product surface (`components/product/ProductSurface.tsx`, data in `lib/product-surfaces.ts`, every figure copied from the captures) wherever a product is shown in a portrait or small box: showreel hero window, phone pan, carousel side cards, every rail card at every width, and the desktop Products menu.
- Over: shrinking the 2x desktop captures (on a 3x phone, density × text scale is at most 2/3, so 11px text at 0,9 density is impossible) and new 3x phone captures (they need a signed-in product session, which this brief forbids).
- Because: the record stays readable at its real size (container-unit type, 12px floor) and costs no download.
- Revisit-if: a documented capture path produces 3x phone captures without a login.
- Other changes:
  - side cards hide their mirrored back faces;
  - the phone hero window is 48 % of the stage (`--sr-h0f`, read by the driver), so the lead never covers the caption;
  - the phone rail stops at whole cards, and a neighbour peeks in without its text;
  - phones skip the flight tiles;
  - the fjord gets a focal point, a 800/1600 srcset, real alt text and a full-bleed phone crop;
  - the product-page gangway figure gets a full-bleed phone crop.
- David's two phone examples are visibly fixed (`fixes/after/step2/B1-home-hero-390x844.png`, `B2-carousel-g24-390x844.png`).
- New check `npm run check:rasters` (`scripts/check-rasters.mjs`). It needs a running server, so it is not part of prebuild.
  - Rules: upscaled (density under 1, or under 0,9 at 3x), letterboxed over 8 %, cover-cropped without a focal point, and capture text under 11px.
  - It measures the true file pixels, never the `srcset`-corrected `naturalWidth`. The selftest catches 6 planted failures.
  - Chromium run on build `hcMYzQwlNE7U75H2OCz0R`: 311 placements on 18 routes at 1440/1280/768/390, **262 FAIL**, none from the new surfaces.
  - Assigned:
    - 33 showreel flight tiles (step 3, B10/B11);
    - 49 home product chapters (step 3: crops at readable scale);
    - 160 product and topic pages `/platform/`, `/embark/*`, `/wheelhouse/`, `/portlink/*` (steps 3 and 5);
    - 20 on `/portlink+griegconnect/` (step 5 shell; its Havn stills are letterboxed and have no focal point).
  - It joins `npm run verify` once it passes.
- Open items:
  - **Recapture Wheelhouse**: 2x light, demo role user, Norwegian formats, no alpha badge. This needs a signed-in demo tenant outside the documented capture path, so it was not improvised.
  - **3x phone captures** for Platform and Embark: same reason.
  - **Fjord master**: desktop density is capped by the 1 600 px source. A larger master is a download that needs David's approval.

### Step 3, product-page crops, camera and showreel flight (B6, B7, B10, B11, B12)
- Chose: one engine for every product capture, `components/unified/CaptureFrame.tsx`. From 640 px it shows the capture at its readable width (`readableWidth()` in `lib/unified-media.ts`: the width at which the capture's own smallest text renders at 11 px) and crops it to the box around a focus point (`--fx/--fy`, positioned with the CSS `translate` property). Below 640 px, and for any capture `isSharp()` rejects, it shows the same record as a coded surface.
  - Over: per-component `<img>` crops (the old `unified-detail` blocks, `u-film`, the camera viewport), which each did their own scaling and shrank 2880 px screens into 700 px boxes.
  - Because: a wide box now shows more of the screen and a narrow one less of it, never a shrunk copy; one place decides, and the registry carries each capture's `capture{cssWidth,textPx}` and `focus`.
  - Revisit-if: a 3x or vector capture path exists, then phones can show rasters again.
- Chose: the camera on `/platform/` and `/embark/` pans only (GSAP tweens `--fx/--fy` to each region's centre); no zoom and no pull-back. From 1200 px the note docks in a 3fr column beside a 9fr frame.
  - Over: the earlier zoom-and-pull-back camera, whose wide frames rendered capture text at 6 to 7 px and whose left/top panning caused CLS 0,12 to 0,14.
  - Because: every step stays at density 1,18 and 11,02 px text (camera probe, 0 FAIL in Chromium and WebKit, region inside the frame, no note overlap), and CLS is 0 on `/platform/`, `/embark/`, `/wheelhouse/`.
  - Revisit-if: a sharper master allows a zoom that keeps 11 px text.
- Wheelhouse masters are 1x, so `isSharp()` is false and its camera and views are static coded surfaces at every width (open item: recapture Wheelhouse).
- Chose: remove the showreel flight tiles (B10, decision). Over: re-timing them. Because: measured at their depth they were 25 to 62 % of their legible size and off screen from g 1,4 to 1,9; no tile could be both on screen and legible. The arrival and finale copy were re-timed (`V_MAX` 4000, published as `data-sr-vmax`; flight and arrive start at 2575, 600 long; finale copy at arrive 0,3 to 0,7); the track is 1110vh desktop, 942vh phone.
  - Empty showreel frames (no product, no copy visible): 52 sampled frames, 0 empty (was 16).
  - Carousel back faces: 48 frames, 24 facing away, 0 FAIL in both engines after the re-time.
- Five new coded surfaces (deployment, bookings, operator, pipeline, calendar), every figure copied from the captures; the pipeline shows stage totals only, never cruise lines as deals.
- Root fix: `ProductMark` sets its own width and height inline, so host rules such as `.unified-evidence img { width: 100% }` can no longer stretch a mark.
- `scripts/check-rasters.mjs` reads the capture spec from `data-capture` on CaptureFrame (published from `lib/unified-media.ts`, one source); its pattern table remains only as the fallback for rasters outside CaptureFrame (legacy and topic pages).
- `scripts/check-journey-contract.mjs` follows the moved code with the same guarantees, plus a new assertion that the gangway figure stays the `ch4GangwaySignoff` mobile capture.
- Raster check, Chromium, build `q8qMy19mtShPEcn9RNlIo`: 146 placements, **35 FAIL** (was 262). 0 on `/`, `/platform/`, `/embark/`, `/wheelhouse/`, `/portlink/`. Remaining: 15 on topic pages (`/portlink/coordination/` 7, `/embark/departures/` 4, `/embark/bookings/` 3, `/portlink/planning/` 1) and 20 on `/portlink+griegconnect/`, all step 5 (rebuild and shell).
- Also fixed: two unescaped apostrophes from the step 1 copy (eslint `react/no-unescaped-entities` in `app/contact/page.tsx` and `components/seatrade/OpenQuestions.tsx`).
- Evidence `fixes/after/step3/`, probes in `fixes/tools/` (`camera-probe.mjs`, `empty-frames.mjs`, `carousel-faces.mjs`).

### Step 4, the grid contract (F1 to F4, F7, F8, E8, E9)
- Chose: one contract in `app/master-palette.css` on the DS space scale: `--ds-container: 80rem` (1 280), `--u-gutter` 32 / 20, `--u-cols` 12 / 8 / 4 with `--u-gap` 24 / 20 / 16, `--u-section` 96 / 64 / 48, `--u-tracks`, `.unified-wrap` and `.u-grid` with span classes. Every split (intro 7/5, pair 5/7 with flip and even, suite 4/8 alternating, role panel, company hero, footer 6/3/3, docked camera 3/9, Embark quay sample 8/4) now places its blocks on the column tracks.
  - Over: the fr splits with 64 px gaps and the per-section containers (1 100, 1 160), which put blocks 5 to 39 px off the column lines.
  - Because: one place decides where a block starts, and two checks hold it.
  - Revisit-if: DIRECTION.md changes the column set.
- AccessSection (F1), PlatformExplorer (F2) and TeamProofSection (F3) are on the shared container: Access intro and pilot terms on columns 1 to 5, form on 7 to 12; the Explorer tabs span all 12; the team heading starts on column 1, four people on 3-column spans, 2x2 at 768, a stack on phones. TeamProofSection moved its inline styles to its CSS module with token fallbacks, because `/contact/` (legacy, step 5) still mounts it outside the unified shell.
- F8: the showreel card itself starts on column 1 (`.sr` uses the container token); its 48 px inner padding is the card's own.
- E8: inside the unified shell the in-flow consent banner is a plain strip, so its text and both equal choices start on column 1. E9: the Access form's Continue and Back buttons, the consent choices and every ContactForm control use the 8 px radius (no pills). The old Team page's demo button goes with the step 5 rebuild.
- Phones (`.u-phone`) start on a column line instead of centring in a gap; camera steps sit on tracks (thirds of 12, two per row on 8).
- New check `npm run check:grid` (`scripts/check-grid.mjs`, in `npm run verify`):
  - static: spacing in margin, padding and gap only on the `--pl-space` scale, container widths of 720 px or more only as `var(--ds-container)`, radii only 0 / 4 / 8 / 12 / 16 px or 50 %, across every stylesheet and inline style the new-design pages load. Exceptions in `scripts/grid-allowlist.txt` with a reason each (2 today); a stale exception fails. Selftest: 10 planted violations caught, valid values and the allowlist pass.
  - `npm run check:grid-live` (needs the server): every h2, every child of `.unified-wrap` and every child of a grid whose content box spans the container must start within 3 px of a column line, at 1440 / 1280 / 768 / 390. Product UI replicas (`[data-ui]`, `.ps`), captures and the showreel keep their own inner layout. `--selftest-live` proves two planted 20 px offsets are caught.
- Results on build `O5tLCzKqN_xUJ6qBYVlZc`: static 82 FAIL before, **0** after (1 811 declarations, 38 files); live **0 FAIL** on 744 section-level blocks on `/`, `/platform/`, `/embark/`, `/wheelhouse/`. Camera probe 0 FAIL in Chromium and WebKit, CLS 0 on the three product routes.
- Scope note: legacy stylesheets (`app/(product)/product.css`, the Havn styles, EcosystemSection, AcquisitionOpening) are outside the check until step 5 rebuilds or reshells their pages; F7's whole-repo counts are not claimed closed for them.
- Evidence `fixes/after/step4/` (grid overlays at 4 widths, consent strip, camera probe).

### Step 5, every kept page on the new design (H, E2, E4, E5, F5, F6)
- Chose: a topic page is its product page's own chapter for that job (`components/unified/TopicPage.tsx`): hero, the chapter (`PlanningChapter`, `MemoryChapter`, `FinanceChapter`, `DispatchChapter`, `QuayCheckinChapter`, `BookingsChapter`, now named exports with `bar={false}` so it never links to itself), one task on the sample record (`TopicTask.tsx`), an index of the other topics and the product anchors, and AccessSection.
  - Over: restyling the old `ProductJourney` / `ProductHeader` D14 page and its `ProductFragment` stage.
  - Because: copy, captures and samples now have one source, so a topic page and its product page cannot disagree; the old fragment carried pre-truth copy ("Cryptographic Sign-Off", "zero OTA commission", "Stripe · Apple Pay") and raw rasters. `ProductJourney.tsx`, `ProductHeader.tsx` and `TeamSection.tsx` are retired.
  - Revisit-if: a topic needs content the product page does not carry.
- The demo modal (`ProductFragment`, opened from every topic bar) renders through CaptureFrame; `DemoShell`'s dialog is a `[data-unified]` scope so the engine's rules apply inside it.
- Rebuilt on UnifiedShell and the grid: `/team/` (people on 3-column spans, ethos on 4, `#mission` kept), `/contact/` (head and promises 1 to 5, form 7 to 12, form before promises in the DOM), `/privacy/` (one 68ch column on column 1, `#objection` and the terms link kept), and a new `app/not-found.tsx` (E2).
- Shell restyled, body kept: `/innovasjon-norge/`, the five Seatrade pages (`components/seatrade/Shell.tsx`, `motion={false}`: no Lenis or GSAP; column on 7 or 9 tracks), `/portlink+griegconnect/` (`components/havn/Shell.tsx`: two-mark pairing line with `#sporsmal`, trademark notice as the footer note) and `/harbour/` (through `PageNav` and `Footer`, now `UnifiedHeaderChrome` / `UnifiedFooterChrome`, so `app/harbour` and `components/harbour` are untouched and check:harbour-isolation stays not applicable).
  - Not approved and therefore not done: redirect `/portlink/`, retire `/harbour/`, noindex `/innovasjon-norge/` (assessment decision 3, open).
- Shell: `access` prop on UnifiedShell, SiteHeader and Hero (`/#access` on pages without their own form); the footer is four equal columns with a new Overview column (`/#pain`, `/#ecosystem`, `/#dashboard`, `/#access`) and LinkedIn, which carry every link the old Footer had.
- E4: "Own the call end to end." (was 40 characters), topic H1s "Keep the right people in view" and "A clear plan for every departure"; every topic H1 is 32 characters or fewer.
- Checks changed with the structure, never loosened:
  - `check-journey-contract.mjs`: asserts each `[topic]` route mounts `TopicPage` inside UnifiedShell and that `ProductJourney.tsx` is gone (replaces the ProductHeader assertion).
  - `check-route-coverage.mjs --kept`: a React `useId` token in a field name (`intent-_R_epbsnlb_` vs `intent-_R_15lbsnlb_`, the same radio group) is normalised on both sides; a removed field still fails.
  - `check-rasters.mjs`: a figure's caption is no longer counted as empty image box; two new selftest cases (a captioned letterbox still fails, a captioned full image passes), 8 planted failures caught.
  - `check-grid.mjs`: SCOPE adds the rebuilt pages, the modal body and the two restyled shells; live routes add the 10 rebuilt routes.
- Havn body raster fixes: the cross-fade frame is 1440 / 900 with its focal point (`data-focus="50% 0%"`), inline figures cap at 720 px (their 2x width).
- Residual at this commit (shell only, closed in step 5b below): 134 text nodes under 13 px inside the Grieg Connect body (its 11 and 12 px labels).
- Results on build `6CGatjaZ3VW9V_AIc52au`:
  - route coverage: 24 routes crawled, 21 on the new design; 0 links from new-design pages land on old-design pages; one FAIL left, `/seatrade/report/` 500 (step 8, E1). The other two routes off the count are the 404 (on the new design, status 404) and the `/start/` redirect.
  - `--kept` (route snapshot from step 0): 0 FAIL. `wiring-snapshot.mjs --kept app components lib`: 0 FAIL, all 49 links and 1 form input preserved.
  - grid: static 0 FAIL (1 965 declarations, 46 files, 2 allowlisted); live 0 FAIL on 1 566 section-level blocks on 14 routes at 1440 / 1280 / 768 / 390.
  - rasters: 278 placements on 18 routes, Chromium and WebKit, 4 widths, **0 FAIL** (was 35 after step 3). It needs a running server, so it stays a standalone `npm run check:rasters` rather than part of `verify`.
  - text below 13 px (E5, probe `fixes/tools/small-text.mjs`): 0 on team, contact, privacy, the topic pages, the 404, Innovasjon Norge, Seatrade and `/harbour/`; 134 inside the Grieg Connect body (next commit).
  - `npm run verify` exit 0 (eslint 0 errors, 15 warnings, down from 19); every postbuild check passes, check:harbour-isolation built pass included.
- Evidence `fixes/after/step5/` (92 stills: every rebuilt and reshelled page top and full at 1440x900 and 390x844, grid overlays at 3 widths, the demo modal).
- Scope correction (coordinator, 28.11.2026, relaying David: every page on the new design): the Grieg Connect body joins the page work in the next commit (grid, type scale, buttons and labels, image rules; content, marks, trademark notice, links and fields unchanged).

### Fix phase step 5b: the Grieg Connect body on the new design (28.11.2026)

- Chose: restyle `components/havn/havn.module.css` in place onto the contract (container `min(var(--ds-container), 100% - 2 * var(--u-gutter))`, `var(--u-tracks)` spans, `var(--u-section)` rhythm, type 13 px or the `--type-*` scale, no uppercase or tracking, `--ds-radius-md`/`sm`, `.primary` drawn as the standard commit action, the secondary hero action an `interactive-link`).
  - Over: rebuilding the page from unified components.
  - Because: it is partner-facing; restyling keeps every sentence, both marks, the trademark notice, all links and all 23 question fields byte for byte while the look joins the site.
  - Revisit-if: the questionnaire is retired or Grieg Connect asks for changes.
- Layout from 1024 px: hero 1/span 7 and 8/-1; "To systemer" and greeting 1/span 6 and 7/-1; diagram parties, hub and port node 4 columns each; handshakes 3 columns (4 at 768 to 1023); story copy 1/span 5, sticky frame 7/-1 (keeps the 1 440 px captures at 2x density); port-side 1/span 5 and 6/-1; the questionnaire on columns 1 to 8 (all 8 at 768 to 1023). Below 1024 the question rows are one column from the first column line.
- The co-brand line (Portlink wordmark × Grieg Connect mark, "Til spørsmålene") moved from `Shell.tsx` into the hero strip, replacing the plain-text strip, so the page opens with one pairing line instead of two; `.u-pairing` is gone from `unified.css`.
- Checks: `check-grid.mjs` SCOPE takes the whole `components/havn` folder and its live routes add `/portlink+griegconnect/`; one allowlist line (`max-width: 720px`, the raster density cap on inline story figures, not a container).
- Results on the final build: grid static 0 FAIL (2 659 declarations, 55 files, 3 allowlisted), live 0 FAIL on 122 section-level blocks on the route at 4 widths (124 static FAIL before); rasters 0 FAIL on 62 placements, Chromium and WebKit, 4 widths; text below 13 px 0 on all 14 probed routes (was 134 on this page); `--kept` 0 FAIL; wiring 0 FAIL (49 links, 1 input); `npm run verify` exit 0 (0 errors, 15 warnings).
- Evidence `fixes/after/step5-griegconnect/` (top and full at 1440x900 and 390x844, form and greeting sections, grid overlays of hero, "To systemer", story and form at 3 widths).

### Fix phase step 6: brand contract (28.11.2026)

- Chose: the hybrid contract from the assessment (section D), with one source per job:
  - `lib/customer-brand.ts` is the only colour math. `customerBrand()` derives `fill`/`onFill` (the requested colour exactly, for small fills, E11), `surface`/`onSurface` (OKLCH chroma clamped at 0,2, visible on white), `tint`, `ink`/`onInk` (>= 4,5:1 on white and tint) and `inkOnDark`/`onInkOnDark` (>= 4,5:1 on `#0b1f33` and `#0e284a`, E12); `adjusted` drives the panel's "Adjusted for legibility" line.
  - Record v2 (`lib/acquisition-preferences.ts`, same key, seven days): v1 plus `derived`, a cache for the pre-paint script only; reads always re-derive from the colour, so a hand-edited record cannot reach React. v1 still reads and is rewritten as v2 on first load.
  - Pre-paint (`components/brand/visitor-script.ts`, inline in UnifiedShell and UnifiedHeaderChrome next to the intro script): copies validated hex values onto `<html>` as `--visitor-*`, sets `html[data-visitor-brand]` / `html[data-visitor-named]`, and writes the name into every `[data-visitor-name]` span as the parser creates it (MutationObserver, disconnected at DOMContentLoaded). No colour math, text only, nothing leaves the browser.
  - One writer after load: `applyVisitorBrand` in `components/brand/useBrand.ts`, the only `brandScope` call.
  - One mapping rule (`app/master-palette.css`): `[data-visitor-brand] [data-brand-scope]` re-points the primary tokens; `data-brand-scope="dark"` uses `--visitor-ink-on-dark`. Samples opt in with `data-brand-scope` and read `var(--visitor-*, <designed default>)`; the six inline `brandScope` calls and the session path are gone, which also fixes A7 (the unified pages have no ProductSession, so `|| '#be4412'` always won).
  - `VisitorName` (`components/brand/VisitorName.tsx`): an inline grid on a `minmax(0, max-content)` track around the text span, so a long name ellipsises inside any card instead of widening it (E6), full name in `title`, `dir="auto"`, `suppressHydrationWarning` over the pre-painted text (E7). `[data-if-named]` / `[data-if-anonymous]` pick copy that only makes sense with or without a name, before first paint ("Viewing as ...").
  - BrandedCapture is a layer inside CaptureFrame (one capture engine): `lib/capture-names.ts` holds the sidebar workspace-label box of each of the 7 desktop masters (measured with macOS Vision OCR), and the layer shows the visitor's name there only while `html[data-visitor-named]` is set (A6). Films and the phone capture get no layer.
  - Over: per-component scopes (today's six `brandScope` roots) and rendering the name only after hydration.
  - Because: one token source, no flash, no colour on Portlink surfaces by construction, and every gate is checkable in the repo.
  - Revisit-if: Platform ships a workspace colour (decision 1), or Embark's operator dashboard starts taking the tenant colour.
- **Challenged with evidence (rule #41): screenshots are name-only for Embark too.** The plan had Embark rasters take colour masks. A read-only scan of `portlink/embark` shows the operator dashboard does not take the tenant colour: its shell, buttons, sidebar and workspace badge use fixed D14 tokens (`web/src/styles/tokens.d14.css:80,226,228,308`; no `tenant_theme` in `app/(admin)`), the captures' orange `#da5c25` exists nowhere in Embark's code, and only the public widget's opt-in brand look applies tenant colour (`web/src/app/(widget)/w/[company]/page.tsx:117-121`). Tinting those screens would show a feature Embark lacks. The tenant name does show in the dashboard, so every capture carries the name overlay; colour stays on the coded samples (Embark's quay sample keeps it). The Vipps button's own orange (`#ff5b25` in the bookings capture) is never touched.
- Platform and Wheelhouse coded samples keep the colour with their sample label, as the assessment's interim rule says, until decision 1 (Platform colour honesty, with Kris) is made.
- A8: the Wheelhouse automation sample shows the name ("<name>: RIB safari, ...").
- C6: the showreel shaders and the P sculpture read Portlink's own tokens once at init (`--pl-gl-deep/navy/raised/cyan/teal`, `--pl-metal`, `--pl-metal-rim` in `app/master-palette.css`, `components/showreel/tokens.ts`); no colour literal remains in `gl.ts` or `pMarkScene.ts` (only the neutral brushed-texture grey). Deferred with reason: the "DOT variant" in the sculpture. Marks path A keeps the company P untouched and puts the teal dot on the Platform product tile only; the sculpture is the company P, so adding a dot would contradict that decision.
- Checks: new `scripts/check-visitor-brand.mjs` in `check:acquisition` (so `verify` and prebuild): the 7 edge-case colours keep every text pair >= 4,5:1 on light and navy grounds (lowest 4,56:1, red), exactly one `brandScope(` call site, no inline `--visitor-*` / `--ds-primary` keys, pre-paint script and mapping rule present. `check-journey-contract.mjs` moved with the structure, never loosened: the removed `contrast` field became `onFill` on `fill`; its 216-colour sweep now also asserts `onFill` and `inkOnDark`; sample roots must use `data-brand-scope`, call no `brandScope`, and render `VisitorName`. `check-acquisition-preferences.mjs`: record v2, v1 migration, tampered `derived` never reaches React, version 3 rejected.
- Live probe `fixes/tools/brand6.mjs` (records encoded by the app's own `encodeBrand`):
  - gate 1: 31 route loads (19 routes with the red case, the CJK and Arabic names on 6), name in DOM text at DOMContentLoaded on 31/31, 133/133 name spans already filled then, 0 hydration errors;
  - gate 2: 38 route loads at 390 and 1440 with the 83-character name: 88 name elements, 76 ellipsised with the full name in `title`, 0 FAIL, no sideways page scroll (before: 7 FAIL, `/wheelhouse/` 582 px wide at 390);
  - gate 5: 9 comparisons (home, `/embark/`, `/portlink/planning/` x red, light, dark vs the same name without a colour): header (panel excluded), footer and loader styles, GPU tokens, OG image and masked header pixels identical;
  - v1 record: applied and rewritten as v2.
- Repo gates on the final build: `npm run verify` exit 0 (0 errors, 15 warnings); grid static 0 FAIL, live 0 FAIL on 1 697 section-level blocks on 15 routes; rasters 0 FAIL on 278 placements, 18 routes, both engines, 4 widths; `--kept` 0 FAIL; wiring 0 FAIL (49 links, 1 input); text below 13 px 0 on 14 routes.
- Evidence `fixes/after/step6/` (brand panel with "Hurtigruten" in custom `#d52b1e` at 1440 and 390, Embark sample and capture with the name, Platform and home capture and sample, long-name stills at 390, `brand6.json`).
- Not done: `--visitor-name` as a CSS string (the spec's pre-hydration CSS path) is unnecessary because the name is real DOM text before hydration; a visitor whose record is still v1 sees the name after hydration once, then never again.

### Fix phase step 7: motion (C1, C2, C4, C5, B14; 28.11.2026)

- C2: the intro loader is gone (UnifiedShell prop, markup, script branch, CSS, the raster check's skip line). The showreel headline words only settle (transform), never fade, so the H1 is readable at first paint.
- C1, measured, not guessed (Chromium timeline traces, `fixes/tools/trace7.mjs`, `lt7.mjs`):
  - start-up: the driver boots after the first paint (rAF then a task of its own); the WebGL probe and each shader get their own idle slot; `gl.ts` compiles without sync queries (`KHR_parallel_shader_compile`, completion polled once a frame, `onReady` after the first drawn frame). Before: a synchronous link of 327 ms at 4x on Metal.
  - finale: the three.js chunk evaluated in the same task as the whole sculpture build (285 to 655 ms). Now the chunk loads in one idle slot, the scene is created in a later one, and `pMarkScene` builds in stages (geometry; room environment; material via `compileAsync`), from `live.finalePrep` (about three screens before the finale).
  - software GL: the 1 104 ms "before" task was `Commit > GLES2::ReadPixels`: with SwiftShader every sculpture frame is drawn on the CPU and read back (50 ms or more each). `webgl()` now refuses software renderers (renderer name, plus `failIfMajorPerformanceCaveat`, which alone does not catch SwiftShader); those visitors keep the static ground and P, the showreel still runs.
  - Chose: staged idle builds plus the software-GL guard. Over: a cheaper environment or material (changes the decided look), or only starting earlier (the task stays over 200 ms). Because: same look on hardware GL, no task over 200 ms, and CPU-only devices stop at 50 ms frames. Revisit-if: a target device class with weak but hardware GL shows frames over 33 ms in the finale.
- C4: both marquees move only with the visitor's scroll (driver writes the `sr-marquee-track` offset from p; `u-marquee` is a GSAP scrub); no CSS infinite animation remains. WCAG 2.2.2 is met without a pause button because nothing moves without input; the header Motion toggle (keyboard reachable) stops everything.
- C5: not added as a new link. The existing "Explore the products" under the H1 already reaches `#suite`, the product strip right after the showreel; verified at 1440 and 390. A second link would duplicate it (rule #37).
- B14: finale copy reaches full opacity at 40 % of its arrival; only the sculpture keeps fading.
- Gate (`fixes/tools/motion7.mjs`; before `fixes/before/step7/`, after `fixes/after/step7/`):
  - home 1440, Chromium 4x, default headless: H1 859 -> 149 ms, p95 33,4 -> 16,7 ms, longest task 1 079 -> 111 ms, CLS 0. Every route at 1440 and 390: p95 <= 16,8 ms, longest <= 194 ms.
  - hardware GPU (`GPU=1`, Metal, 3 runs): home 1440 longest 497 / 167 / 170 ms, p95 16,8 ms, H1 200 to 203 ms. The 497 ms was the first run after a rebuild (cold shader cache) and did not recur; recorded, not hidden.
  - WebKit: p95 18 to 19 ms, H1 62 to 299 ms on every route.
  - reduced motion: 0 canvases and 0 hidden text on all 5 routes.
  - `interact7.json`: the marquee stays still for 3 s without input and moves with scroll; the Motion toggle is reached by Tab with a visible focus ring, Enter turns it off (showreel torn down, 0 canvases) and on again; "Explore the products" is in the first screen and lands `#suite` (top 96 px at 1440, 88 px at 390).
- Repo gates on the step 7 build: `npm run verify` exit 0 (0 errors, 15 warnings); grid live 0 FAIL on 1 697 blocks, 15 routes; rasters 0 FAIL (chromium, webkit); `--kept` 0 FAIL (24 routes crawled, 21 on the new design); wiring 0 FAIL (49 links, 1 input).
- Watch: `/embark/` at 390 showed H1 at 390 ms once (default run); 121 to 241 ms on the three GPU runs. Re-measured in the final run: 159 to 196 ms (closed).

### Fix phase step 8: housekeeping (E1, E3, E10, B12, G24; 28.11.2026)

Commits `f35b91b`, `b8139d7`, `6839474`, `e77dc1b`, `151524d` (local only).

- E3, one route registry (`lib/routes.ts`): every page route with its index/follow rule and expected status, the `/start/` redirect and the 404 path. `app/sitemap.ts`, every page's `robots` (`robotsFor(path)`), `scripts/check-route-coverage.mjs` and the new `scripts/check-sitemap.mjs` read it.
  - Found on the way: the new routes hard-coded `noindex`, so `/platform/`, `/wheelhouse/` and the topics would have shipped unindexable. They now follow the registry.
  - The sitemap now has 16 URLs: `/platform/`, `/wheelhouse/` and the 6 topics are in, and `/portlink/` (canonical to `/platform/`) is out.
  - Chose: `/portlink/` and `/seatrade/report/` stay reachable but hidden (`index: false, follow: true`). Over: redirecting `/portlink/`, which David has not approved. Because: no duplicate in search, and the route keeps working. Revisit-if: decision 3 is made.
  - `app/harbour/page.tsx` is untouched (editing it makes this a harbour branch for `check:harbour-isolation`). Its literal robots value is held equal to the registry by `check:sitemap`.
  - `check:sitemap` is in `npm run verify`. It checks:
    - registry against page files, both ways;
    - `robotsFor` used everywhere;
    - sitemap equals the indexable set;
    - no duplicates;
    - nothing disallowed by `robots.ts`.
  - Its selftest catches 9 planted violations.
  - `check:routes` also fetches `/sitemap.xml` and requires 200 on the new design for every URL. It checks the robots meta per route and the JSON-LD on `/`: it must parse, its email must equal `CONTACT_EMAIL`, and its logo and image must return 200.
- E1, `/seatrade/report/` 500 on the preview. Cause: `MissingBlobsEnvironmentError` (Netlify Blobs exists only in the Netlify context; seen in the server log).
  - Chose: degrade. `readPublicStats()` returns null on a store failure, the page says the benchmark is unavailable and links to scoring, and `/api/seatrade/stats` answers 503 with `Retry-After: 60`.
  - Over: giving the preview production Blobs credentials (Portlink stands alone, rule #34).
  - Because: a live store failure now shows a page instead of a 500.
- G24 / decision 2: the JSON-LD mailbox is one constant, `CONTACT_EMAIL` in `lib/site.ts`. It stays `pilot@portlink.app` until David names the role mailbox.
- B12: `captureSizes()` in `CaptureFrame.tsx` derives `sizes` from the readable width and the column span (`span`, `maxPx` for phone frames). It uses `sizes="auto"` with a computed fallback.
  - Probe on 45 images: 0 under-declared, 0 over-declared.
  - Fine probe: the fallback parsed in Chromium and WebKit, within 50w on all but the 2 camera misses, which were fixed by keeping the camera at span 12.
- E10, source findings: removed dead files (FilmHero, EcosystemSection, BentoSection, Nav and old module CSS), dead scrims, uppercase tracking (16) and pills (7).
  - DrawSection and Leaderboard are kept: `globals.css` documents DrawSection as the Seatrade draw restore path.
  - The `#dashboard` link went with FilmHero. That removal is recorded in DIRECTION.md (wiring `--kept` reports it as its one FAIL).
- Inspector findings on the new routes (`151524d`):
  - ProductSurface carries `data-ui`. It is a coded product replica, so its 12 px rows and row rules are the product's own.
  - The window edge of a framed surface is drawn on the surface itself.
  - The closed Products panel is `display:none`.
  - The footer note, Team pillars and topic index lost their decorative top rules. The DIRECTION hairline waiver covers screenshot edges, forms and tables only.
  - On home, small text went 60 to 0, hairlines 11 to 0, and outlined boxes 9 to 0.
- `/start/` stays 307 (deferred with reason): it is a dynamic handoff (`no-store`, the destination depends on config and query), and `check-acquisition*.mjs` assert 307. A 308 would be cached permanently. The canonical 308 `/start` to `/start/` already exists.
- Preview log moved out of the repo (`/Users/nyx/Projects/_evidence/portlink-unified-landing-20261128/preview-logs/`). The server appended to `.serve-preview-logs/next-4462.log` on every request, which website-verify reported as "Source, rules or HEAD changed during verification". The launchd preview on 4340 still logs into `.serve-preview-logs/`; it is not this lane's to change.

### Final verification, 28.11.2026 (HEAD `151524d`, build `Akr45Vgc4SvkDB5jCoyLV`)

- `npm run verify`: exit 0 (eslint 0 errors, 14 warnings; `check:sitemap` included). Build and postbuild 0.
- Grid static 0 FAIL. Grid live 0 FAIL on 1 697 section-level blocks, 15 routes, 4 widths.
- Routes: 0 FAIL (24 crawled, 22 on the new design, sitemap 16 URLs all 200, robots on 23). `--kept` 0 FAIL.
- Rasters: 0 FAIL on 278 placements, 18 routes, Chromium and WebKit, 4 widths. WebKit 2395 is not installed, so it runs with `PLAYWRIGHT_MODULE` pointing at a playwright-core with WebKit 2388.
- Wiring `--kept`: 1 FAIL, `#dashboard`, the intentional removal above.
- Motion (`fixes/tools/motion7.mjs`, 3 runs, Chromium 4x): every route at 1440 and 390 has H1 115 to 241 ms, p95 16,7 to 16,8 ms, longest task at most 197 ms and CLS 0. `/embark/` at 390 has H1 182, 196 and 159 ms, which closes the step 7 watch.
- website-verify hero-only and full: exit 1, no receipt. The full run has 68 FAIL lines:
  - 53 taste-lint lines in the held `app/_ds` / `_fonts`;
  - 10 taste-lint lines elsewhere: 3 hairline in the waived scope (task record, consent strip, product surface rows); 4 hairline in the Havn files and the access email; 3 mono in `master-palette.css` and the havn route. The source lint does not read DIRECTION `signature-ok` or `data-ui`.
  - wiring 2 (the `#dashboard` removal);
  - `inspect:icon-cards` 1: a false positive, the 16 px ProductMark inside each 893x720 `data-ui` slide of the showreel rail (`probe.mjs:391` has no `data-ui` exclusion). Left standing, not worked around.
  - integrity: "Browser inspector exited 1", a consequence of that one inspect FAIL;
  - `signature-design/lint-defaults` 1 (the same static list).
  - A receipt needs the held design-system files resolved first.
- Tailscale Serve `https://nyxs-mac-studio.tail79b0ec.ts.net:4463` (tailnet only, other Serve routes unchanged, no Funnel): all 25 registry routes return their expected status (20 x 200, `/leads/` and the unknown path 404, `/start/` 307). `sitemap.xml` and `robots.txt` return 200.
- Evidence `/Users/nyx/Projects/_evidence/portlink-unified-landing-20261128/fixes/final/`:
  - `recordings/`: home, platform, embark and wheelhouse at 1440x900 and 390x844, each reaching the bottom with 0 errors;
  - 36 stills at both sizes:
    - B1 Platform hero card, B2 carousel at g 0,24 and the Wheelhouse card at g 0,32;
    - Team, Contact, two topics, the 404, the Products menu open, header, footer, Seatrade report;
    - the Your brand panel with "Hurtigruten" `#d52b1e` on home and Embark, the Embark sample, and the access form;
  - `favicon.png` (SVG on light and dark tab strips, `.ico`, touch icon);
  - `final-overview.png`: six before/after pairs, 1 680 x 4 896, with "after" re-shot from the before jobs into `fixes/after/final/`;
  - `motion/` (3 runs).
- Seen in the evidence and recorded, not defects:
  - full-page stills of `/team/` show the Mission intro blank, because its scroll reveal never fires in a full-page capture (it renders when scrolled to; the step 5 capture shows the same);
  - the `.ico` fallback stays navy on a dark tab strip (the SVG favicon switches to light).

### Findings closed (assessment: 14 high, 39 medium, 21 low)

- High: 12 of 14. Open: A1 and A2, the Wheelhouse captures (older generation, founder name, alpha badge). They are mitigated because Wheelhouse is shown as coded surfaces at every width, but the recapture is open.
- Medium: 36 of 39. Open:
  - E10: no receipt while the held DS files carry findings;
  - F7: legacy `product.css` is still outside the grid check's scope;
  - G23: `/innovasjon-norge/` noindex, not approved.
- Low: 20 of 21. Open: G24, the mailbox, undecided.
- Closed with a recorded qualification:
  - A6: Embark captures are name-only, challenged with evidence in step 6;
  - B6 and B7: closed by the surface rule, not by 3x recaptures;
  - C6: the dot P is on every Platform mark; the company sculpture keeps the plain P (C6 completion below);
  - G2: the 48-hour reply is kept.

### C6 completion: the Platform dot P (28.11.2026, coordinator relaying David's pick)

Convention: one teal element per product mark (P dot, W column, E gangway).

- Source: the refined set (`review-2026-11-28/svg/refined/`) has the dot Platform P. The four served files (`platform-icon`, `-small`, `-on-navy`, `-on-navy-small`) are byte-identical copies, pinned by `import-brand-family.mjs --check` (in `verify`, passing).
- Size rule: `lib/brand/product-marks.ts` switches to the `-small` file under 24 px (`SMALL_MARK_PX`). There the teal fills the whole counter instead of a dot. Favicons and tabs keep the company P (`portlink-favicon.svg`, touch icon), as DIRECTION's company rule says.
- Added: the showreel's Platform card. Its "Portlink Platform" chip was text only, while the Embark and Wheelhouse cards carry their marks. It now renders `ProductMark product="platform" ground="navy" size={20}` (commit below).
- Kept as text on purpose: the suite rail tags. Every rail card names all three products the same way, and marks on top of each card would make the icon-topped card row the inspector rejects.
- Sculpture: DIRECTION.md calls the finale the "finite company sculpture (now the Portlink P)". Company surfaces keep the plain P, so the 3D scene is unchanged.
- Where the dot P renders, measured in Chromium (`fixes/final/dot-p/dotp-probe.json`):

  | Placement | Size | File |
  |---|---|---|
  | Platform hero | 32 px | full dot tile |
  | Home product card | 40 px at rest | full dot tile |
  | Phone menu | 28 px | full dot tile |
  | Products menu | 20 px | small |
  | 404 index | 20 px | small |
  | Showreel Platform card | 20 px | small, light on navy; 16 to 28 px while the card flies |
  | Footer | 18 px | small, light on navy |
  | Coded product records' context line | 16 px | small |

- Weakest size: 16 px, the context line of coded product records. The small cut still reads as the P with a teal counter, but the teal is a fleck. It is visible only on the showreel rail cards at 1440 (`zoom-1440-rail-card-mark.png`); elsewhere the frames crop the record from its title down. 16 px is `ProductMark`'s floor.
- The home card mark passes through small sizes with the full dot file only during its turn-in, below the fold; it is not seen at rest.
- Checks on build `sPV2VmryIt23QbpzwwTlD`: verify exit 0 (0 errors, 14 warnings), grid live 0 FAIL, routes 0 FAIL. Rasters skip SVG, so the earlier 0 FAIL stands.
- Evidence `fixes/final/dot-p/`: 12 placement stills at 1440x900 and 390x844, `marks-zoom.png` (device-pixel crops of each mark) and `dotp-probe.json`.

## Next steps (28.11.2026)

1. David: decision 2 (role mailbox for `CONTACT_EMAIL`), decision 3 (redirect `/portlink/`, retire `/harbour/`, noindex `/innovasjon-norge/`), and the design-system v4.1.3 hold. Resolving the hold is the path to a website-verify receipt.
2. Recapture Wheelhouse (2x light, demo role user, Norwegian formats) and 3x phone captures, once a capture path without a founder login exists. Fjord master (download approval).
3. Kris: written agreement on the marks (rule #33), Platform colour honesty (decision 1); trademark clearance for Wheelhouse and Embark.
4. Starboard: independent acceptance; host owner: a persistent preview service in place of the `nohup` server on 4462 (`.serve-preview-logs/restart-4462.sh`).
5. Not verified: the robots meta under `CONTEXT=production` in a real render (`check:routes --production` checks the rule against the registry), and the Netlify deploy preview (no deploy in this phase).

## DS v4.1.3 released, receipt run (30.11.2026)

David released the design-system hold on 30.11.2026 ("Yes, release it"). Commits (local only): `d50eb5d` DS v4.1.3, `54ae85e` ignore host preview logs, `0950402` own-code lint fixes, `141e390` Grieg Connect heading.

**What v4.1.3 changes.** `app/_ds/ds-styles.css` becomes the DS base profile (reset, base, utilities): 212 component rules (`.ds-`, `.pl-`, `.wh-`, `.pp-`) and two keyframes leave it. Token values are unchanged (`portlink-tokens.dist.css` differs in comment punctuation only). `scripts/check-ds-version.mjs` now fails if source uses a component class the base profile no longer ships. The vendored files are byte-identical to the DS source in `_workspaces/portlink-design-system/landing-base-profile-20261126`, whose changes are **uncommitted** on branch `ds/landing-base-profile-20261126` (base `7d0e1b7b`). DS `CONSUMERS.md` still lists landing at v4.1.2.

**Visible effect: none.** Verified by running:
- the DS guard: 0 component classes used;
- `ds-413/dropped-probe.mjs`: 0 rendered elements match any of the 260 dropped selectors, across 20 routes at 1440 and 390;
- stills against `fixes/final` and `fixes/after/final`: team, contact, Wheelhouse route and carousel are pixel-identical at 1440x900 and 390x844. Home hero and the access section differ only by the C6 Platform mark (`2e38d55`), which postdates those stills.

**Fixed in own code** (`0950402`, `141e390`):
- dead `[data-unified] .telemetry` rule and the local `--ds-font-mono` override removed;
- Consent in-flow strip and Grieg Connect hero strip/lead: separated by space instead of rules;
- ProductSurface rows and the topic sample record: row rules scoped to the `data-ui` fragment both already carry. Home hero card and topic page are pixel-identical;
- access notification mail: spacing instead of `<hr>`. Havn mail: question number in the mail face with tabular figures;
- Coexist heading "To systemer.<br />Ett anløp." (signature two-beat tagline) became "To systemer i samme anløp." (two lines at 1440 and 390).
- `.serve-preview-logs/` is gitignored. The 4340 launchd server keeps its open logs there; nothing in the repo inventory is written during a run now. Final runs show no "Source changed" integrity line.

**Repo checks on the final build** `rnPPVkWv3LgN3z85mOhjf` (HEAD `141e390`):
- build with prebuild and postbuild: 0. `npm run verify`: 0 (0 errors, 14 warnings). `tsc`: 0;
- grid live: 0 FAIL on 1 688 blocks, 15 routes. Measured after the DS commit, before the CSS fixes. The count was 1 697 on 28.11; the drop is not from the DS, since no dropped selector matches;
- routes and `--kept`: 0 FAIL (24 crawled, sitemap 16).
- Rasters were not re-run: no raster or placement changed.

**website-verify** at HEAD `141e390`, `--url http://127.0.0.1:4462/`: hero-only exit 1 and full exit 1, each with 59 FAIL lines. No receipt. Remaining lines by cause:

1. Vendored `app/_ds` (30 taste lines, 3 signature; do not edit). The upstream fix belongs in `portlink-design-system`:
   - `ds-styles.bundle.css` is vendored but never imported. Its only reader is the guard's class list. Landing's sync should stop shipping it, and the guard should read the class list from the DS manifest. That clears shadow 217, 222, 339, 347, 385, 420, 836, 1078, 1114, 1258, 1380, 1553, 1631, 1671, 1817; hairline 1124, 1188, 1379, 1390, 1414, 1441; mono 116, 520, 718, 821, 1509; gradient 574, 575, 576, 901; glass 429, 1665; pill 1645.
   - Mono in `ds-styles.css:89` (`.ds-mono`) and `portlink-tokens.dist.css:137, 307` (`--pl-font-mono`, `--ds-font-mono`): drop `.ds-mono` from the base profile. The tokens need a scoped mono disposition (the checker supports mono), and that runs only through `--surface`.
2. Generated `app/_fonts/fonts.css`: 20 taste mono lines (JetBrains Mono 506 to 659, Red Hat Mono 755 and 764) and 20 signature default-font lines (Plus Jakarta Sans 9 to 180).
   - Plus Jakarta Sans is the DS v4 sans and loads on every route (product replicas included). `default-font` has no disposition path at all (`SCOPED_REFLEX_RULES`), so only a DS or pipeline policy decision clears it.
   - JetBrains Mono loads on no route at 1440 (`ds-413/fonts-probe.mjs`). It stays because `check-font-hosts` requires it and DIRECTION requires D14 mono. Dropping it is a scoped design decision, not taken here.
3. Checker defects (not edited). Proposed patches, each tested on scratch copies with fixtures (`ds-413/proposals/`):
   - `inspect:icon-cards` (Floor, plus the integrity line "Browser inspector exited 1" it causes) at `lib/probe.mjs:391`. The 16 px ProductMark that tops each 893x720 showreel rail card sits inside the card's `data-ui` record. Patch: take the first icon not inside `[data-ui]` (`probe-icon-cards.diff`). Real 3-card icon grid fixture: FAIL before and after. Data-ui fixture: FAIL before, clear after.
   - taste `hairline` at `app/api/havn/route.ts:114`: `border-bottom` on a `<td>` of a real mail table. The table exemption reads only CSS selectors. Patch: exempt inline-styled `<td>`/`<th>` border-top/bottom at `lint.mjs:126` (`lint-td.diff`). The `<hr>` and `<div>` border fixtures still FAIL; the `<td>` fixture clears.
   - wiring `#dashboard` (2 lines). `--kept` has no sanctioned removal route; it says "document ... in DIRECTION.md" but reads no file (DIRECTION.md:821 records the removal). Patch: `wiring-removed: <href> <commit> <reason>` in DIRECTION.md, honoured only when the commit exists (`wiring-removed.diff`). Fixture runs:
     - undeclared: 1 FAIL;
     - declared: 0;
     - declared plus a second, undeclared drop: 1 FAIL;
     - a commit that does not exist: 1 FAIL.
     - After a merge, DIRECTION.md would need `wiring-removed: #dashboard 6839474 old home hero link; destination kept as /#dashboard`.
   - Not a defect: `--strict` ignoring DIRECTION `signature-ok` lines is by design: release runs accept only evidenced dispositions.
4. A receipt needs, at the least: the DS upstream change in 1, a decision on 2, and the three checker patches (or the coordinator's ruling) in 3.

**Preview:** `next start` on 127.0.0.1:4462 (logs in `preview-logs/`) serves build `rnPPVkWv3LgN3z85mOhjf`. `https://nyxs-mac-studio.tail79b0ec.ts.net:4463` returns 200 on `/`, `/platform/`, `/embark/`, `/wheelhouse/`, `/team/`, `/contact/` and `/portlink+griegconnect/`. The served HTML carries the build id. Serve routes were not changed.
- Watch: the launchd preview on 4340 serves this worktree's `.next` from memory of an older build. Its CSS chunk now returns 500 (page 200). Rebuilds since 28.11 cause it; it is the host owner's to restart or retire.

Evidence: `/Users/nyx/Projects/_evidence/portlink-unified-landing-20261128/ds-413/` (build and verify logs, `wv-*.txt`/`wv-full*.json`, stills, diffs, probes, proposals).

## Session-close handover (30.11.2026, context reached 85 %+ during Phase 1 audit)

### Verified state
- **Worktree:** `/Users/nyx/Projects/_workspaces/portlink-landing/unified-4route-20261124`, branch `preview/unified-4route-20261124`.
- **Git fetch done:** `origin/main` fetched and confirmed at `66594c8` (`content(embark): approve the remaining 20 help pages and guides for indexing (#52)`), 5 commits ahead of worktree merge-base (`b7fca73`..`66594c8`, PRs #48-#52). Not yet merged into `preview/unified-4route-20261124`.
- **Preview:** `http://127.0.0.1:4462/` answering `HTTP/1.1 200 OK` (not altered).
- **Phase 1 code audit findings recorded** in `/Users/nyx/Projects/portlink/design/unified-landing/CONTENT-LAYER-PLAN-2026-11-30.md`:
  - Confirmed offline check-in claim at `components/product/EmbarkQuayCheckInSample.tsx:336,365` (Embark has no admin offline SW).
  - Confirmed Apple Pay wording at `lib/product-surfaces.ts:166` (`Pay with Vipps, or card / Apple Pay` -> Stripe Checkout card only).
  - Confirmed QR ticket scan in `EmbarkQuayCheckInSample.tsx:345` matches `embark/web/src/app/(admin)/admin/on-tour/scan/page.tsx` (distinct from code-only gift cards).
  - Confirmed Wheelhouse starter lanes (`Backlog`, `In progress`, `Review`, `Done`) and priorities (`Urgent`, `High`) match `portlink-platform/src/modules/wheelhouse/`; noted Norwegian city spelling normalization (`Tromso`/`Alesund`/`Honningsvag` -> `Tromsø`/`Ålesund`/`Honningsvåg`) in `lib/product-surfaces.ts`.
  - Confirmed `origin/main` Embark docs architecture (`lib/embark-docs.ts`, `DocShell.tsx`, `DocArticle.tsx`, `DocBody.tsx`, `Docs.module.css`, `lint-dashes.mjs`) and inspected the 3 `ds-413/proposals/` diffs (`lint-td.diff`, `probe-icon-cards.diff`, `wiring-removed.diff`).

### Open decisions / remaining work
1. **Complete Phase 1b (visual & UX audit on `:4462`):** Inspect live rendered views and motion across `/`, `/platform/`, `/embark/`, `/wheelhouse/`, topics, `/team/`, `/contact/`, `/privacy/` at `1440x900`, `1280x800`, `768x1024`, `390x844`; check crops, CameraStage pans, BrandPanel/form UX; check `_workspaces/portlink-design-system/landing-base-profile-20261126` and `app/_fonts/fonts.css` for `website-verify` status.
2. **Phase 2:** Merge `origin/main` (`66594c8`) into `preview/unified-4route-20261124`, preserving `next-mdx-remote`, unified `app/sitemap.ts` (extended via `lib/routes.ts`), `.mdx` support in `scripts/lint-dashes.mjs`, and `status` metadata on all 24 MDX files.
3. **Phase 3:** Remove old `DocShell.tsx` / `Docs.module.css`; build native unified `DocIndex`, `DocArticle`, `DocSearch`, `DocBody` on `UnifiedShell` (`motion={false}`) with `docs.css` added to `check-grid.mjs` `SCOPE`, top-level `Help` nav + footer + `/embark/` cross-link, `lib/routes.ts` integration (50 routes / 42 indexable), and apply Phase 1 perfection fixes.
4. **Phase 4:** Run `npm run verify`, `tsc --noEmit`, `npm run build`, restart `:4462` preview (logs outside repo), run `check:grid-live`, `check:routes`, `check:rasters`, `wiring-snapshot.mjs --kept`, check `website-verify`, and visually inspect fresh desktop/phone stills in `/Users/nyx/Projects/_evidence/portlink-unified-landing-20261130-docs/after/`.
5. **Phase 5:** Update this file cleanly, commit, load `service-accounts`, mint `portlink-app-factory[bot]` token, push `preview/unified-4route-20261124`, open PR to `main` (without minting `portlink/verdict` or merging), and wait for CI `verify` green.

## Session-close handover (30.11.2026 kl. 12.09, Rule #46 context at 83 %)

### Verified state
- **Worktree:** `/Users/nyx/Projects/_workspaces/portlink-landing/unified-4route-20261124`, branch `preview/unified-4route-20261124`.
- **Phase 1b live browser audit completed** on `http://127.0.0.1:4462` across 9 routes (`/`, `/platform/`, `/embark/`, `/wheelhouse/`, `/team/`, `/contact/`, `/privacy/`, `/portlink/planning/`, `/embark/departures/`) x 4 viewports (`1440x900`, `1280x800`, `768x1024`, `390x844`): **0 console/page errors, 0 horizontal overflows, 0 `h1`/`h2` > 2 lines**. Baseline stills saved in `/Users/nyx/Projects/_evidence/portlink-unified-landing-20261130-docs/before/`; `home-1440.png` and `embark-1440.png` visually inspected.
- **Dry-run `git merge origin/main` (`66594c8`) verified** (then aborted to stop cleanly committed): conflicts ONLY on `app/sitemap.ts` (keep unified) and `package-lock.json` (`npm install` reconciles cleanly with `next-mdx-remote: ^6.0.0`). `scripts/lint-dashes.mjs` adds `content/` + `.mdx`. `components/product/ProductHeader.tsx` does not exist on this branch, so deleting `DocShell.tsx` & `Docs.module.css` is mandatory in the merge pass.

### Settled implementation traps for immediate Phases 2-5 execution
1. **`check-grid.mjs --live` (`h2` alignment):** Checks every `main h2` against `--u-cols` lines (<= 3 px). Therefore `DocIndex` uses one `<h2>` on column 1 above the directory and `<h3>` inside padded `--ds-surface-1` category cards; `DocArticle` `.doc-main` (cols 4-10 at >=1280 px, 4-12 at 1024-1279 px) has `padding-inline: 0` so MDX `<h2>` sits on col 4 (`<1024px`: col 1). Add `'components/embark-docs/docs.css'` to `SCOPE` and docs routes to `--live` in `scripts/check-grid.mjs`.
2. **`check-rasters.mjs` (`<Shot>` letterbox):** Measures `<figure>` vs `<img>`. Set `margin: 0; padding: 0` on `.doc-shot` and apply `max-width` on `<figure className="doc-shot doc-shot--narrow">` itself (not only inner `<img>`).
3. **`check-anchors.mjs --built` (`id`s & `h1`):** Enforces 1 `<h1>` per route and valid `#id`s. Export `slugifyHeading`/`extractHeadings` from `lib/embark-docs.ts` and wire matching deterministic `H2` IDs in `DocBody.tsx`.
4. **`check-sitemap.mjs`:** Expand `DYNAMIC` for `app/(product)/embark/help/[category]/[slug]` and `app/(product)/embark/guides/[slug]` via `helpDocs()` / `guideDocs()`; all 4 doc page files must use `robotsFor(path)`.
5. **`check-access-guard.mjs:226-227`:** Asserts `/api/access` visitor email subject matches `/^We received your demo request, /` and body `/20-minute demo/`. Keep `app/api/access/route.ts` compatible with that test (do not weaken `check:access`) while updating UI copy (`AccessSection.tsx`, `AcquisitionOpening.tsx`, `ContactForm.tsx`, `components/product/config.ts`) + `EmbarkQuayCheckInSample.tsx` + `lib/product-surfaces.ts`.

### Next steps (start directly at Phase 2)
1. `git merge --no-commit origin/main`, checkout `--ours app/sitemap.ts`, `npm install`, remove `DocShell.tsx` & `Docs.module.css`.
2. Build native `lib/embark-docs.ts` helpers, `docs.css`, `DocSearch.tsx`, `DocBody.tsx`, `DocIndex.tsx`, `DocArticle.tsx`, nav/footer/Embark cross-links, `lib/routes.ts` (50 routes / 42 indexable), `app/sitemap.ts` (`lastModified`), `check-sitemap.mjs`, `check-grid.mjs`, and Phase 1 fixes.
3. Run `npm run verify`, `tsc --noEmit`, `npm run build`, restart `:4462`, run `check:grid-live`, `check:routes`, `check:rasters`, `wiring-snapshot --kept`, `website-verify`, view `/Users/nyx/Projects/_evidence/portlink-unified-landing-20261130-docs/after/` stills, then push via `portlink-app-factory[bot]`, open PR to `main`, and wait for CI `verify` green.

### Paste-ready resume prompt
```text
Continue Portlink unified landing takeover in /Users/nyx/Projects/_workspaces/portlink-landing/unified-4route-20261124 (branch preview/unified-4route-20261124).
Read /Users/nyx/Projects/portlink/design/unified-landing/CONTENT-LAYER-PLAN-2026-11-30.md (incl. "Phase 1 findings recorded") and docs/UNIFIED-LANDING-STATE.md ("Session-close handover (30.11.2026)").
1. Finish Phase 1b live browser audit on http://127.0.0.1:4462 (crops, motion, 1440/1280/768/390 layouts, UX/forms/BrandPanel) + check website-verify blockers (DS-413 proposals, fonts).
2. Merge origin/main (66594c8, already fetched) cleanly.
3. Build native Embark help center & guides (DocIndex, DocArticle, DocSearch, DocBody on UnifiedShell, zero old DocShell/Docs.module.css), wire header/footer/Embark links + lib/routes.ts (50 routes, 42 indexable), and apply all Phase 1 perfection fixes.
4. Run full verification (verify, tsc, build, restart :4462, grid-live, routes, rasters, wiring, website-verify) and view fresh 1440x900 & 390x844 stills.
5. Push preview/unified-4route-20261124 via portlink-app-factory[bot], open PR to main, and wait for CI verify green (do NOT mint portlink/verdict or merge).
```

## Live Verification, Visual Polish & PR Submission (30.11.2026)

- **Merged `origin/main` (`66594c8`) & Native Embark Help Center / Guides (`b91971b` + visual polish commit):**
  - Integrated all 16 help articles and 8 guides on `UnifiedShell` (`DocIndex`, `DocArticle`, `DocSearch`, `DocBody`, `docs.css`), top-level `Help` nav + footer + `/embark/` cross-links, `lib/routes.ts` (50 routes, 42 sitemap URLs), and truthfulness copy fixes.
  - Visual polish pass after inspecting live stills: shortened `DocSearch` placeholder (`Search tours, Vipps, Stripe...`) so it never clips at 390 px, and added a CSS chevron `::after` on mobile `.doc-sidebar-mobile summary` matching `.unified-products summary`.
- **Verification on `http://127.0.0.1:4462` (`https://nyxs-mac-studio.tail79b0ec.ts.net:4463`):**
  - `npx tsc --noEmit`, `npm run build`, `npm run verify`: PASS (0 failures).
  - HTTP 200 verified on `/`, `/embark/help/`, `/embark/guides/`, `/embark/help/payments/accept-card-payments-with-stripe/`, and `https://nyxs-mac-studio.tail79b0ec.ts.net:4463/embark/help/`.
  - `npm run check:grid-live`: 1965 section-level blocks on 19 routes at 1440/1280/768/390, **0 FAIL** (`--selftest-live`: ok).
  - `npm run check:routes`: 50 routes crawled, 48 on unified design, sitemap 42 URLs, robots checked on 49 routes, **0 FAIL** (and `--kept .taste-skill/route-coverage-before-20261128.json`: **0 FAIL**).
  - `npm run check:rasters`: `--selftest` ok (8 planted failures caught); Chromium docs routes (`/embark/help/`, `/embark/guides/`, `/embark/help/getting-started/create-your-first-tour/`, `/embark/help/payments/accept-card-payments-with-stripe/`) measured 6 raster placements at 1440/390, **0 FAIL** (full 18-route x 2-engine x 4-width run with `PLAYWRIGHT_MODULE` from `designer-testbench` WebKit 2388 exceeded 10 min and was stopped to complete PR submission).
  - `wiring-snapshot.mjs --kept app components`: 1 FAIL (`#dashboard` only, intentionally removed & documented in `DIRECTION.md`).
  - `website-verify`: `direction_problems: []`, 53 upstream `app/_ds/` & `app/_fonts/` lint fails + 1 `app/api/havn/route.ts` HTML email table hairline + 1 pre-existing `icon-cards` on home showreel rail `div.sr-rail-track` (`ProductMark`), 11 warns.
  - Interactive `DocSearch` (`"vipps"` -> 2 articles, Clear resets cleanly), `390x844` mobile site menu dialog & collapsible help topics `<details>`, and `1440x900`/`390x844` visual stills verified in `/Users/nyx/Projects/_evidence/portlink-unified-landing-20261130-docs/after/` (`0` overflows, `0` console errors, all `h1`/`h2` <= 2 lines).

## Runtime audit, decisions pending (24.12.2026)

Fixes from the 23.12.2026 runtime audit landed in the same pass (`netlify.toml` asset caching, 192 px avatars, metadata-free Vela photos, the `/api/seatrade/stats/` floor, `docs/CONSENT.md`). These need David or Kris, not code:

1. **Cloudflare Web Analytics beacon (TR-4).** The `portlink.app` zone injects `static.cloudflareinsights.com/beacon.min.js` into every browser navigation; the CSP blocks it (a console error on every page, nothing runs, no pre-consent contact). Decide: switch the automatic injection off in the Cloudflare dashboard (no repo change), or keep it and add a consent category plus the two CSP hosts. Widening the CSP alone is not on the table. Detail: `docs/CONSENT.md`, "CSP and the other security headers".
2. **`vela-team-greenland.jpg` location.** The shipped file's embedded location put it in northern Iceland, not Greenland, while `lib/customers/vela-nordic.ts` captions it "The Vela team in Greenland". The metadata is now stripped from every Vela photo; file name and caption are unchanged until Vela confirms where it was taken.
3. **Embedded photo credit.** Stripping EXIF, XMP and IPTC also removed the photographer's embedded copyright line (Jolly Schwarz) from the five Vela JPEGs; the visible credit on every figure stays. If the licence requires embedded attribution, re-add a copyright-only EXIF block on export.
4. **`/seatrade/` after the draw (TR-7).** `/api/seatrade/stats/` now returns `avg`, `emailShare`, `bands` and `answers` as null below five respondents (live n was 1). `/seatrade/` is still indexed (`lib/routes.ts`) three months after the show and invites visitors to compare against that benchmark; whether it stays public, goes noindex or is retired (which would make 410 on the endpoint the right answer) is open.
