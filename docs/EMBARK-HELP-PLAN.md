# Embark help center and guides: content plan

Drafted 30.11.2026. Decisions from Kris the same day: one source for both audiences, English
only, drafts are approved by Kris before anything is indexed, per-port pages come later.

## What this rests on

- **What Embark actually does** was read out of Embark `origin/main` (257b5d5c), not out of plan
  docs. Every help page names the real menu path and button label. Anything not in code is left
  out, even where the `/embark` product page claims it (see "Claims to fix" below).
- **Real usage is thin.** Embark prod has 2 trial workspaces, 0 bookings in the last 90 days, no
  payment provider connected and no gift cards issued. So no page says "most operators do X".
- **Operator questions** come from Portlink's feedback inbox (`fb.submission`, `pilot_feedback`):
  pricing tiers, departures and seasons, tour text fields, export. They shape the topics on
  departures, pricing and saving.
- **Search**: competitors (FareHarbor, Bokun, Rezdy, Peek, Xola) own the generic queries. Three
  niches have no software vendor ranking at all: selling to cruise passengers, RIB and fjord boat
  operations, and Vipps for tour bookings. The list leans into those.

## Where and how

- Lives in this repo under `/embark/help/` (task pages for operators) and `/embark/guides/`
  (problem articles for buyers). Same domain as the product page, so links build its authority.
- Content is one MDX file per page in `content/embark/`, reviewed as a pull request diff.
- Every page carries `status: draft` until Kris approves it. Draft pages render with
  `noindex, nofollow` and stay out of the sitemap. Approving a page is a one-line change.
- URL: `/embark/help/<category>/<task-slug>/` and `/embark/guides/<slug>/`, readable and
  stable, in the style that ranks for Bokun's docs.

## Help pages (operators), target keyword in brackets

| # | URL | Title | Keyword |
|---|---|---|---|
| 1 | help/getting-started/set-up-your-workspace | Set up your Embark workspace | tour booking software setup |
| 2 | help/getting-started/create-your-first-tour | Create your first tour and its prices | create tour booking page |
| 3 | help/selling-online/add-the-booking-widget-to-your-website | Add the booking widget to your website | booking widget for tour website |
| 4 | help/selling-online/embed-on-wordpress-wix-squarespace | Embed the widget on WordPress, Wix or Squarespace | embed booking widget wordpress |
| 5 | help/payments/accept-card-payments-with-stripe | Accept card payments with Stripe | accept online payments tours |
| 6 | help/payments/accept-vipps-mobilepay | Accept Vipps MobilePay | vipps booking system |
| 7 | help/selling-online/sell-gift-cards | Sell gift cards | how to sell gift cards for tours |
| 8 | help/selling-online/create-discount-codes | Create discount codes | promo codes for tours |
| 9 | help/bookings/cancel-and-refund-a-booking | Cancel and refund a booking | refund tour booking |
| 10 | help/bookings/let-guests-cancel-or-move | Let guests cancel or move their own booking | self service rebooking tours |
| 11 | help/departures/generate-departures-for-a-season | Generate departures for a season | tour schedule seasons |
| 12 | help/departures/call-off-a-tour-for-weather | Call off a tour for weather | weather cancellation boat tour |
| 13 | help/on-tour/check-in-guests-with-qr-tickets | Check in guests with QR tickets | tour check-in app |
| 14 | help/departures/assign-guides-and-equipment | Assign guides, crew and equipment | tour guide scheduling |
| 15 | help/invoicing/invoice-groups-and-export-to-accounting | Invoice groups and export to Fiken, Tripletex or e-conomic | tour operator invoicing |
| 16 | help/cruise/answer-dmc-requests-from-portlink | Answer shore excursion requests from DMCs | shore excursion requests |

## Guides (buyers with a problem)

| # | URL | Title | Keyword |
|---|---|---|---|
| 1 | guides/sell-shore-excursions-to-cruise-passengers | How to sell shore excursions to cruise passengers | sell shore excursions to cruise passengers |
| 2 | guides/reduce-no-shows-on-tours | How to reduce no-shows on tours and boat trips | how to reduce no-shows tours |
| 3 | guides/avoid-overbooking-boat-tours | How to stop overbooking a boat with fixed seats | avoid overbooking tours |
| 4 | guides/sell-gift-cards-for-tours | Selling gift cards for a tour business | how to sell gift cards for tours |
| 5 | guides/weather-cancellation-policy-for-boat-tours | A weather cancellation policy for boat tours | weather cancellation policy boat tour |
| 6 | guides/rib-and-boat-tour-booking-system | What a RIB or boat tour booking system needs | boat tour booking system |
| 7 | guides/direct-bookings-without-ota-commission | Taking direct bookings without OTA commission | commission free booking software |
| 8 | guides/fareharbor-and-bokun-alternatives | FareHarbor and Bokun alternatives for small operators | fareharbor alternative |

## First drafts in this pull request

Help 3 (booking widget), help 5 (Stripe), help 7 (gift cards), and guide 1 (cruise passengers).

## Claims to fix on /embark (not in this pull request)

The product page states four things the code does not do: offline-ready check-in (the admin
service worker is network-only), STCW guide filtering (certifications exist, no filter), QR
vouchers (QR tickets exist, gift cards are code-only), and Apple Pay as an Embark feature (only
through Stripe Checkout where Stripe enables it). Help pages must not repeat them.
