# Embark 20-Vertical Ad Campaign Launch Pack

**Date:** 30.11.2026
**Owner:** Portlink AS (Embark acquisition funnel)
**Landing hub:** `https://portlink.app/embark/for/`
**Tracking capture:** Every vertical page captures `vertical`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_term` and `utm_content` in the walkthrough request form (`#access` -> `/api/access`) and carries `vertical` + `template` into self-serve Embark onboarding when enabled.

---

## 1. UTM Query Convention

Use lowercase hyphenated values so campaign attribution stays clean in `/api/access` and analytics:

```text
https://portlink.app/embark/for/<slug>/?utm_source=<channel>&utm_medium=<medium>&utm_campaign=<campaign>&utm_term=<keyword_or_audience>&utm_content=<creative_id>
```

| Parameter | Google Search Example | Meta / Instagram Example | LinkedIn Example |
|---|---|---|---|
| `utm_source` | `google` | `meta` | `linkedin` |
| `utm_medium` | `cpc` | `paid-social` | `paid-social` |
| `utm_campaign` | `embark-verticals-nordic-q4` | `embark-verticals-video-q4` | `embark-operators-eu-q4` |
| `utm_term` | `rib-boat-booking-software` | `no-se-dk-tour-ops` | `tour-operator-founder` |
| `utm_content` | `rsa-h1-capacity` | `reel-quay-checkin` | `single-img-widget` |

---

## 2. Strict Negative Keyword Guard List (Google Ads & Microsoft Ads)

Apply this shared negative keyword list to **every** Embark vertical ad group before launch. These queries represent unbuilt capabilities (per `docs/UNIFIED-LANDING-TRUTH.md`) or non-buyer search intent that wastes budget and attracts misaligned leads:

### Unbuilt / Out-of-Scope Product Features (Block Phrase & Exact)
- `"digital waiver"` / `"waiver app"` / `"liability waiver"` / `"online waiver software"` / `"smartwaiver"`
- `"viator channel manager"` / `"getyourguide api sync"` / `"ota channel manager"` / `"bokun channel manager"` / `"expedia connectivity"`
- `"offline check-in"` / `"offline booking app"` / `"no internet check-in"`
- `"pos hardware"` / `"card reader"` / `"ticket printer"` / `"kiosk hardware"` / `"walk-up terminal"` / `"zettle pos"` / `"sumup terminal"`
- `"apple pay button"` / `"standalone apple pay"`
- `"hotel pms"` / `"property management system"` / `"restaurant reservation"` / `"table booking"` / `"hair salon booking"`

### Non-Buyer / Consumer Intent (Block Broad / Phrase)
- `"tickets"` / `"cheap tickets"` / `"book now near me"` / `"tripadvisor"` / `"reviews"` / `"discount code"` / `"voucher code"`
- `"free"` / `"open source"` / `"excel template"` / `"google sheets template"` / `"pdf template"`
- `"jobs"` / `"salary"` / `"careers"` / `"course"` / `"certification"` / `"license exam"`

---

## 3. All 20 Vertical Launch Sheets

Headline limits follow Google Ads RSA guidance (`<= 30` chars where possible, strict max 30 chars for Google Search headlines; descriptions `<= 90` chars). All copy is truth-bounded: zero claims of live OTA API sync, digital waivers, offline check-in, standalone Apple Pay or POS hardware.

### Cluster A: Maritime & Water

