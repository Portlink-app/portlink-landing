# portlink.app article plan from the SEO engine

Drafted 09.12.2026 from the engine's first real run (`seo/runs/2026-12-09.md`: 14 content gaps after
the relevance and coverage filters, 34 technical findings). The loop in `docs/SEO-ENGINE.md` follows
this plan; the engine's later runs update it.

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

## The 14 gaps, grouped into one piece per search intent

| # | Piece | Type | Gaps it answers | Product |
|---|---|---|---|---|
| 1 | The cruise port call, step by step: who does what before, during and after a call | pillar guide | port call process, port call management software | Platform |
| 2 | Port call coordination page wording: title, H1 and description name "port call coordination" | wording | port call coordination | Platform |
| 3 | Software for port and shipping agents: what the agent's side of a call needs | supporting guide (links to 1) | shipping agent software platform | Platform |
| 4 | Running shore excursions from the cruise line's side | supporting guide (links to 1, and to Embark's guide for operators) | shore excursion management software | Platform |
| 5 | CRM for ship agencies and maritime companies, and what CRM means in shipping | pillar guide | maritime crm, ship agency crm, what is crm in shipping | Wheelhouse |
| 6 | A sales pipeline for shipping and port services | supporting guide (links to 5) | shipping sales pipeline | Wheelhouse |
| 7 | Project and task management for maritime teams | supporting guide (links to 5) | maritime project management (software), marine project management software | Wheelhouse |
| 8 | Norwegian Embark guide and page wording carry "bookingsystem for turoperatører" and "båtturer" (the existing booking-system guide, translated, plus the page title) | translation and wording | bookingsystem for turoperatører, booking system båtturer | Embark |

Five new guides, two wording changes and one guide system for two more products, then every guide
(the 8 existing Embark guides included) in all 25 languages.

## Not all at once: three batches, a few days apart

Recommended over shipping everything together, because:

- **Each piece needs real product facts and a founder's read.** Five long guides in one pull
  request is a review nobody does well; two or three is.
- **Judging needs separable changes.** The ledger judges each change on a 28-day window. Pieces
  shipped days apart can be told apart in Search Console; a single drop cannot.
- **Nothing is lost by the spacing.** The property has no ranking history yet, so there is no
  traffic to protect and no deadline.

| Batch | Loop run | Pieces | Why first |
|---|---|---|---|
| 0 | Thu 10.12.2026 | guides through the Language Hub with per-locale indexing; the engine reads seeds and autocomplete per language | every later piece then ships in all languages at once |
| 1 | Mon 14.12.2026 | guide system for Platform and Wheelhouse, piece 1 (pillar), 2 and 8, plus the 8 existing Embark guides translated | the main buyer, the cheapest wins, and guides that are already approved |
| 2 | Thu 17.12.2026 | piece 5 (pillar) and 6 | Wheelhouse gets its hub before its supporting pages |
| 3 | Mon 21.12.2026 | pieces 3, 4 and 7 | supporting guides, once both pillars exist to link to |

After batch 3 the loop goes back to the engine's findings: striking-distance and click-rate fixes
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
