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
