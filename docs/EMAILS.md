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

## Reproduce the audit

Run `node --import tsx scripts/email-gallery.mjs /private/tmp/portlink-landing-gallery.json` from this checkout. The same assertions run in `npm run check:mail-routes`. Access, Havn, visitor intelligence and Seatrade share the pure renderer. The export covers 27 current examples plus five historical draw examples. Authenticated paths receive a public preview destination or synthetic identifier. Do not open capability links or call the delivery routes from the gallery.

The draw closed on 17.10.2026. Scheduled copy checks the delivery date. Unsubscribe also cancels an outstanding verification reminder. When an internal report would exceed the HTML clipping limit, its full text accompanies a short HTML notice as a text attachment.

What is still unmapped: historic provider-queued HTML and recipient-specific inbox transformations. The offline checks never retrieve a live lead or issue a provider send.
