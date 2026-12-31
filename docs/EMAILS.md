# Website email

This is the website part of the Portlink email gallery. Its production source is the email profile in the checksum-verified @portlink/tokens package. The gallery uses synthetic examples. No preview needs a mail client, an admin secret, a lead record or a scheduled job.

## Before and scope

At 79fbb51, eight routes import Resend. Seven send at thirteen call sites. The unsubscribe route only cancels. The access guard intercepted both access messages with no network request. The stock profile passed all 55 checksum checks. The common wrapper and its children still used hand-copied colours, the access and visitor routes sent only HTML, and the CSV export sent only text. Existing scheduled messages retain their already-rendered bodies. Revert the scoped commit to restore future renders. No stored submissions, past sends or vendor output change.

| Entry | Recipient and variants |
| --- | --- |
| Access | Five demo confirmations and five internal requests by role. One build confirmation and one internal enquiry. |
| Havn | Norwegian port questionnaire for the shared admin address. |
| Visitor intelligence | A lead alert for one or multiple companies and a daily digest. The sender supplies the authenticated destination at runtime only. |
| Seatrade | Scorecard, confirmation reminder, referral credit, benchmark, operational advice and demo invitation. Internal submission, open answers and CSV export. |
| Unsubscribe | Both GET and one-click POST remove scheduled follow-ups. No message. |

Chose one pure renderer with paired HTML and text blocks, fed by the current email output profile. Over inline route HTML or a separate static gallery. Because the same code must handle real messages and synthetic gallery inputs while recipients, scheduling and keyed URLs stay in the routes. Revisit if the shared package ships a full email renderer. The email contract is independent of the website theme.

## Profile shapes: the brand band and the authored dark set (23.12.2026)

`lib/email/wrap.ts` reads two shapes of the email output profile. The vendored 3.1.0 carries light roles only (charcoal `accent`). `@portlink/tokens` 3.7.0 (brand cohesion programme, platform PR of 23.12.2026) adds `colors.brand` #0A2342, `colors.onBrand` #FFFFFF, `colors.brandRaised` #1E3A5F, moves `accent` to the teal #176D7A and adds an authored `dark.colors` set (canvas #0E0E10, surface #19191C, text #F2F2F3, muted #A6A6AD, border #26262B, accent #6BD9D4 on #062B2E, the same band). The vendor sync to 3.7.0 follows once the platform release is on main; the pin in `scripts/check-ds-version.mjs` is unchanged until then.

| Role | 3.1.0 (vendored today) | 3.7.0 (after the sync, no edit) |
| --- | --- | --- |
| Header | The logo on its white box, 137 x 36 | The navy band: `bgcolor` and inline background `brand`, ink `onBrand`, a 1 px `brandRaised` bottom edge, the white wordmark `portlink-wordmark-on-navy.png` at 99 x 26, alt Portlink, no padded box |
| Dark readers (Apple Mail, Outlook.com, the Outlook apps) | The light roles reversed: `text` as canvas, `accent` as card, `surface` as ink, the action inverted | The authored set: `dark.canvas` and `dark.text` on the canvas, `dark.surface`, `dark.border` and `dark.text` on the card, `dark.muted` on the `.muted` cells, `dark.accent` on links, `dark.accent` on `dark.onAccent` for the action, `dark.border` on the footer rule; the band keeps its navy |
| Action (VML and anchor) | `accent` fill, `onAccent` label | Same keys, so the teal arrives with the sync |

The meta is `color-scheme: light only` (and `supported-color-schemes`) with the CSS reset `:root{color-scheme:light dark}` and `x-apple-disable-message-reformatting`: the Gmail apps honour `light only` since 09.2026 and show the authored light design, while Apple Mail and Outlook.com read the reset and take the dark rules (Gmail strips that CSS, so the two never meet). Same reasoning as the platform frame, `src/lib/email/frame.ts` in `Portlink-app/portlink-platform`.

Chose one renderer typed over both shapes (`EmailProfile`, every added role optional, no `any`), with `brandBand`, `headerCell` and `darkRules` exported as pure functions. Over vendoring 3.7.0 in the same change, or a second renderer behind a flag. Because the release sits on an unmerged platform PR and the pin must stay, so the website must be correct on 3.1.0 today and on 3.7.0 the moment the sync lands, with nothing to edit in between. Revisit if the profile moves the band roles out of `colors`, or if Gmail starts honouring `prefers-color-scheme` (then `light only` should go).

Evidence in `scripts/email-gallery.mjs` (runs in `npm run check:mail-routes`): every rendered mail is asserted against the vendored shape (header variant, dark rules, both metas, the reset, a style block under 16 384 characters for Gmail); a known negative (the 3.1.0 shape) must keep the logo box and the reversal; a known positive (the 3.7.0 shape with the release's values) must draw the band and paint the authored set with no light role reversed into it; and every comma-separated dark selector must carry the Outlook.com prefix (one unprefixed `.surface h1` paints headings white in every light client; the control was proved to fail on that bug before it was trusted). The same checks passed with the platform's 3.7.0 `output-profiles.json` placed in the vendored slot, and `tsc` accepted both shapes.

## Reproduce the audit

Run `node --import tsx scripts/email-gallery.mjs /private/tmp/portlink-landing-gallery.json` from this checkout. The same assertions run in `npm run check:mail-routes`. Access, Havn, visitor intelligence and Seatrade share the pure renderer. The export covers 27 current examples plus five historical draw examples. Authenticated paths receive a public preview destination or synthetic identifier. Do not open capability links or call the delivery routes from the gallery.

The draw closed on 17.10.2026. Scheduled copy checks the delivery date. Unsubscribe also cancels an outstanding verification reminder. When an internal report would exceed the HTML clipping limit, its full text accompanies a short HTML notice as a text attachment.

What is still unmapped: historic provider-queued HTML and recipient-specific inbox transformations. The offline checks never retrieve a live lead or issue a provider send.
