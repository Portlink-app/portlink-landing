# Search Console, GA4 and the SEO feed for portlink.app

Entry doc for who owns Portlink's Google search and analytics setup, how an agent reads it, and how
to set it up. Consent and the GA tag itself are in `docs/CONSENT.md`; our own lead tracking is in
`docs/VISITOR-INTELLIGENCE.md` and has nothing to do with Google.

## State, measured 07.12.2026

**Nothing on the Google side exists yet.** This page and `scripts/seo-report.mjs` were written from
a cloud session that had no Google login and no 1Password, so the setup below is a runbook that has
not been run. Whoever runs it replaces this section with what they measured.

| Thing | State 07.12.2026 | How it was read |
|---|---|---|
| `google-site-verification` TXT on `portlink.app` | **absent** (the only TXT is the Domeneshop SPF record) | DNS over HTTPS against `dns.google` and `cloudflare-dns.com` |
| `https://portlink.app/sitemap.xml`, `robots.txt` | live, 200 | fetched |
| Google Cloud project `portlink-seo-agent` | **not created** | no Google credential in the session, so not looked up either |
| Search Console property `sc-domain:portlink.app` | **not created** | follows from the missing TXT record |
| GA4 `G-41922W5K8H` (GA account "Portlink AS") | live behind consent, owned by David's personal Google login only | `lib/analytics.ts`, `docs/CONSENT.md` |
| `scripts/seo-report.mjs` | written; self-test 10 of 10 against a local stand-in; **never run against Google** | `npm run check:seo-report` |

## Who owns what (the target)

- **Google account:** `admin@portlink.app`, a Google account on a non-Google mailbox (mail is on
  Domeneshop, there is no Google Workspace). Password in 1Password vault Portlink.
- **Google Cloud project:** `portlink-seo-agent`, created by that account. **Never reuse
  `bakke-seo-agent`**: that project belongs to Bakke & Co, and the hard separation in `CLAUDE.md`
  applies to Google the same way it applies to Netlify and GitHub.
- **Service account:** `seo-agent@portlink-seo-agent.iam.gserviceaccount.com`. Its key lives in vault
  Portlink and is referenced from `.env.op` as `GOOGLE_SEO_SA_KEY`. It is the identity agents use.
- **Search Console:** the Domain property `sc-domain:portlink.app`, verified by a DNS TXT record, so
  it covers every protocol and subdomain (`platform.portlink.app` included). Owners: the service
  account (it performs the verification), `admin@portlink.app`, and the Google logins David and Kris
  name for themselves.
- **GA4:** GA account "Portlink AS" stays where it is. `admin@portlink.app` becomes Administrator, the
  service account becomes Viewer, and the property is linked to the Search Console property.

## The weekly report (the agent feed)

```bash
op run --env-file=.env.op -- node scripts/seo-report.mjs          # table
op run --env-file=.env.op -- node scripts/seo-report.mjs --json   # one JSON document
node scripts/seo-report.mjs --days 28 --limit 50 --end 2026-12-04
```

- **Read-only.** The token carries only `webmasters.readonly`, and the script sends three calls:
  `sites.list`, `sitemaps.list`, `searchAnalytics.query`. The self-test fails on any other request.
- **Default period:** the 7 days ending three days ago, because Search Console trails real time by
  two to three days. The equally long period before it is reported next to it.
- **Exit codes:** 0 a report was printed, 1 Google refused or the property is not readable, 2 no
  credential or a bad argument (nothing measured).
- **Empty is not failed.** A new property has no rows for the first days. The report says
  `"empty": true` with a note, and only after it has proved the property is in `sites.list` for the
  service account. A missing permission exits 1 instead of printing zeros.

`--json` prints schema `portlink.seo-report/1`:

| Field | Meaning |
|---|---|
| `site`, `serviceAccount`, `permissionLevel` | which property was read, as whom, with what access |
| `period`, `previousPeriod` | `start`, `end` (inclusive, `YYYY-MM-DD`), `days` |
| `totals`, `previousTotals` | `clicks`, `impressions`, `ctr` (0 to 1), `position` (average, `null` when there is no data) |
| `queries[]` | `query` plus the four metrics, highest clicks first, up to `--limit` (25) |
| `pages[]` | `page` (full URL) plus the four metrics |
| `sitemaps[]` | `path`, `lastSubmitted`, `lastDownloaded`, `isPending`, `errors`, `warnings`, `contents[]` with `submitted` and `indexed` |
| `empty`, `note` | `true` and an explanation when Search Console returned no rows |

