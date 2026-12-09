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

## Publishing and distribution standard (decided 09.12.2026)

Publish the full article on **portlink.app**, once, using the existing product guide engine:
`/<product>/guides/<slug>/` for English and `/<locale>/<product>/guides/<slug>/` for translations.
`product` is `platform`, `wheelhouse` or `embark`. Keep all existing Embark URLs. A shared
`/resources/` index provides discovery across products; it links to canonical guides and never
renders a second copy of their bodies. Product navigation also links to its own guide index.

This is a publishing decision and batch acceptance contract, not a claim that the new resource,
author, topic or feed routes already exist. Build those shared discovery features from the existing
MDX registry before publishing the first new article batch. Generalise that registry once for
Platform and Wheelhouse. No second CMS, article store, translation pipeline or design system.

### Three established travel software references, inspected 09.12.2026

These are observations from the linked public index and article HTML, not a claim that every
competitor page follows the same rules. Article markup and feed discovery were checked directly.

| Reference | Publishing structure and links | Categories and authors | RSS, schema and languages | Distribution evidence |
|---|---|---|---|---|
| [Bókun blog](https://www.bokun.io/blog), [sample article](https://www.bokun.io/xola-alternatives) | Resources navigation leads to `/blog`; sampled article is `/<slug>`, with contextual product and related-guide links. | Topic filters on the index; a named byline links to [an author path](https://www.bokun.io/author/sjefferies), which redirects to the homepage in the live check. A working author archive was not verified. | Article JSON-LD and `/feed` discovery. Sample has `en`, `it`, `es`, `x-default` alternates. | Company LinkedIn link; [Bókun Tide](https://www.bokun.io/tide) is a recurring editorial destination. Newsletter delivery was not verified. |
| [FareHarbor blog](https://marketing.fareharbor.com/blog/), [sample article](https://fareharbor.com/blog/when-is-ota-commission-worth-it-for-tour-operators-fareharbor/) | Resources navigation includes blog, guides and webinars. Marketing host canonical points to `fareharbor.com/blog/`; articles use `/blog/<slug>/`. Product CTA and related articles. | Hierarchical `/blog/category/` pages; sample shows categories and date, no author-page link. | RSS discovery at `marketing.fareharbor.com/feed/`; Article and NewsArticle markup. No hreflang observed on sample. | Company LinkedIn, community, webinars and events linked. Newsletter delivery was not verified. |
| [Rezdy blog](https://rezdy.com/blog/), [sample article](https://rezdy.com/blog/what-s-an-online-reservation-system-and-do-you-need-it/) | Own-domain `/blog/<slug>/`; article links to product pages and related practical reading. | News category destination observed; no author-page link on sample, although schema includes Person. | Article JSON-LD. No RSS discovery or hreflang in sampled HTML; feed availability not established. | Company LinkedIn and article sharing links. An [earlier article](https://rezdy.com/blog/automated-emails-for-tour-operators/) invites newsletter subscription; current sending cadence was not verified. |

The common pattern is owned editorial content connected to product pages, supported by discovery
and distribution. There is no single mandatory blog URL convention. Google's
[URL guidance](https://developers.google.com/search/docs/crawling-indexing/url-structure) supports
readable, descriptive URLs; it does not require migrating established guide URLs into `/blog/`.

### Decision and alternatives

Scores are editorial judgement, 1 (weak) to 5 (strong), against Portlink's measured existing guide
engine, three product audiences and verified locale pipeline. They are not traffic predictions.

| Direction | Reader discovery | Product relevance | URL continuity | Translation consistency | Editorial ownership | Total |
|---|---:|---:|---:|---:|---:|---:|
| Shared resources index plus canonical product guides | 5 | 5 | 5 | 5 | 5 | 25 |
| Move every guide to one flat `/blog/<slug>/` | 5 | 4 | 2 | 5 | 5 | 21 |
| Publish full articles primarily on LinkedIn or a newsletter platform | 3 | 3 | 1 | 2 | 2 | 11 |

**Chose:** one owned resources index, with canonical guides under each product and short off-site
excerpts linking back. **Over:** migrating current guides into a flat blog, isolated product blogs,
or using social/newsletter platforms as the primary archive. **Because:** readers can discover the
whole Portlink knowledge base while each article stays tied to the product and buyer it serves;
existing URLs and the one translation engine remain authoritative. **Revisit-if:** verified reader
research shows product categories prevent discovery, or a substantial non-product editorial
programme needs a distinct content type. A later move requires a redirect map and measured search
impact, never duplicate indexable copies.

### Required publishing contract for every batch

1. **Discovery and categories:** `/resources/` lists all approved, indexable guides with product and
   topic filters. `/resources/topics/<topic>/` provides a useful introduction and relevant articles;
   use the same registry for all lists. Initial topics: port operations, maritime sales, and tour
   operations. Product guide indexes remain `/<product>/guides/`. Localized versions use the
   existing locale prefix and Hub translations. Empty or unreviewed category pages stay out of the
   sitemap and noindex. No indexable filter-query permutations.
2. **Authors:** every article visibly names its actual author, publication date and meaningful
   update date. Initially use the truthful organization byline **Portlink editorial team**, with
   `/resources/authors/portlink-editorial-team/` explaining editorial responsibility, product fact
   checking and translation review. Use Organization schema. Add personal author pages only for
   real, participating authors with approved biographies; never invent expertise or a reviewer.
3. **Feeds:** `/resources/feed.xml` contains approved English articles; each published language has
   `/<locale>/resources/feed.xml` containing only its indexable translations. Emit RSS 2.0 with
   stable canonical-URL GUIDs, title, short excerpt, canonical link, actual publication date and
   language. Advertise the relevant feed with `rel="alternate" type="application/rss+xml"` on
   resource and guide pages. A feed contains links and excerpts, not duplicate article pages.
4. **Article schema:** maintain `Article` JSON-LD for guides, `TechArticle` for procedural help,
   and `BreadcrumbList`. Include headline, description, representative image, accurate
   `datePublished` and `dateModified`, `inLanguage`, canonical `mainEntityOfPage`, author profile URL
   and Portlink AS publisher. Values must match visible content. Follow Google's
   [Article guidance](https://developers.google.com/search/docs/appearance/structured-data/article).
5. **Internal links:** each guide links to its product page, parent guide index, relevant pillar
   and at least one genuinely useful related guide or help article where available. Add a link
   from the relevant existing product or pillar page back to the new guide. Cross-product links
   follow reader intent; no forced links or orphan articles. Keep help procedures in `/help/`.
6. **Languages:** start with English plus the 11 tier A locales `nb`, `sv`, `da`, `de`, `fr`, `es`,
   `it`, `pt`, `nl`, `fi`, `pl`, only as each article passes the Hub gate. Each indexable translation
   has a self-canonical, matching document language, and reciprocal alternates to the exact same
   approved language set, including `en` and `x-default` pointing to English. A fully approved
   tier A article has 13 alternate entries. The other 13 site locales remain supported, with
   English fallback and noindex until their stricter quality gate passes. Do not fabricate
   hreflang links to untranslated or unapproved pages. Follow Google's
   [localized-version guidance](https://developers.google.com/search/docs/specialty/international/localized-versions).
7. **Distribution:** the full, maintained original stays on portlink.app. After live verification,
   prepare one useful LinkedIn excerpt per article and one concise newsletter digest per batch,
   linking to the original with tagged campaign URLs (`utm_source=linkedin` or `newsletter`,
   `utm_medium=social` or `email`, `utm_campaign=seo-YYYY-MM-DD`). These are drafts only. Publishing
   social posts or sending newsletters requires separate explicit founder authorization under
   the messages boundary; approving an article plan or website batch does not authorize sends.
   No paid promotion, scraped mailing lists or automatic full-text syndication.
8. **Measurement:** retain the three-piece maximum and existing 28-day change ledger. Record
   canonical destination, product, topic, author, approved locales and prepared distribution
   drafts for each piece. Separate search outcomes from tagged referral traffic. Verify production
   rendering, links, metadata, locale parity, sitemap membership and feed parsing before recording
   a piece as live. RSS subscription and off-site delivery are not claimed without evidence.

### Loop instructions and implementation order

The existing `portlink-seo-loop` scheduled task is the sole scheduler. It must read this document
from fresh `origin/main` and `docs/SEO-ENGINE.md` every run, reconcile open PRs and completed ledger
entries, and choose the next unfinished planned batch. The maximum is **3 pieces**, including
wording changes. Work already delivered by another session is not drafted again. Calendar dates
above are target run slots, not permission to duplicate completed work or skip prerequisites.

Before the first new article is published: finish the current language PR, generalise the current
MDX registry and guide components for the other products, and ship the shared discovery, author,
topic and feed contract through independent review. These are prerequisites, not extra article
pieces hidden in a batch. Keep each implementation dependency explicitly tracked in the batch PR.
A new route remains a planned destination until its actual production response is verified.

Draft every new article only at `content/<product>/guides/<slug>.mdx`; translations remain in the
Language Hub. Present the whole batch once for founder approval, then independent verdict and CI,
merge, verify the deploy, and record the shipped result. Preserve the approval required for new
article copy. Approval of this plan on 09.12.2026 does not approve unseen future articles or messages.
