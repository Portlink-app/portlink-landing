import type { LocaleMessages } from './messages'

/**
 * English copy refinements for the 13.12.2026 landing rescore preview.
 * Keeps vendor/portlink-l10n untouched and checksum-verified while updating
 * the four main English routes around visitor decisions and plain operational language.
 */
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
  },
  common: {
    bookWalkthrough: 'Request a walkthrough',
    exploreProducts: 'Explore a port call',
  },
  home: {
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
      'Tell us which product and workflow you want to inspect. The Portlink team replies within one business day with proposed times.',
  },
  platform: {
    heroTitle: 'One record for each port call',
    heroDesc:
      'See which arrangements are confirmed, which are still open and who can act on them.',
    heroExplore: 'Check the Bergen call',
    planningCaption:
      'Portlink Platform voyage planner: draw coastal routes on nautical planning charts, check seasonal conditions and export RTZ or GPX.',
    walkthroughHeading: 'Request a Platform walkthrough',
    walkthroughDesc:
      'Share your role and a typical port call. The Portlink team replies within one business day to schedule a live walkthrough.',
  },
  embark: {
    heroTitle: 'Tour bookings and check-in',
    heroDesc:
      'Take bookings on your website and see who has arrived for each departure, on water or on land.',
    heroExplore: 'Try a sample departure',
    stageCaption:
      'Embark daily operations: track live guest check-in on the quay, boat and guide capacity, and every departure manifest in one screen.',
    bookingsCaption:
      'Embark booking widget and payouts: guests book directly on your website while Vipps, card payments and group invoices settle automatically.',
    dispatchCaption:
      'Embark dispatch and crew roster: assign boats, vehicles and guides by language and capacity with automatic conflict checks.',
    paymentsCaption:
      'Embark payments and season overview: track direct web and cruise-trade revenue alongside Fiken, Tripletex and e-conomic exports.',
    pricingBody:
      'Season pricing depends on your annual booking volume, number of tour products or resources, and whether you connect cruise-trade allocations. Share those details in a walkthrough request to receive a written quote within one business day.',
    walkthroughHeading: 'Request an Embark walkthrough',
    walkthroughDesc:
      'Tell us your tour type and season setup. The Portlink team replies within one business day with a tailored walkthrough and pricing quote.',
  },
  wheelhouse: {
    heroTitle: 'Track work by port call',
    heroDesc:
      'Open a task to see the vessel, the person responsible and the deadline. Use Wheelhouse on its own or inside Platform.',
    heroExplore: 'Open a sample task',
    walkthroughHeading: 'Request a Wheelhouse walkthrough',
    walkthroughDesc:
      'See Wheelhouse standalone or linked to live port calls. The Portlink team replies within one business day to arrange a walkthrough.',
  },
}
