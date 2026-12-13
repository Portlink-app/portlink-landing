# The SEO engine for portlink.app

Entry doc for the loop that finds what to change on portlink.app to rank better, ships it by pull
request, and judges 28 days later whether it worked. The Google setup it reads through (accounts,
property, service account, runbook) is in `docs/SEARCH-CONSOLE.md`.

## State, 09.12.2026

- `scripts/seo-engine.mjs` runs against Google: service account `siteOwner`, 257 pages crawled,
  74 autocomplete phrases read, 14 gaps, 1 wording finding and 31 technical findings (`seo/runs/2026-12-09.md`).
- Search Console has no rows yet (the property was created on 09.12.2026), so striking, click-rate
  and split-page findings start once data arrives, a few days later.
- The loop runs as the desktop scheduled task `portlink-seo-loop`, Monday and Thursday kl. 07.00.

## What it reads, and nothing else

| Source | Calls | Scope |
|---|---|---|
| Search Console `sc-domain:portlink.app` | `sites.list`, `sitemaps.list`, `searchAnalytics.query` | `webmasters.readonly` |
| GA4 property `556318334` | `runReport` (sessions and key events per page) | `analytics.readonly` |
| portlink.app | `GET /sitemap.xml` and every page in it (title, meta description, headings, robots, main text) | public |
| Google autocomplete | the seeds of each market in `seo/config.json`, one call per seed per market, each with that market's `hl` and `gl` (161 calls per run, see Markets) | public |
| Language Hub bundle `vendor/portlink-l10n/content/manifest.json` | file reads only: the manifest, `content/<doc>.mdx` (hash) and the translated files, no network | local files |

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
| `wording` | an on-target phrase that one page's main text answers (all its words together) but its title, headings and description do not | put the phrase in that page's title, H1 or meta description (not a new page) |
| `gap` | an on-target phrase buyers type that no page of its language answers and we do not rank for | a new page or guide; the finding names the closest page when one answers most of the words |
| `technical` | missing, shared or overlong titles and descriptions, missing or repeated H1, noindex, non-200 | fix the page or drop it from the sitemap |
| `locale` | a doc whose translated copies are not indexable: hub state below the indexing bar, tier B waiting for native review, English changed since translation (`stale`), translated file missing, or a market locale with no copy. One finding per doc, listing each locale with its state and reason | retranslate and pass the hub judge, get the native review, re-sync the hub |

A `locale` finding has score `null` and ranks last; the digest shows it as "Translations not indexable"
and `--json` carries it in `findings` with `doc` and `locales: [{locale, state, reason}]`. It judges a
copy the way `lib/i18n/content-locales.ts` serves it: indexable in the manifest, `enSourceHash` equal to
the SHA-256 of `content/<doc>.mdx`, and the translated file present. `gap` and `wording` findings of a
market carry that language (`language`, e.g. German).

`score` is the extra clicks over the period if the finding is fixed. Gaps have no volume source,
so they score `null` and rank after scored findings.

**Gap relevance.** Autocomplete returns consumer and off-market phrases next to the useful ones
("company travel booking system", "maritime management salary"). A phrase other than a seed only
becomes a gap when it holds one of its product's `anchors`, one `relevance.intent` word, and no
`relevance.noise` word (all in `seo/config.json`). Terms match whole words with plural and -ing
endings ("tour" hits "tours", never "tourism"; "port" never "portal"); a trailing `*` matches any
ending, for Norwegian compounds.

**Coverage, in three steps.** Every on-target phrase is judged per page, never on the sum of pages, in
its own language only, on the phrase's content words after stemming. The same three tests run for English and Norwegian.
Generic intent words ("software", "system", "app", "tool", "platform", "solution", plural forms too) and
lone letters ("e" in "e-bike") are transparent, on the phrase and on the page: they are dropped without
breaking adjacency, so the headline "Booking software for snowmobile tours." holds booking, snowmobile
and tour touching, exactly as "snowmobile tour booking" does. Every other stop word, "and", "or" and
punctuation still break a phrase.