| # | Slug & Live URL | Google Search Headline 1 | Google Search Headline 2 | Google Search Description | Meta Primary Hook |
|---|---|---|---|---|---|
| 1 | `rib-boat-tours`<br>`https://portlink.app/embark/for/rib-boat-tours/` | `RIB Boat Booking Software` | `Lock 12-Seat Hulls Live` | `Direct RIB bookings, skipper mobile check-in, Vipps and Stripe checkout in Embark.` | `Stop double-booking your last two jockey seats. Embark locks 12-seat RIB capacity at checkout and hands skippers a live pontoon manifest.` |
| 2 | `boat-sightseeing`<br>`https://portlink.app/embark/for/boat-sightseeing/` | `Sightseeing Boat Ticketing` | `Fast QR Gangway Boarding` | `Keep vessel certificates accurate, scan QR tickets at the pier and take direct bookings.` | `Board 80 fjord passengers without paper clipboard queues. Run direct web tickets, vessel caps and cruise shorex in one workspace.` |
| 3 | `whale-watching`<br>`https://portlink.app/embark/for/whale-watching/` | `Whale Watching Booking App` | `Fast Weather Rebookings` | `Lock marine seats, move swell-hit departures fast and accept Stripe or Vipps checkout.` | `When Arctic swells cancel the 09.00 sailing, move guests to tomorrow or refund via Stripe and Vipps in minutes instead of losing your morning.` |
| 4 | `kayak-tours`<br>`https://portlink.app/embark/for/kayak-tours/` | `Kayak Tour Booking System` | `Keep 1:8 Guide Ratios Safe` | `Bind double kayaks and NPF guides to every slot with direct mobile checkout in Embark.` | `One extra booking should never break your sea kayak safety ratio. Lock boats and guides together and let guests reschedule before cut-off.` |
| 5 | `fishing-charters`<br>`https://portlink.app/embark/for/fishing-charters/` | `Fishing Charter Booking` | `Shared & Private One Hull` | `Sell rod seats and full-boat charters on the same hull with upfront Vipps or card pay.` | `Stop taking private charter calls while shared spots sell online. Bind both to one hull so booking the whole boat closes shared seats live.` |
| 6 | `sailing-charters`<br>`https://portlink.app/embark/for/sailing-charters/` | `Sailing Charter Software` | `Sunset Sails & Yacht Quotes` | `Sell day sails, send private charter quotes and issue digital gift cards in Embark.` | `Keep 100% of your 25 000 kr private yacht charters. Send structured Embark quotes that lock the yacht the moment the client confirms.` |
| 7 | `floating-saunas`<br>`https://portlink.app/embark/for/floating-saunas/` | `Floating Sauna Booking` | `Drop-In & Private in Sync` | `Run shared sauna spots, private deck buyouts, gift cards and Vipps checkout in Embark.` | `Drop-in swimmers and private Friday buyouts on one floating deck, zero clashes. Built for fast mobile Vipps checkout and digital gift cards.` |

### Cluster B: Arctic, Snow & Mountain

| # | Slug & Live URL | Google Search Headline 1 | Google Search Headline 2 | Google Search Description | Meta Primary Hook |
|---|---|---|---|---|---|
| 8 | `northern-lights-tours`<br>`https://portlink.app/embark/for/northern-lights-tours/` | `Aurora Tour Booking System` | `Lock 16-Seat Chase Vans` | `Capture late-afternoon aurora rushes, hotel pickups and guide manifests in Embark.` | `When skies clear at 16.00, capture every direct booking without double-booking your Sprinter. Hotel pickups and thermal add-ons land on the guide phone.` |
| 9 | `dog-sledding`<br>`https://portlink.app/embark/for/dog-sledding/` | `Dog Sledding Booking App` | `Match Sleds to Kennel Caps` | `Cap runs to active sled teams, track shuttle pickups and accept direct card or Vipps.` | `Protect your dog teams' rest windows with atomic sled locks. Keep kennel handlers, shuttle pickups and winter cruise blocks on one live board.` |
| 10 | `snowmobile-tours`<br>`https://portlink.app/embark/for/snowmobile-tours/` | `Snowmobile Tour Software` | `Solo & Twin Sleds Synced` | `Manage touring sled fleets, solo driver upgrades, whiteout moves and direct checkout.` | `Solo-driver upgrades should never leave you two machines short at the trailhead. Tie departures to real snowmobiles and move storm days cleanly.` |
| 11 | `glacier-hiking-tours`<br>`https://portlink.app/embark/for/glacier-hiking-tours/` | `Glacier Hike Booking App` | `Strict Rope-Team Ratios` | `Lock 1:8 glacier ratios, collect boot sizes at checkout and equip guides on mobile.` | `Keep every glacier rope team inside certified ratios. Collect crampon boot rentals during checkout so your gear shed is ready before guests arrive.` |
| 12 | `rafting-tours`<br>`https://portlink.app/embark/for/rafting-tours/` | `Rafting Booking Software` | `6-Seat Rafts & Team Quotes` | `Balance raft fleets, close corporate rafting quotes fast and sell digital gift cards.` | `Turn corporate and school rafting inquiries into paid launches in minutes. Balance 6-paddler rafts and sell winter gift cards for summer cashflow.` |
| 13 | `ski-touring`<br>`https://portlink.app/embark/for/ski-touring/` | `Ski Guiding Booking System` | `Strict 1:6 Alpine Ratios` | `Quote multi-day ski weeks, lock IFMGA guide ratios and collect gear notes at checkout.` | `Replace endless email threads for spring Lyngen ski weeks. Send clean Embark quotes with payment links and keep every touring group capped at 1:6.` |

