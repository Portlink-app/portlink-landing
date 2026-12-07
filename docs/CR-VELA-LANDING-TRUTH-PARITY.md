# Change Request: Vela Nordic Landing Truth Parity

Date: 02.12.2026
Wheelhouse Card: `59280dc7-dabf-40c8-a39c-b25108fad0bc`
Related Platform Wheelhouse Cards: `10e2bede-02a3-4197-a199-7e37d424a489` (DMC per-ship printable manifest), `4d22be3f-a50f-433f-9c17-d8ea4a74079e` (Shared dashboard live freshness & auto-refresh)

## 1. Problem & Measured Gap

An audit of `https://portlink.app/customers/vela-nordic/` against live `portlink-platform` (`origin/main` `4fcf72ca5`) and Portlink Supabase (`xhjvvudltpesydlwqvqr`, Vela workspace `70b5a108-68af-4316-9f5b-5350fa693820`) identified three overstated claims:

1. **Per-ship manifest printing and minute-level dashboard auto-refresh:** Came from older `06.05.2026` feedback before the November D14 DMC dashboard rebuild. Neither exists in `origin/main` today (now tracked in Platform cards `10e2bede` and `4d22be3f`).
2. **Active Greenland operator calls on Embark:** Embark operator trade is built in Platform and `embark_share_calls=true` is enabled on Vela's workspace, but Vela currently has `0` active Embark operator agreements (`1` withdrawn test request to `Portlink`) and `0` `tour_calls`.
3. **Port list slip (`Narsarsuaq`):** Vela's live tour catalogue actually covers **26** Greenland ports and settlements (including `Kangerlussuaq`, `Qaanaaq`, `Upernavik`, `Igaliku`, `Qassiarsuk`), and `Narsarsuaq` is not among them.

## 2. Options Considered

- **Option A (Chosen):** Immediately align `lib/customers/vela-nordic.ts` and `VelaNordicStoryPage.tsx` with 100% live-verified Platform features and Vela DB counts, adding a `verifiedAgainst` provenance block so every public customer claim cites its audit date, Platform SHA, and verified live counts. Re-introduce manifest printing and live freshness claims only after Platform cards `10e2bede` and `4d22be3f` ship to production.
- **Option B (Rejected):** Keep unshipped claims live on `portlink.app` until Platform cards ship. Violates Portlink truth standards with cruise-line buyers.
- **Option C (Rejected):** Fetch live workspace counts from Supabase inside `portlink-landing` at request time. Violates `portlink-landing`'s zero-DB static architecture (`CLAUDE.md`).

## 3. Chose / Over / Because / Revisit-if

- **Chose:** Option A (immediate truth-alignment PR + `verifiedAgainst` provenance in `lib/customers/vela-nordic.ts`).
- **Over:** Waiting for Platform PRs or adding a database dependency to `portlink-landing`.
- **Because:** Every claim on `portlink.app` must match what is live in production today while keeping one static single-source data file.
- **Revisit-if:** Cards `10e2bede` and `4d22be3f` ship to production on `portlink-platform` or Vela onboards active Greenlandic Embark operators.

## 4. Customer review, 04.12.2026 (Karoline Handberg, by email to David)

Karoline reviewed the live page and asked for these changes; all are applied in `lib/customers/vela-nordic.ts`
and `components/customers/VelaNordicStoryPage.tsx`:

1. Label beside the logo reads `DMC Partner · Greenland`.
2. The public name is the trading name **Vela** everywhere (never "Vela Nordic" plus "Vela Greenland"). The route
   `/customers/vela-nordic/` is unchanged.
3. Hero copy is general: no pricing-structure detail.
4. The `DKK` fact card is removed; cost-line counts are private. Counts are rounded down (`150+` excursions,
   `250+` partner contacts); `26` ports stays exact.
5. The three workflow cards describe Portlink capabilities without Vela's internal figures or workspace settings.
6. The ports panel sits directly under the fact cards; the photo band links to Vela's Instagram and Facebook.

- **Chose:** rounded public claims with exact counts kept only in the unrendered `verifiedAgainst` block.
- **Over:** exact live counts on the public page.
- **Because:** the customer decides what is shared about her company; rounded-down figures stay true.
- **Revisit-if:** Vela sends a team introduction to replace the founder intro, asks for the ports to link
  somewhere, or a customer-editable story profile ships in Platform (her request, not built).

## 5. Follow-up privacy and brand-accuracy edits, 07.12.2026

Following Vela's second round of review, three targeted updates were applied in `lib/customers/vela-nordic.ts`:

1. Removed the reference to Denmark from `testimonial.extendedQuote`, replacing "keeps Denmark and Ilulissat working from the same record." with "keeps the whole team working from the same record."
2. Removed the colleague surname from `testimonial.contextNote`, leaving "Karoline Handberg, Freya, and Navarana."
3. Updated the Instagram profile URL in `social` from `https://instagram.com/velanordic` to `https://www.instagram.com/vela_greenland/`.

**Privacy note:** Do not publish colleague names or surnames on customer stories without explicit consent from the customer.

- **Chose:** apply the exact requested removals and URL correction directly in the single-source customer record.
- **Over:** removing the team context note entirely or keeping the old social handle.
- **Because:** the customer explicitly specified the wording, privacy boundary, and active Greenland Instagram account.
- **Revisit-if:** Vela provides updated team copy or explicit consent for additional named team members.