## Setup runbook (not run yet)

Run on the Mac Studio, where 1Password is signed in. Endpoints and field names below were read from
Google's public discovery documents on 07.12.2026 (`searchconsole` v1, `siteVerification` v1,
`analyticsadmin` v1alpha); the calls themselves have not been made. Three steps need a person in a
browser and are marked **browser**.

1. **Sign in (browser).** `gcloud auth login admin@portlink.app`, and accept the Google Cloud terms
   at console.cloud.google.com the first time.
2. **Project, APIs, service account.**
   ```bash
   gcloud projects create portlink-seo-agent --name="Portlink SEO agent"
   gcloud services enable searchconsole.googleapis.com siteverification.googleapis.com \
     analyticsdata.googleapis.com analyticsadmin.googleapis.com --project portlink-seo-agent
   gcloud iam service-accounts create seo-agent --project portlink-seo-agent --display-name="SEO agent"
   gcloud iam service-accounts keys create "$TMPDIR/seo-agent.json" \
     --iam-account seo-agent@portlink-seo-agent.iam.gserviceaccount.com
   ```
   Store the key file's JSON in vault Portlink, delete the file, then uncomment `GOOGLE_SEO_SA_KEY`
   in `.env.op` with the new item's id. Leave the line commented until the item exists: a reference
   that does not resolve makes `op run` fail, and `npm run dev` runs through `op run`.
3. **Verify the domain.** As the service account, with scope
   `https://www.googleapis.com/auth/siteverification`:
   - `POST https://www.googleapis.com/siteVerification/v1/token` with
     `{"site":{"type":"INET_DOMAIN","identifier":"portlink.app"},"verificationMethod":"DNS_TXT"}`
     returns `google-site-verification=...`.
   - Add that as a TXT record on the apex of the **`portlink.app` zone only** in Cloudflare. The
     token and its trap (seven unrelated zones on the same token) are in `portlink-platform`
     `CLAUDE.md`, Connections. This adds a record and changes none; the "DNS for portlink.app is
     David only" row in `CLAUDE.md` is why it is done only on his instruction (given 07.12.2026).
   - `POST https://www.googleapis.com/siteVerification/v1/webResource?verificationMethod=DNS_TXT`
     with the same `site` object. The service account is now the verified owner of `dns://portlink.app`.
   - Add the human owners: `PUT .../webResource/dns%3A%2F%2Fportlink.app` with `owners` listing the
     service account, `admin@portlink.app` and the logins David and Kris name.
4. **Search Console property and sitemap.** As the service account, with scope
   `https://www.googleapis.com/auth/webmasters` (the write scope, used here and nowhere else):
   `PUT https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Aportlink.app`, then
   `PUT .../sites/sc-domain%3Aportlink.app/sitemaps/https%3A%2F%2Fportlink.app%2Fsitemap.xml`.
5. **GA4 access (browser, David).** In Google Analytics, Admin, Account access management for
   "Portlink AS": add `admin@portlink.app` as Administrator. Only David's login can do this today.
6. **GA4 service account.** Signed in as `admin@portlink.app` with scope
   `https://www.googleapis.com/auth/analytics.manage.users`:
   `POST https://analyticsadmin.googleapis.com/v1alpha/accounts/<id>/accessBindings` with
   `{"user":"seo-agent@portlink-seo-agent.iam.gserviceaccount.com","roles":["predefinedRoles/viewer"]}`.
7. **Link GA4 to Search Console (browser).** GA Admin, Product links, Search Console links, as
   `admin@portlink.app` (it must be a verified owner in Search Console and Editor or above in GA,
   which steps 3 and 5 give it). The Analytics Admin API has links for Google Ads, BigQuery, AdSense,
   Firebase, DV360 and SA360 and **none for Search Console** (166 methods read, 07.12.2026), so this
   one cannot be scripted.
8. **Prove it.** `op run --env-file=.env.op -- node scripts/seo-report.mjs --json`, and paste the
   `sites.list` entry, the sitemap status and one query report here, with the date. Add the Google
   row to the service table in `CLAUDE.md` at the same time.

## What is inferred, not measured

- That a consumer Google account can create a project and a service account key without an
  organisation policy in the way. If key creation is refused, do not work around it: report it.
- That `DNS_TXT` is the method name the API accepts for a domain (Google's reference says so; the
  discovery text says only "DNS").
- That a query with no dimensions returns one total row. The self-test assumes it; the first real
  run confirms or corrects it.