- **Language.** English phrases are judged only against unprefixed pages, Norwegian ones only against
  `/nb/` pages (every other market locale against its own `/<locale>/` folder, never against English pages; only English
  and Norwegian are stemmed). A
  phrase is Norwegian when the autocomplete language is not English, or it holds `æøå` or one of
  `relevance.norwegian`. The Norwegian side has a light stemmer (`-ene`, `-ane`, `-er`, `-en`, `-et`, `-a`,
  `-e`) and reads compounds: a phrase word matches as the start or end of a longer compound (4+ letters), as
  two adjacent words ("båt tur" for "båttur"), and across a hyphen-elided compound ("tur- og
  aktivitetsoperatører" also reads "turoperatør"); "-system" is dropped like the English stop word.
- **Pages that never count.** Status other than 200, `noindex`, and anything under `relevance.skipPaths`
  (`/customers/`, `/privacy/`, `/terms/`, `/legal/`, `/cookies/`): a case study or legal page neither
  answers a phrase nor receives a wording finding.
- **Together, not scattered.** The words must sit in ONE passage (a title, one heading, the description,
  the URL slug, or one block of the main text between block tags and sentence punctuation) and either
  touch in any order (only a space, hyphen, preposition or article between them: "Manage maritime tasks"
  answers "maritime task management"; "the port agent and ship master" never answers "ship agent"), or sit in the
  phrase's own order with at most `thresholds.phraseGap` (2) other words between them. On the phrase's own
  product pages, wording evidence may also be the phrase's order inside one sentence up to
  `thresholds.ownPageGap` (8) words apart. In the main text of another product's page the phrase's own
  order is required ("Manage vessel capacity" on an Embark page never answers Wheelhouse's "vessel
  management system").
- **Vertical pages.** `relevance.verticals` names a family of landing pages (Embark: `/embark/for/`) and
  the product's generic words (tour, booking, reservation, operator, company). A vertical page answers every
  phrase of its product whose other words all sit together in its URL slug, title or H1: "zipline tour
  booking software" is answered by `/embark/for/zipline-adventure-parks/`, "ski touring booking software" by
  `/embark/for/ski-touring/`, "canoe tour booking software" by `/embark/for/kayak-tours/` (title "Sea Kayaking
  & Canoe Tours"); "tour guide booking system" and "rib safari booking system" have a word no vertical
  names and stay gaps.
- **Cards, teasers and tickers are not text.** A main-text passage never counts as a page's text when it is
  (a) 25 or more characters and equals part of ANOTHER page's title, heading or description; (b) starts with
  another page's title (whole, or the part before " · " or " | ") or H1 of 12 or more characters (a related-article
  card prints title, then description); (c) contains another page's meta description of 25 or more characters
  (cut from the text before it is split, whitespace and case ignored, so a description with its own full stops goes
  whole); or (d) is a ticker or marquee: 5 or more words of which more than half start with a capital letter
  ("Port calls Voyage planning PDA to FDA Departures Quay check-in Direct bookings Boards Pipeline" on `/`). On the
  home page, which summarises every product in lists ("Shared port-call records, voyage planning, PDA to FDA
  review"), a comma also ends a passage. A page's own title, headings and description are never cut from its own
  text. (Every vertical page shows the RIB booking guide's description as a card, which must not make
  `/embark/for/fishing-charters/` "answer" kayak tour booking.)
- **Link words and lists.** Prepositions, articles, possessives (your, our, my) and the intent words (software,
  system, app, tool) join two words ("the booking widget to your website" holds booking, widget, website
  touching). A list of single-word names ("FareHarbor, Bokun, Rezdy and Checkfront") reads in any order: a
  comma, "and", "or", "vs" or "&" between two items of one word each does not break; items of two or more words
  never join ("the port agent and ship master" still never answers "ship agent").
- **Synonyms.** `relevance.variants` merges only true equivalents, everywhere: forms of one word ("managing",
  "management" are "manage"; "coordination" is "coordinate") and the trade abbreviation "shorex" = "excursion".
  Plurals and -ing forms meet through the stemmer. `relevance.productSynonyms` holds concept-level
  equivalences, each scoped to one product and justified in the config: Embark (reservation = booking,
  company = operator), Wheelhouse (marine = maritime, project = task). "ship", "vessel" and "shipping" are
  never folded into "maritime", and "management" is never "coordination": ship management is a different market.

1. **Answered.** One head field of one page holds at least 70 % of the phrase's words
   (`thresholds.gapCoverage`) together as above: nothing is reported.
2. **`wording`.** Not answered by a head field, but one passage of one page's main text holds all of
   them (`thresholds.bodyCoverage` is 1). The finding names ONE page, chosen in this order: (1) the share of
   the phrase's words held together by one head field (title, heading, description, slug; a vertical page
   counts as 1 for its own vertical) first, highest wins; then (2) a page of the phrase's own product; then
   (3) the share of words in the main text; then (4) the home page last; then (5) specificity: the deeper URL
   beats its hub. Then the dedicated-page rule: if one head field of another page holds EVERY word of the
   phrase, even apart ("Create your first tour and its prices" for "prices tour"), that page takes the finding
   over (own product first, home last, then more main text, then the deeper URL). It never turns a gap into a
   wording finding. The finding says to put the phrase in the title, H1 or meta description. "Main text"
   is what sits inside `<main>` with header, nav, footer, aside, scripts and styles cut out. Findings with
   the same page and the same set of words are one finding that lists every phrase.
3. **`gap`.** Neither: a new page or guide. Gaps with the same product, language and words are one
   finding. When a page answers at least half of the words (and two of them) and holds at least one word found
   on fewer than 60 % of all pages, the action names it ("Closest page today: ..."). Closest page ranking:
   the share of words held by one head field first, then a page of the phrase's own product (the home page
   last), then the page whose headline fields hold the rarest of the phrase's words (a word on few pages,
   "cruise", outweighs "tour"; words only in the text count half), then main text, then the deeper page.
   So "cruise ship tour booking" points to `/embark/guides/sell-shore-excursions-to-cruise-passengers/`, not to
   `/embark/help/`, an index that repeats the guide's headline.

