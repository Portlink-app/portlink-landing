# portlink.app article plan from the SEO engine

Drafted 09.12.2026 and rebuilt the same day on the fixed engine's real run (`seo/runs/2026-12-09.md` on
`main`: 14 content gaps, 1 wording finding, 31 technical findings, 257 pages crawled). An earlier draft
rested on a pre-fix run with a different gap list; none of its pieces carry over unchecked. The loop in
`docs/SEO-ENGINE.md` follows this plan; the engine's later runs update it.

## What this rests on

- **No Search Console data yet** (property created 09.12.2026). The gaps come from Google
  autocomplete, so they show what buyers type, not how often. Priority below is by buyer value and
  how close each topic is to what the product does today.
- **One guide system, already built.** Embark has `/embark/guides/` (8 approved guides, one MDX file
  each in `content/embark/guides/`, `status: draft` renders `noindex` until a founder approves).
  Platform and Wheelhouse have no guides yet. They get the same system, generalised to
  `content/<product>/guides/` and `/<product>/guides/<slug>/`, never a second engine.
- **Every guide in every language the site serves (David, 09.12.2026).** Buyers search in many
  languages. The site already serves 25 locales through the Language Hub, and guide pages already
  render under each locale, but in English and `noindex`. This replaces the English-only part of
  Kris's 30.11.2026 decision; his other decision, that a founder approves drafts before they are
  indexed, stays.
- **One translation method:** guides are translated through the Language Hub (`portlink-l10n`), the
  same pipeline as the rest of the site, never by hand per page. A locale's copy of a guide is
  indexed, with hreflang to every other language, only once its translation passes the Hub's checks;
  until then it keeps rendering `noindex`.
- **The engine searches in every language too.** Seeds and Google autocomplete are read per locale
  (translated seeds, `hl` per language), so gaps in German or Spanish are found the same way as
  English ones.

## 14 gaps and 1 wording finding, grouped into 11 pieces by search intent

Each closest page was read before deciding. A gap becomes a new guide only when no live page answers
it. Where a live page already holds the content and only misses the words, the piece is a wording
change on that page, never a second page on the same topic.

