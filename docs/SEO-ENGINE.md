# The SEO engine for portlink.app

Entry doc for the loop that finds what to change on portlink.app to rank better, ships it by pull
request, and judges 28 days later whether it worked. The Google setup it reads through (accounts,
property, service account, runbook) is in `docs/SEARCH-CONSOLE.md`.

## State, 09.12.2026

- `scripts/seo-engine.mjs` runs against Google: service account `siteOwner`, 257 pages crawled,
  74 autocomplete phrases read, 6 gaps, 3 wording findings and 34 technical findings (`seo/runs/2026-12-09.md`).
- Search Console has no rows yet (the property was created on 09.12.2026), so striking, click-rate
  and split-page findings start once data arrives, a few days later.
- The loop runs as the desktop scheduled task `portlink-seo-loop`, Monday and Thursday kl. 07.00.

## What it reads, and nothing else

| Source | Calls | Scope |
|---|---|---|
| Search Console `sc-domain:portlink.app` | `sites.list`, `sitemaps.list`, `searchAnalytics.query` | `webmasters.readonly` |
| GA4 property `556318334` | `runReport` (sessions and key events per page) | `analytics.readonly` |
| portlink.app | `GET /sitemap.xml` and every page in it (title, meta description, headings, robots, main text) | public |
| Google autocomplete | the seeds in `seo/config.json`, one call per seed | public |

The token only carries read-only scopes, so Google refuses any write made with it. The self-test
(`npm run check:seo-engine`, part of `npm run verify`) fails if any other request leaves the process.
The engine never edits the site: it writes text proposals.

```bash
op run --env-file=.env.op -- node scripts/seo-engine.mjs            # digest as text
op run --env-file=.env.op -- node scripts/seo-engine.mjs --json     # schema portlink.seo-run/1
op run --env-file=.env.op -- node scripts/seo-engine.mjs --write    # also seo/runs/<date>.{json,md} and ledger verdicts
node scripts/seo-engine.mjs --selftest                              # no network, no credential
```

Exit 0 means a digest was produced (it may be empty and says so), 1 means Google refused or the
property is not readable, 2 means no credential or a bad argument.

## What it finds

| Kind | Meaning | Action |
|---|---|---|
| `striking` | a query ranking 8 to 20 with at least 20 impressions | strengthen the page that ranks: wording, a section, internal links |
| `ctr` | click rate under half the usual rate for its position | rewrite title and meta description |
| `cannibal` | one query split across pages, the second with at least 15 % of impressions | pick one page, point the others at it |
| `wording` | an on-target phrase that one page's main text answers but its title, headings and description do not | put the phrase in that page's title, H1 or meta description (not a new page) |
| `gap` | an on-target phrase buyers type that no page answers and we do not rank for | a new page or guide |
| `technical` | missing, shared or overlong titles and descriptions, missing or repeated H1, noindex, non-200 | fix the page or drop it from the sitemap |

`score` is the extra clicks over the period if the finding is fixed. Gaps have no volume source,
so they score `null` and rank after scored findings.

**Gap relevance.** Autocomplete returns consumer and off-market phrases next to the useful ones
("company travel booking system", "maritime management salary"). A phrase other than a seed only
becomes a gap when it holds one of its product's `anchors`, one `relevance.intent` word, and no
`relevance.noise` word (all in `seo/config.json`). Terms match whole words with plural and -ing
endings ("tour" hits "tours", never "tourism"; "port" never "portal"); a trailing `*` matches any
ending, for Norwegian compounds.

**Coverage, in three steps.** Every on-target phrase is judged per page, never on the sum of pages, on
stems and the `relevance.synonyms` map ("reservation" counts as "booking", "company" as "operator",
"management" as "coordination", "project" as "task", "sale" as "deal", "ship" and "vessel" as "maritime").

1. **Answered.** One page holds at least 70 % of the phrase's words in its title, H1, H2, meta
   description or URL slug (`thresholds.gapCoverage`): nothing is reported.