### Cluster C: City, Food & Land

| # | Slug & Live URL | Google Search Headline 1 | Google Search Headline 2 | Google Search Description | Meta Primary Hook |
|---|---|---|---|---|---|
| 14 | `walking-tours`<br>`https://portlink.app/embark/for/walking-tours/` | `Walking Tour Booking App` | `Multi-Language Rosters` | `Schedule EN, DE and NO city walks, scan QR tickets on the square and keep direct margin.` | `Stop losing a third of every 390 kr city walk to booking fees. Assign freelance language guides in one view and scan QR tickets at the meeting point.` |
| 15 | `food-tours`<br>`https://portlink.app/embark/for/food-tours/` | `Food Tour Booking Software` | `Dietary Notes & Pairings` | `Cap kitchen group sizes, collect dietary notes at checkout and sell drink pairings direct.` | `Know every vegetarian and shellfish allergy before stop one. Sell drink pairings, digital gift cards and corporate tastings straight from your site.` |
| 16 | `bike-tours`<br>`https://portlink.app/embark/for/bike-tours/` | `E-Bike Tour Booking App` | `Sync Charged Fleet Racks` | `Prevent double-booked e-bikes, collect rider heights upfront and quote corporate rides.` | `Keep charged e-bike racks aligned across morning and afternoon rides. Collect frame sizes and child seats at checkout so departures roll on time.` |
| 17 | `bus-day-tours`<br>`https://portlink.app/embark/for/bus-day-tours/` | `Coach Day Tour Software` | `Minibus to 49-Seat Swaps` | `Upgrade departures from Sprinter to coach in one click, scan QR tickets and take shorex.` | `Swap a 16-seat minibus for a 49-seat coach in one click when demand spikes. Combine direct web seats, hotel pickups and cruise shorex on one list.` |
| 18 | `wildlife-photography-tours`<br>`https://portlink.app/embark/for/wildlife-photography-tours/` | `Wildlife Safari Booking` | `Strict 6-Guest Hide Caps` | `Lock small-group vehicles and hides, add lens rentals and quote private photo workshops.` | `Guarantee window seats and quiet hides with strict 6-photographer caps. Add telephoto lens rentals at checkout and close club workshops with clean quotes.` |

### Cluster D: Venues & Adventure Parks

| # | Slug & Live URL | Google Search Headline 1 | Google Search Headline 2 | Google Search Description | Meta Primary Hook |
|---|---|---|---|---|---|
| 19 | `brewery-winery-tours`<br>`https://portlink.app/embark/for/brewery-winery-tours/` | `Brewery & Cider Tour App` | `Pre-Paid Flights & Quotes` | `Stop taproom no-shows with upfront Vipps or Stripe pay, cheese add-ons and gift cards.` | `Your brewers should make cider and beer, not chase weekend tasting emails. Take pre-paid flights, platter add-ons and corporate tasting quotes online.` |
| 20 | `zipline-adventure-parks`<br>`https://portlink.app/embark/for/zipline-adventure-parks/` | `Zipline & Park Ticketing` | `30-Min Timed Harness Waves` | `Pace climbing park waves cleanly, scan family QR tickets fast and quote school groups.` | `Stop treetop bottlenecks with strict 30-minute harness waves. Let families book fast via Vipps or card and quote school groups in minutes.` |

---

## 4. Pre-Flight Checklist Before Turning Spend On

1. Confirm production deploy on `portlink.app` returns HTTP 200 and indexable `<meta name="robots" content="index, follow">` on `/embark/for/` and all 20 `/embark/for/<slug>/` routes.
2. Attach the Section 2 Negative Keyword Guard List at account or campaign level on Google Ads.
3. Send one test walkthrough submission with `?utm_source=google&utm_medium=cpc&utm_campaign=preflight-test` on a vertical page and verify `vertical` + UTM fields arrive cleanly in `/api/access`.
4. Confirm qualification language stays truthful in ad extensions (no claims of live Viator/GYG API sync, waivers, offline check-in, Apple Pay or POS hardware; qualify Vipps/Stripe/accounting as configured per account).
