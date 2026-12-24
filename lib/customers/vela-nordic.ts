import type { ProductKey } from '@/lib/brand/product-marks'
import { WALKTHROUGH_CTA } from '@/lib/cta'

export interface CustomerPhoto {
  id: 'karoline' | 'greenlandHero' | 'greenlandShore' | 'greenlandFjord' | 'velaTeam'
  src: string
  width: number
  height: number
  alt: string
  caption: string
  credit: string
  focus: { x: number; y: number }
  /** Explicit CSS object-position verified against the subject focal point. */
  objectPosition: string
  /** Optional tighter avatar/card object-position for portrait crops. */
  cardObjectPosition?: string
}

export interface OperationalFact {
  value: string
  label: string
  detail: string
}

export interface WorkflowMilestone {
  id: string
  title: string
  summary: string
  details: readonly string[]
}

export interface ConnectedProductUsage {
  product: ProductKey
  href: string
  title: string
  summary: string
  cta: string
}

export interface ProductStripCopy {
  heading: string
  summary: string
  fact: string
  cta: string
}

export const VELA_NORDIC = {
  slug: 'vela-nordic',
  href: '/customers/vela-nordic/',
  companyName: 'Vela',
  websiteUrl: 'https://velanordic.com/greenland/',
  websiteLabel: 'velanordic.com',
  location: 'Greenland',
  partnerStatus: 'DMC Partner',
  accreditations: ['Børsen Gazelle 2026', 'Associate Member of FCCA & AECO'] as const,
  photoCredit: 'Photography: Jolly Schwarz / Vela',
  /** Public profiles the customer runs herself; linked from the photo band at her request (04.12.2026). */
  social: [
    { label: 'Instagram', href: 'https://www.instagram.com/vela_greenland/' },
    { label: 'Facebook', href: 'https://www.facebook.com/VelaNordic' },
  ] as const,
  /**
   * Audit provenance tying every public claim to live Portlink Platform code and verified workspace counts (02.12.2026).
   * Customer review 04.12.2026 (Karoline Handberg): the public copy uses the trading name "Vela", rounds the
   * excursion and contact counts down (150+, 250+) and never publishes cost-line, board or pricing-structure
   * detail. The exact counts below stay internal: they prove the rounded claims and are not rendered.
   */
  verifiedAgainst: {
    auditedAt: '2026-12-02',
    platformCommit: '4fcf72ca5',
    workspaceId: '70b5a108-68af-4316-9f5b-5350fa693820',
    liveCounts: {
      excursions: 173,
      greenlandPorts: 26,
      contacts: 251,
      costLinesDkk: 56,
      wheelhouseBoards: 2,
      activeProposalLinks: 1,
    },
  },
  founder: {
    name: 'Karoline Handberg',
    role: 'Founder, Vela',
    attribution: 'Karoline Handberg, Founder, Vela',
  },
  logos: {
    dark: {
      src: '/images/customers/vela-nordic/vela-logo-dark.png',
      width: 197,
      height: 137,
      alt: 'Vela',
    },
    white: {
      src: '/images/customers/vela-nordic/vela-logo-white.png',
      width: 192,
      height: 137,
      alt: 'Vela',
    },
  },
  meta: {
    title: 'Vela customer story · Greenland shorex on Portlink',
    description:
      'How Vela runs more than 150 shore excursions across 26 Greenland ports, with live cruise-line proposals and Wheelhouse boards on Portlink.',
  },
  hero: {
    title: 'Vela in Greenland.',
    lead:
      'From Ilulissat to remote Arctic settlements, Vela runs more than 150 shore excursions across 26 Greenland ports on Portlink, from tour catalogue to live cruise-line proposals.',
    primaryCta: WALKTHROUGH_CTA,
    secondaryCta: 'Visit velanordic.com',
  },
  testimonial: {
    pullQuote:
      'We imported over 120 Greenland tours straight from spreadsheets into one live workspace. Having our multi-supplier DKK cost breakdowns, cruise-line price tiers, and interactive proposals in one place matches how we actually operate.',
    extendedQuote:
      'When you are coordinating local shuttles, boats, museums, and remote settlements across 26 Greenlandic ports, scattered spreadsheets fall behind fast. Building our excursion catalogue, cruise-line RFP exports, and Wheelhouse boards in Portlink keeps the whole team working from the same record.',
    contextNote:
      'Vela is a Portlink DMC partner in Greenland, with active team workspaces for Karoline Handberg, Freya, and Navarana.',
  },
  facts: [
    {
      value: '150+',
      label: 'Shore excursions',
      detail: 'Greenland and Nordic tours managed in the live Portlink tour catalogue.',
    },
    {
      value: '26',
      label: 'Greenland ports',
      detail: 'Ilulissat, Nuuk, Sisimiut, Qaqortoq, Tasiilaq, Ittoqqortoormiit, Kangerlussuaq, and remote settlements.',
    },
    {
      value: '250+',
      label: 'Partner contacts',
      detail: 'Local suppliers, guides, and cruise-line buyers linked across Platform and Wheelhouse.',
    },
  ] as readonly OperationalFact[],
  ports: [
    'Ilulissat',
    'Nuuk',
    'Sisimiut',
    'Qaqortoq',
    'Tasiilaq',
    'Ittoqqortoormiit',
    'Kangerlussuaq',
    'Qaanaaq',
    'Upernavik',
    'Nanortalik',
    'Narsaq',
    'Paamiut',
    'Maniitsoq',
    'Qeqertarsuaq',
    'Uummannaq',
    'Igaliku',
    'Qassiarsuk',
  ] as const,
  operationalStory: {
    heading: 'Built for Arctic shorex.',
    lead:
      'Vela shaped Portlink DMC workflows around real Greenlandic shorex delivery, from spreadsheet catalogue import to live cruise-line proposals.',
    milestones: [
      {
        id: 'pricing-proposals',
        title: 'Supplier pricing in one place',
        summary:
          'Complex shore excursions combine local shuttles, boats, museums, and local fees into one clear cruise-line sales price.',
        details: [
          'Supplier costs and cruise-line sales prices kept side by side for every excursion.',
          'Cruise-line RFP form exports straight from the tour catalogue.',
          'Interactive cruise-line proposal links with PDF and Excel price-list downloads.',
        ],
      },
      {
        id: 'catalogue-rotations',
        title: 'Spreadsheet import and rotations',
        summary:
          'Vela brought its Greenland tour catalogue in straight from spreadsheets and structures excursions for multi-rotation departures and guest lists.',
        details: [
          'Spreadsheet tour import built directly into workspace onboarding.',
          'Multi-rotation departure scheduling with per-rotation capacity and weight checks.',
          'In-app booking confirmations and direct guest-list sharing with cruise lines and operators.',
        ],
      },
      {
        id: 'greenland-network',
        title: 'One record along the coast',
        summary:
          'Ports, partner contacts, and cruise-line project boards live in one shared workspace, so the whole team works from the same record.',
        details: [
          'Greenlandic port coverage from Disko Bay to Tasiilaq, Qaanaaq, and Ittoqqortoormiit.',
          'Wheelhouse boards organised around cruise-line programmes across Greenland.',
          'Embark connectivity built in, ready to link local operators directly.',
        ],
      },
    ] as readonly WorkflowMilestone[],
  },
  photos: {
    karoline: {
      id: 'karoline',
      src: '/images/customers/vela-nordic/karoline-handberg.jpg',
      width: 1280,
      height: 1919,
      alt: 'Karoline Handberg, Founder of Vela, standing on rocky Greenland coastline with icebergs in golden light',
      caption: 'Karoline Handberg, Founder of Vela, on the Greenland coast.',
      credit: 'Photography: Jolly Schwarz / Vela',
      focus: { x: 0.5, y: 0.34 },
      objectPosition: '50% 34%',
      cardObjectPosition: '50% 32%',
    },
    greenlandHero: {
      id: 'greenlandHero',
      src: '/images/customers/vela-nordic/greenland-hero.jpg',
      width: 1201,
      height: 800,
      alt: 'Overhead aerial view of a Greenland iceberg rimmed with turquoise meltwater in deep navy sea',
      caption: 'Greenlandic waters where Vela coordinates expedition and cruise shore excursions.',
      credit: 'Photography: Jolly Schwarz / Vela',
      focus: { x: 0.5, y: 0.5 },
      objectPosition: '50% 50%',
    },
    greenlandShore: {
      id: 'greenlandShore',
      src: '/images/customers/vela-nordic/greenland-shore.jpg',
      width: 580,
      height: 800,
      alt: 'Local Greenland excursion vessel cruising across sunlit water in front of a massive Ilulissat iceberg',
      caption: 'Local excursion boat operating beneath the icebergs off Ilulissat.',
      credit: 'Photography: Jolly Schwarz / Vela',
      focus: { x: 0.5, y: 0.62 },
      objectPosition: '50% 62%',
    },
    greenlandFjord: {
      id: 'greenlandFjord',
      src: '/images/customers/vela-nordic/greenland-fjord.jpg',
      width: 1086,
      height: 724,
      alt: 'Two sea kayaks gliding past sculpted icebergs in calm Arctic fjord waters at golden hour',
      caption: 'Small-group kayaking departures coordinated with local Greenlandic guides.',
      credit: 'Photography: Jolly Schwarz / Vela',
      focus: { x: 0.5, y: 0.64 },
      objectPosition: '50% 64%',
    },
    velaTeam: {
      id: 'velaTeam',
      src: '/images/customers/vela-nordic/vela-team-greenland.jpg',
      width: 1280,
      height: 720,
      alt: 'Vela team members standing together inside a natural Arctic coastal rock arch in Greenland',
      caption: 'The Vela team in Greenland, bridging local port knowledge with visiting cruise lines.',
      credit: 'Photography: Jolly Schwarz / Vela',
      focus: { x: 0.5, y: 0.52 },
      objectPosition: '50% 52%',
    },
  } as const satisfies Record<CustomerPhoto['id'], CustomerPhoto>,
  connectedProducts: [
    {
      product: 'platform',
      href: '/platform/#dmc',
      title: 'Portlink Platform',
      summary:
        'More than 150 shore excursions across 26 Greenland ports, with supplier pricing, cruise-line RFP exports, and live interactive proposal links.',
      cta: 'Explore Portlink Platform',
    },
    {
      product: 'wheelhouse',
      href: '/wheelhouse/',
      title: 'Wheelhouse',
      summary:
        'Cruise-line project boards that keep the Vela team aligned around Greenland and expedition programmes.',
      cta: 'Explore Wheelhouse',
    },
    {
      product: 'embark',
      href: '/embark/',
      title: 'Embark',
      summary:
        'Excursion call sharing enabled in the shared Portlink suite so local tour operators using Embark can link directly into cruise shorex trade.',
      cta: 'Explore Embark',
    },
  ] as readonly ConnectedProductUsage[],
  homeProof: {
    heading: 'In service with Vela.',
    summary:
      'Running more than 150 shore excursions across 26 Greenland ports on Portlink Platform and Wheelhouse.',
    cta: 'Read the Vela story',
  },
  productStrips: {
    platform: {
      heading: 'Vela on Platform.',
      summary:
        'Vela runs more than 150 shore excursions across 26 Greenland ports, with supplier pricing, cruise-line RFP exports, and live interactive proposal links.',
      fact: '150+ excursions · 26 Greenland ports · Live proposals',
      cta: 'Read the Vela story',
    },
    wheelhouse: {
      heading: 'Vela on Wheelhouse.',
      summary:
        'Vela organises its Greenland shorex work on dedicated cruise-line boards in Wheelhouse, keeping expedition programmes aligned across the team.',
      fact: 'Cruise-line boards · 26 Greenland ports · 250+ contacts',
      cta: 'Read the Vela story',
    },
    embark: {
      heading: 'Built to link with DMCs.',
      summary:
        'Vela runs Portlink Platform and Wheelhouse as a DMC across 26 Greenland ports. Embark is built so local tour operators can take DMC requests from Portlink.',
      fact: 'Vela uses Portlink Platform and Wheelhouse · Embark is ready for local operators',
      cta: 'Read the Vela story',
    },
  } as const satisfies Record<ProductKey, ProductStripCopy>,
  walkthrough: {
    heading: 'See Portlink in operation.',
    description:
      'Walk through the same DMC excursion catalogue, supplier pricing, live cruise-line proposals, and Wheelhouse boards Vela runs across Greenland.',
  },
} as const

export function customerFocusAttribute(focus: { x: number; y: number }): string {
  return `${Math.round(focus.x * 100)} ${Math.round(focus.y * 100)}`
}
