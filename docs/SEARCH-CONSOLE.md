# Search Console, GA4 and the SEO feed for portlink.app

Entry doc for who owns Portlink's Google search and analytics setup, how an agent reads it, and how
to set it up. Consent and the GA tag itself are in `docs/CONSENT.md`; our own lead tracking is in
`docs/VISITOR-INTELLIGENCE.md` and has nothing to do with Google. The loop that turns this data into
page changes and judges them (`scripts/seo-engine.mjs`) is in `docs/SEO-ENGINE.md`.

## State, measured 09.12.2026

**Search Console is set up and the report runs against Google.** Runbook steps 1 to 4 and 8 were run
on the Mac Studio on 09.12.2026, and so were steps 5 and 7 (GA4 access and the Search Console link).
Step 6 was done the same day through the Admin API (the Analytics screen kept refusing the service
account). Every runbook step is now done.

| Thing | State 09.12.2026 | How it was read |
|---|---|---|
| Portlink Google account | **`adminportlink@gmail.com`** (1Password item "Google - Portlink"). There is no Google account on `admin@portlink.app`: a sign-in with that hint came back as the Gmail account | `gcloud auth login` result |
| Google Cloud project `portlink-seo-agent` | created by that account; `searchconsole`, `siteverification`, `analyticsdata`, `analyticsadmin` enabled | `gcloud services list --enabled` |
| Service account `seo-agent@portlink-seo-agent.iam.gserviceaccount.com` | created, one JSON key, stored in vault Portlink (item `76da22k24z7ml3k4ynp2pp75re`, field `password`), no copy on disk | readback of `client_email` and `project_id` through `secret get` |
| `google-site-verification` TXT on `portlink.app` | present on the apex of the Cloudflare zone `portlink.app` (record `8784d54cc56399dee18eb7a7d8240ec6`); nothing else changed | DNS over HTTPS against `dns.google` |
| Site Verification owners of `dns://portlink.app` | the service account and `adminportlink@gmail.com`. Final: David and Kris both use the shared `adminportlink@gmail.com`, so no personal logins are added (David, 09.12.2026) | response of `webResource` `PUT` |
| Search Console property `sc-domain:portlink.app` | created; the service account is `siteOwner` | `sites.list`, below |
| Sitemap `https://portlink.app/sitemap.xml` | submitted and downloaded, 257 URLs, 0 errors, 0 warnings, 0 indexed so far | report, below |
| GA4 `G-41922W5K8H` (GA account "Portlink AS" `409833482`, property `portlink.app` `556318334`) | Access list: `adminportlink@gmail.com` Administrator and the service account Viewer, nothing else. David's personal `davidbakke85@gmail.com` was removed at his request (Bakke & Co logins stay out of Portlink). The property is linked to Search Console property `portlink.app` (Domain), web stream `15861671503`. The service account reads it: `accountSummaries` lists "Portlink AS" with property `556318334`, and a `runReport` for the last 7 days returned 200 with 1 active user | Analytics Admin: Account access management (reloaded) and Search Console links; Admin and Data API calls as the service account |
| `scripts/seo-report.mjs` | ran against Google unchanged, exit 0 | below |

**The first real run, 09.12.2026 kl. 13.40** (`op run --env-file=.env.op -- node scripts/seo-report.mjs --json`).
The property was created minutes earlier, so the report is empty, as expected for the first days:
Search Console has no rows yet. It is "no data yet", not a failed call.

`sites.list` entry for the service account:

```json
{ "siteUrl": "sc-domain:portlink.app", "permissionLevel": "siteOwner" }
```

Sitemap status:

```json
{
  "path": "https://portlink.app/sitemap.xml",
  "lastSubmitted": "2026-12-09T12:40:00.241Z",
  "lastDownloaded": "2026-12-09T12:40:01.774Z",
  "isPending": false,
  "errors": 0,
  "warnings": 0,
  "contents": [{ "type": "web", "submitted": 257, "indexed": 0 }]
}
```

Query report, period 30.11.2026 to 06.12.2026 against 23.11.2026 to 29.11.2026:

```json
{
  "totals": { "clicks": 0, "impressions": 0, "ctr": 0, "position": null },
  "previousTotals": { "clicks": 0, "impressions": 0, "ctr": 0, "position": null },
  "queries": [],
  "pages": [],
  "empty": true,
  "note": "Search Console returned no rows for this period. The property is readable, so this is \"no data yet\", not a failed call."
}
```

**Chose** `adminportlink@gmail.com` as the owning Google account. **Over** creating a new Google
account on `admin@portlink.app`. **Because** it is the Google login the Portlink vault already holds
and David signed in with it; it is separate from every Bakke account. **Revisit if** the founders
want Google ownership on a `portlink.app` address: create that account, add it as owner of the
project and the property, then remove the Gmail one.

