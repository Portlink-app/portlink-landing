import type { LocaleMessages } from './messages'
import { WALKTHROUGH_CTA, WALKTHROUGH_CTA_EMBARK, WALKTHROUGH_CTA_PLATFORM } from '@/lib/cta'

/**
 * English copy refinements for the 13.12.2026 landing rescore preview, extended 23.12.2026.
 * Keeps vendor/portlink-l10n untouched and checksum-verified while updating
 * the four main English routes around visitor decisions and plain operational language.
 *
 * Every key here diverges from the vendored English and from all 24 translations until the
 * Language Hub takes these values as the new English source (docs/UNIFIED-LANDING-STATE.md,
 * known item 5). Promises follow lib/contact/promises.ts: the reply time is 48 hours, because the
 * confirmation mail (lib/email/access.ts) says so, and a quote carries no delivery time.
 */
/** The /embark/for/ snippet, read by the English route directly and by /[locale]/ through the meta namespace. */
export const EMBARK_FOR_META = {
  title: 'Embark by tour type · Portlink',
  description:
    'See how Embark runs bookings, departures and guide check-in, with Nordic payments once configured, for RIB safaris, floating saunas, food tours and other tour types.',
} as const

export const EN_OVERRIDES: Partial<{ [K in keyof LocaleMessages]: Partial<LocaleMessages[K]> }> = {
  meta: {
    homeTitle: 'Portlink | Port call planning and tour booking software',
    homeDescription:
      'Plan port calls, run tour departures and track linked maritime tasks in one system. Built in Norway for cruise lines, port agents and tour operators.',
    platformTitle: 'Portlink Platform | One record for each port call',
    platformDescription:
      'See which port-call arrangements are confirmed, which are still open and who can act on them. Shared across cruise lines, port agents, DMCs and vessels.',
    embarkTitle: 'Embark by Portlink | Tour bookings and check-in',
    embarkDescription:
      'Take bookings on your website, manage capacity and see who has arrived for each departure, on water or on land.',
    wheelhouseTitle: 'Wheelhouse by Portlink | Track work by port call',
    wheelhouseDescription:
      'Open a task to see the vessel, the person responsible and the deadline. Use Wheelhouse on its own or inside Portlink Platform.',
    embarkForTitle: EMBARK_FOR_META.title,
    embarkForDescription: EMBARK_FOR_META.description,
    embarkHelpTitle: 'Help center for tour operators · Embark',
    contactTitle: 'Talk to Portlink',
    contactDescription:
      'Ask about Portlink Platform, Embark, Wheelhouse or custom software. Request a walkthrough or send a build enquiry and get a written reply within 48 hours.',
  },
  common: {
    bookWalkthrough: WALKTHROUGH_CTA,
    exploreProducts: 'Explore a port call',
    orgJsonLdDescription:
      'Port call planning and tour booking software for cruise lines, port agents and tour operators, built in Norway.',
  },
  company: {
    accessDefaultHeading: WALKTHROUGH_CTA,
    privacySec1Title: 'The contact and walkthrough form',
    privacyLead:
      'Three forms on this website collect personal data: the contact and walkthrough form, the Seatrade port call scorecard (its prize draw closed on 17 October 2026) and the Grieg Connect questionnaire. We also record which companies visit, without cookies, and two optional features run only if you allow them: Google Analytics and Remember me. This page says what each one takes, what happens to it, and how to have it removed.',
    teamPeopleLead:
      'Operating experience from cruise deployment, port operations and digital product delivery, advised by the owner and the CFO of Handberg Holding.',
  },
  nav: {
    embarkLine: 'Direct bookings, Nordic payments when configured, and live quay check-in.',
    embarkMobileLine: 'Direct bookings, payments when configured, and quay check-in.',
    featuredRib: 'RIB & Speedboat',
    helpAndSupport: 'Help',
    contactTeam: 'Contact',
  },
  home: {
    suitePlatformTitle: 'One record for each port call.',
    heroTitle: 'Plan port calls and run tours',
    heroLead:
      'Cruise lines, port agents and tour operators follow the same call, from berth planning to guest check-in.',
    explorePlatform: 'Explore a port call',
    exploreEmbark: 'Explore tour bookings',
    routerMaritimeTitle: 'Cruise lines, port agents and DMCs',
    routerMaritimeBody:
      'Keep port-call readiness, services, PDA estimates and linked operational tasks on one shared record.',
    routerOperatorsTitle: 'Tour and activity operators',
    routerOperatorsBody:
      'Take direct website bookings, manage boat or guide capacity and check guests in for every departure.',
    suiteEmbarkCaption:
      'Embark: daily departures dashboard showing live guest check-in, boat and guide assignments, and direct bookings in one view.',
    showreelQuayChip:
      'Portlink Platform on mobile: port agent and ship master review and sign the departure report at the gangway.',
    walkthroughHeading: 'Request a walkthrough',
    walkthroughDesc:
      'Tell us which product and workflow you want to inspect. The Portlink team replies within 48 hours with proposed times.',
  },
  platform: {
    heroTitle: 'One record for each port call',
    heroDesc:
      'See which arrangements are confirmed, which are still open and who can act on them.',
    heroExplore: 'Check the Bergen call',
    planningCaption:
      'Portlink Platform voyage planner: draw coastal routes on nautical planning charts, check seasonal conditions and export RTZ or GPX.',
    walkthroughHeading: WALKTHROUGH_CTA_PLATFORM,
    walkthroughDesc:
      'Share your role and a typical port call. The Portlink team replies within 48 hours to schedule a live walkthrough.',
  },
  embark: {
    heroTitle: 'Tour bookings and check-in',
    heroDesc:
      'Take bookings on your website and see who has arrived for each departure, on water or on land.',
    heroExplore: 'Try a sample departure',
    stageCaption:
      'Embark daily operations: track live guest check-in on the quay, boat and guide capacity, and every departure manifest in one screen.',
    bookingsCaption:
      'Embark booking widget and payouts: guests book directly on your website, and Vipps, card and invoice payments are recorded on the booking once configured.',
    dispatchCaption:
      'Embark dispatch and crew roster: assign boats, vehicles and guides by language and capacity for every departure.',
    paymentsCaption:
      'Embark payments and season overview: track direct web and cruise-trade revenue alongside Fiken, Tripletex and e-conomic connections, once configured.',
    pricingBody:
      'Season pricing depends on your annual booking volume, number of tour products or resources, and whether you connect cruise-trade allocations. Share those details in a walkthrough request and ask for a written quote.',
    docsCtaBook: WALKTHROUGH_CTA,
    walkthroughHeading: WALKTHROUGH_CTA_EMBARK,
    walkthroughDesc:
      'Tell us your tour type and season setup. The Portlink team replies within 48 hours with proposed times.',
  },
  wheelhouse: {
    heroTitle: 'Track work by port call',
    heroDesc:
      'Open a task to see the vessel, the person responsible and the deadline. Use Wheelhouse on its own or inside Platform.',
    heroExplore: 'Open a sample task',
    walkthroughHeading: 'Request a Wheelhouse walkthrough',
    walkthroughDesc:
      'See Wheelhouse standalone or linked to live port calls. The Portlink team replies within 48 hours to arrange a walkthrough.',
  },
}