Every `wording` and `gap` finding carries the phrase's `language`; the digest prints it after the phrase,
for example "(Norwegian)", and a Norwegian gap asks for Norwegian copy.

**Regression guard.** `seo/fixtures/live-pages-2026-12-09.json` holds every unprefixed and `/nb/` page of
the live sitemap as crawled on 09.12.2026 with `--snapshot`: 73 pages, all 200, among them the 20 vertical
pages under `/embark/for/`. Other locales are not stored (the engine judges a phrase only against its own
language). The self-test judges phrases against it with the real config (103 checks in all):
"ship management software", "vessel management system", "maritime crm" and "port call process" are gaps;
"maritime project management software" is covered by the `/wheelhouse/` description ("Manage maritime tasks
..."), and a gap if "project" were not scoped to Wheelhouse; "bookingsystem for turoperatører" is a wording
finding on `/nb/embark/`, and moves to `/nb/` (never an English page) if `/nb/embark/` is removed;
"shipping sales pipeline" is a gap because `/wheelhouse/` never says ship or shipping; "<vertical> tour
booking software" and "... system" are covered by that vertical's own page for snowmobile, zipline, ski
touring, bike, rafting, food and kayak, and by no other vertical; "kayak tour booking software" never
targets `/embark/for/fishing-charters/`; no wording finding ever targets `/customers/`; no two findings share
a target page and word set. An adversarial set of 41 buyer phrases (Embark, Platform, Wheelhouse,
Norwegian), each read against the live text, pins its expected outcome. Sixth-review pins: "qr ticket check-in software" targets the QR check-in help page, "discount code booking system" the discount codes help page, "bokun fareharbor software" is covered by the FareHarbor and Bokun guide, "website widget booking system" names the widget guide, "port call planning software" is never a wording finding on `/`; a title sweep (93 phrases built from the titles of every Embark help, guide, capacity, Platform, Wheelhouse and Portlink page) has no wording finding off its own page; synthetic cards, tickers, lists and head-fit ranking are pinned. Refresh the fixture with
`node scripts/seo-engine.mjs --snapshot seo/fixtures/live-pages-<date>.json --page / --page /wheelhouse/ ...`
(one `--page` per sitemap URL without a foreign locale prefix) and re-decide the expectations from the new text.

History. On 09.12.2026 the first version cut 52 raw gaps to 14 by reading only title, headings,
description and slug. Reading the main text, then judging language, passage and scoped synonyms (this
version) leaves 14 gaps and 1 wording finding in the same run (31 technical findings; 257 pages crawled, 74
phrases read); the fifth and sixth reviews' fixes (intent words transparent, vertical pages, cards and tickers, headline-fit targets, closest page)
change no count in that run, only the closest-page pointers, because the live autocomplete never offered the
vertical phrases; the self-test pins them. The gaps are CRM vocabulary (no page says
"CRM"), "port call" with management, process or coordination (no page says them next to "port call"), "ship
agent" (the pages say "port agent"), "shipping sales pipeline", "tour guide", "cruise ship tour" and "rib
safari booking system" (`/embark/for/rib-boat-tours/` says "Booking software for RIB boat tours", not
"safari"), and one Norwegian phrase ("booking system båtturer": no Norwegian page says "båttur"). Tune the
lists in the config, never in the script; the self-test checks every rule with examples modelled on live pages.