| # | Piece | Type | Gaps it answers | Product | Batch |
|---|---|---|---|---|---|
| 1 | How a cruise port call runs and is coordinated: who does what before, during and after a call | pillar guide | port call process; port call coordination | Platform | 1 |
| 2 | `/platform/` title, H1 and description name "port call management software" and "cruise port call management" | wording | port call management software; cruise port call management | Platform | 1 |
| 3 | Software for ship and shipping agents: what the agent's side of a call needs | supporting guide (links to 1) | ship agent software and shipping agent software platform (one gap, two phrases) | Platform | 3 |
| 4 | Managing shore excursions from the cruise line and DMC side | supporting guide (links to 1, to Embark's DMC help page and to the shore excursion guide) | shore excursion management software | Platform | 3 |
| 5 | CRM for ship agencies and maritime companies, and what CRM means in shipping | pillar guide | maritime crm; what is crm in shipping; ship agency crm | Wheelhouse | 2 |
| 6 | A sales pipeline for shipping and port services | supporting guide (links to 5) | shipping sales pipeline | Wheelhouse | 2 |
| 7 | What a booking system for tour guides needs: rosters, languages, private and group departures | new guide (links to the assign guides help page) | tour guide booking system | Embark | 3 |
| 8 | `/embark/for/rib-boat-tours/` title and H1 say "RIB safari booking system" | wording | rib safari booking system | Embark | 1 |
| 9 | `/embark/guides/sell-shore-excursions-to-cruise-passengers/` title, H1 and description say "cruise ship tour booking" (also cuts its 233 character description) | wording | cruise ship tour booking | Embark | 2 |
| 10 | The existing RIB and boat tour booking system guide in Norwegian, title carrying "booking system båtturer" | translation through the Language Hub | booking system båtturer | Embark | 4 |
| 11 | `/nb/embark/` title, H1 or description carry "bookingsystem for turoperatører" | wording (Norwegian strings through the Language Hub) | the wording finding, no gap | Embark | 4 |

Counts: 14 gaps into 11 pieces; the wording finding is piece 11 and answers no gap, so 15 findings in
all. Six new guides (1, 3, 4, 5, 6, 7), four wording changes (2, 8, 9, 11) and one translation (10).
Plus one guide system for two more products, then every guide (the 8 existing Embark guides included) in
all 25 languages.

Why these are wording, not new pages:

- **Pieces 2, 8, 9:** `/platform/` answers 2 of 3 and 3 of 4 words of the port call management
  phrases; `/embark/for/` (whose RIB page is `/embark/for/rib-boat-tours/`, already about RIB safari
  operators) answers 2 of 3 words of "rib safari booking system", and the live "What a RIB or boat tour
  booking system needs" guide already covers the buyer's checklist; the shore excursion guide answers
  2 of 4 words of "cruise ship tour booking" and is exactly the cruise passenger topic. A new page
  on any of them would duplicate a live one.
- **Piece 4 is still a guide:** the live page nearest it, `/embark/help/cruise/answer-dmc-requests-from-portlink/`,
  is the operator answering a DMC's request in Embark. Managing shore excursions as the buyer is a
  different reader and a different product, so it links to that page instead of repeating it.
- **Piece 10 is not a new Norwegian page:** it is the live guide translated, so no second Norwegian
  guide on the same topic exists.

Dropped from the earlier draft: "maritime project management", which the current run no longer
reports. It returns only if a later run finds it.

## Not all at once: batches of at most 3 pieces, a few days apart

Recommended over shipping everything together, because:

- **Each piece needs real product facts and a founder's read.** Six long guides in one pull request is
  a review nobody does well; three is the loop's limit.
- **Judging needs separable changes.** The ledger judges each change on a 28-day window. Pieces
  shipped days apart can be told apart in Search Console; a single drop cannot.
- **Nothing is lost by the spacing.** The property has no ranking history yet, so there is no
  traffic to protect and no deadline.

| Batch | Loop run | Pieces | Why this order |
|---|---|---|---|
| 0 | Thu 10.12.2026 | guides through the Language Hub with per-locale indexing; the engine reads seeds and autocomplete per language | every later piece then ships in all languages at once; not a content piece |
| 1 | Mon 14.12.2026 | 1, 2 and 8, with the guide system generalised to Platform and Wheelhouse and the 8 existing Embark guides translated | the main buyer, the pillar the supporting guides link to, and the cheapest wording wins |
| 2 | Thu 17.12.2026 | 5, 6 and 9 | Wheelhouse gets its hub with its supporting page, plus one wording win |
| 3 | Mon 21.12.2026 | 3, 4 and 7 | supporting guides, once both pillars exist to link to |
| 4 | Mon 28.12.2026 | 10 and 11 | Norwegian pieces, after the Hub's quality gate for Norwegian has run on the translated guides |

After batch 4 the loop goes back to the engine's findings: striking-distance and click-rate fixes
once Search Console has data, and new gaps as they appear. At most 3 pieces per batch.

## How each batch ships

1. The loop drafts the pieces in a fresh worktree: facts from the product docs and live product
   only, Portlink's voice, `humanize` pass, `check:copy-voice`, design system only (rules #39, #51).
2. Guides land as `status: draft`, so they render `noindex` and stay out of the sitemap. Wording
   changes are ready to go live.
3. One pull request per batch, CI green and an independent verifier, then one question to the
   founders: approve the batch. On yes the drafts flip to `approved`, the PR merges, the Netlify
   deploy is confirmed, and every piece is recorded in `seo/ledger.json` with `--record`.
4. 28 days after each batch, the engine judges it; a `worse` verdict is reworked or reverted.