2. **`wording`.** Not answered by those fields, but one page's main text holds at least 70 %
   (`thresholds.bodyCoverage`) of the words within about a paragraph of each other. The finding names that
   page (the phrase's own product pages first, the home page last) and says to put the phrase in its title,
   H1 or meta description. "Main text" is what sits inside `<main>` with header, nav, footer, aside, scripts
   and styles cut out; the shared navigation and footer would otherwise make every page cover everything,
   and words scattered over a long page do not make it answer a phrase.
3. **`gap`.** Neither: a new page or guide.

**Language.** Every `wording` and `gap` finding carries the phrase's language (`language`): the
autocomplete language when it is not English, otherwise Norwegian when the phrase holds `æøå` or one of
`relevance.norwegian`, else English. The digest prints it after the phrase, for example "(Norwegian)", and
a Norwegian gap asks for Norwegian copy.

On 09.12.2026 the first version cut 52 raw gaps to 14 by reading only title, headings, description and slug.
Reading the main text as well moved the phrases an existing page already answers out of the gap list: 6
gaps and 3 wording findings remain. The gaps are CRM vocabulary (no page says "CRM") and "port call
process" (no page says it), plus two Norwegian phrases whose words the Norwegian Embark page does not use
("turoperatører", "bookingsystem"). Tune the lists in the config, never in the script; the self-test checks
every rule with examples modelled on live pages.

## The ledger: judging changes

`seo/ledger.json` lists every shipped change with the 28 days of numbers before it shipped:

```bash
op run --env-file=.env.op -- node scripts/seo-engine.mjs --record --url /embark/ --kind title \
  --summary "Title leads with booking system" --pr 123 --query "tour operator booking system"
```

**Judge only on 28-day windows.** A change is judged once 28 days of data after it shipped exist
(Search Console trails about 3 days), against the 28 days before. A run in between leaves it alone.
Verdicts: `keep` (more clicks or a better position), `worse` (clicks or position fell clearly; revert
or rework), `flat` (no clear move). A click change under 3 never counts, so one click on a zero
baseline is `flat`. `--write` stores the verdict on the change.

## The loop

Desktop scheduled task `portlink-seo-loop`, cron `0 7 * * 1,4` (Monday and Thursday kl. 07.00). Each run:

1. Works in a fresh worktree off `origin/main` under `_workspaces/portlink-landing/`, never in the
   main clone.
2. Runs `node scripts/seo-engine.mjs --write` with the key from 1Password and reads the digest.
3. Picks the top findings for one batch (at most 5 changes): scored findings first, then gaps the
   site can answer truthfully. Nothing invented about the product; claims come from the product docs.
4. Drafts the changes in Portlink's voice: titles, meta descriptions, H1s and landing-page wording,
   and new guide pages for gaps. Copy goes through the `humanize` pass and `check:copy-voice`; pages
   use the design system only (CLAUDE.md rules #39 and #51), no per-page CSS. Every new locale
   string goes through the i18n gate.
5. Opens one pull request per batch as `portlink-app-factory` with the run digest and, per change,
   the finding it answers and the query it targets.
6. **Asks David once per batch.** New public copy written on our own initiative is published only
   on his yes; the one question names the pull request and lists the changes in plain words.
7. After his yes, CI green and an independent verifier: squash-merge, confirm the Netlify deploy,
   then `--record` each shipped change and commit the ledger in the next batch.
8. Reports the batch through `work-report portlink`, goal `portlink-seo-engine`.

A run with no new findings opens nothing and only commits the run file with the next batch.

## Files

| Path | What |
|---|---|
| `scripts/seo-engine.mjs` | the engine and its self-test |
| `scripts/seo-report.mjs` | the weekly Search Console report; also exports the credential and call helpers the engine uses |
| `seo/config.json` | site, property ids, seeds, anchors, relevance words, thresholds |
| `seo/ledger.json` | shipped changes with baseline and verdict (created by the first `--record`) |
| `seo/runs/<date>.json`, `.md` | each written run |
