/**
 * What happens when somebody writes to us. One copy, three renderings.
 *
 * These three sentences appear on `/contact/`, in door B of `TwoDoorsSection` on the homepage, and
 * in the confirmation mail `/api/access` sends for a build enquiry. They are promises to a person
 * who has not met us, so the page, the section and the mail agreeing is not tidiness: the argument
 * of the whole site after 17.09.2026 is that a reader can go and check what we say, and the first
 * thing they can check is whether the reply matches what they were told they would get.
 *
 * ⛔ EVERY ONE OF THEM IS CHECKABLE, AND THAT IS THE BAR FOR ADDING A FOURTH. "48 hours" is not a
 * claim invented for a landing page; `app/api/access/route.ts` has promised it in the confirmation
 * mail since before any of this, which is the only reason it survives here. Do not add a promise
 * about response quality, customer count, uptime or a certification. Nothing on this site may
 * claim a customer we do not have. A promise to supply security or data-processing documents is
 * not made until David confirms it (ASSESSMENT-2026-11-28.md, decision 2; open gate in
 * docs/UNIFIED-LANDING-STATE.md).
 */
export type ContactPromise = {
  /** The commitment, in one short sentence. Bold on every surface that renders it. */
  lead: string
  /** Why it is true, or what it rules out. */
  body: string
}

export const CONTACT_PROMISES: ContactPromise[] = [
  {
    lead: 'One named contact from the first reply.',
    body: "Your request is read by Portlink's product and operations leads, and the person who answers stays your contact through scoping and rollout.",
  },
  {
    lead: 'A written answer within 48 hours.',
    body: 'What Portlink covers for your operation today, what closing the gaps would take, or a clear no with the reason.',
  },
  {
    lead: 'A walkthrough on your own port calls.',
    body: 'We work through a recent call with your planners, agents and duty officers, and take the questions your procurement review needs answered.',
  },
]