## Markets

`seo/config.json` `markets` lists `{locale, hl, gl}` for `en` (`gl` no, as before) and the 11 site
locales: nb no, sv se, da dk, fi fi, de de, fr fr, es es, it it, pt pt, nl nl, pl pl. Per product,
`seedsByLocale` and `anchorsByLocale` hold the local phrasing and anchors (embark has all 11);
`relevance.intentByLocale`, `noiseByLocale` and `stopByLocale` add local intent, noise and filler
words. Each locale also gets the hub-chosen `keyword` of every doc copy in the manifest as a seed, with no
config edit. A product without seeds for a locale makes no calls for that market. A local seed that the
English market already asks (the two Norwegian ones in embark's `seeds`) is not asked a second time.

- English behaviour is unchanged: English seeds, `anchors`, stem and scoped-synonym coverage over the
  unprefixed pages.
- A non-English phrase is on target with a local anchor plus an intent word (English loan words such as
  "software" and "app" count) and no noise word, matched as whole Unicode words.
- Each suggestion carries its market's `hl` and `locale`, so the language-aware matching above applies:
  it is covered only by pages under `/<locale>/`. Norwegian keeps its stemmer and compound rules.
- **No stemmer for sv, da, fi, de, fr, es, it, pt, nl, pl.** Their phrases and pages are read as
  diacritic-folded Unicode words, `stopByLocale` filler words dropped (transparent between two words),
  each word cut to six letters so plain inflections ("buchung", "buchungen") meet, then matched exactly:
  no compound splitting, no synonyms. That can only under-match, so such a language reports more gaps and
  never counts as covered by English pages. A real stemmer for a language replaces its branch in
  `tokensLoc`.
- **Call count:** one request per seed per market, 250 ms apart: 161 on 09.12.2026 (24 English, 137
  local), about a minute, up from 24. The self-test makes no real call.

**Chose:** one autocomplete market per locale (`hl` = language, `gl` = its home country), judged by that
locale's anchors and covered by that locale's pages. **Over:** English-only autocomplete with a
translated gap list; one `hl` with many `gl`s. **Because:** buyers type local phrasing ("buchungssystem
touranbieter") that translation of an English gap never produces, and an English page does not answer
a German search. **Revisit-if:** Search Console shows real queries per locale (then seed from those and
drop autocomplete for that locale), a locale gets a stemmer, or a locale needs two countries (add a
second market row with the same `locale`).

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
3. Follows `docs/SEO-CONTENT-PLAN.md` while it has open batches, then picks the top findings for one batch (at most 3 pieces): scored findings first, then gaps the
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
| `seo/config.json` | site, property ids, markets, seeds and anchors (also per locale), relevance words, scoped synonyms, thresholds |
| `seo/fixtures/live-pages-2026-12-09.json` | 73 live pages (unprefixed and `/nb/`) as crawled, the regression fixture of the self-test |
| `seo/ledger.json` | shipped changes with baseline and verdict (created by the first `--record`) |
| `seo/runs/<date>.json`, `.md` | each written run |
| `vendor/portlink-l10n/` | the Language Hub bundle: UI messages and translated articles with their quality state. Refresh it with `npm run l10n:sync` (hub checkout at `../portlink-l10n`, or set `L10N_HUB`); it re-verifies the checksums. A translated article is indexable only at the state the hub policy allows and only while its English source hash matches |