## Who owns what (the target)

- **Google account:** `adminportlink@gmail.com` (1Password vault Portlink, item "Google - Portlink").
  Mail for `portlink.app` is on Domeneshop and there is no Google Workspace, so no Google account
  exists on `admin@portlink.app`.
- **Google Cloud project:** `portlink-seo-agent`, created by that account. **Never reuse
  `bakke-seo-agent`**: that project belongs to Bakke & Co, and the hard separation in `CLAUDE.md`
  applies to Google the same way it applies to Netlify and GitHub.
- **Service account:** `seo-agent@portlink-seo-agent.iam.gserviceaccount.com`. Its key lives in vault
  Portlink and is referenced from `.env.op` as `GOOGLE_SEO_SA_KEY`. It is the identity agents use.
- **Search Console:** the Domain property `sc-domain:portlink.app`, verified by a DNS TXT record, so
  it covers every protocol and subdomain (`platform.portlink.app` included). Owners: the service
  account (it performs the verification) and `adminportlink@gmail.com`, which both founders use.
- **GA4:** GA account "Portlink AS" stays where it is. `adminportlink@gmail.com` is the only Administrator, the
  service account is Viewer, and the property is linked to the Search Console property.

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

## Setup runbook (run 09.12.2026; every step done)

Run on the Mac Studio, where 1Password is signed in. Endpoints and field names below were read from
Google's public discovery documents on 07.12.2026 (`searchconsole` v1, `siteVerification` v1,
`analyticsadmin` v1alpha). The calls in steps 2 to 4 were made on 09.12.2026 and worked as written.
`gcloud` was installed for it (`brew install --cask gcloud-cli`) and run with its own
`CLOUDSDK_CONFIG`, so no other Google login on the machine was touched. Three steps need a person in a
browser and are marked **browser**.

1. **Sign in (browser).** `gcloud auth login adminportlink@gmail.com`, and accept the Google Cloud terms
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
     service account and `adminportlink@gmail.com` (both founders use that account, so no other logins).
4. **Search Console property and sitemap.** As the service account, with scope
   `https://www.googleapis.com/auth/webmasters` (the write scope, used here and nowhere else):
   `PUT https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Aportlink.app`, then
   `PUT .../sites/sc-domain%3Aportlink.app/sitemaps/https%3A%2F%2Fportlink.app%2Fsitemap.xml`.
5. **GA4 access (browser, David).** In Google Analytics, Admin, Account access management for
   "Portlink AS": add `adminportlink@gmail.com` as Administrator. Only David's login can do this today.
6. **GA4 service account.** Signed in as `adminportlink@gmail.com` with scope
   `https://www.googleapis.com/auth/analytics.manage.users`:
   `POST https://analyticsadmin.googleapis.com/v1alpha/accounts/<id>/accessBindings` with
   `{"user":"seo-agent@portlink-seo-agent.iam.gserviceaccount.com","roles":["predefinedRoles/viewer"]}`.
   Done 09.12.2026 this way, returning 200 with the new access binding. The Analytics screen refused the
   service account four times in the first two hours ("This email doesn't match a Google Account"), so
   use the API directly. The token came from the Google OAuth 2.0 Playground
   (developers.google.com/oauthplayground, own scope `analytics.manage.users`, consent as
   `adminportlink@gmail.com` in the app's Browser pane); the Playground grant was revoked in Google
   Account, Linked apps, right after.
7. **Link GA4 to Search Console (browser).** GA Admin, Product links, Search Console links, as
   `adminportlink@gmail.com` (it must be a verified owner in Search Console and Editor or above in GA,
   which steps 3 and 5 give it). The Analytics Admin API has links for Google Ads, BigQuery, AdSense,
   Firebase, DV360 and SA360 and **none for Search Console** (166 methods read, 07.12.2026), so this
   one cannot be scripted.
8. **Prove it.** `op run --env-file=.env.op -- node scripts/seo-report.mjs --json`, and paste the
   `sites.list` entry, the sitemap status and one query report here, with the date. Add the Google
   row to the service table in `CLAUDE.md` at the same time.

## What is inferred, not measured

- That a query with no dimensions returns one total row. The self-test assumes it; the first run
  returned no rows at all, so this is confirmed or corrected by the first run that has data.
- Not in the runbook, learned on 09.12.2026: before step 7 the human account must add the Domain
  property in its own Search Console (search.google.com/search-console, Add property, Domain). It is
  verified at once because step 3 made it an owner, and only then does Analytics list it for linking.

Confirmed on 09.12.2026, no longer inferred: a consumer Google account can create the project and
a service account key with no organisation policy in the way, and `DNS_TXT` is the method name the
Site Verification API accepts for a domain.
