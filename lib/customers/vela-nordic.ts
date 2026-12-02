import type { ProductKey } from '@/lib/brand/product-marks'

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
  companyName: 'Vela Nordic',
  legalEntities: 'Vela Nordic ApS (Denmark) and Vela Greenland ApS (Ilulissat, Greenland)',
  websiteUrl: 'https://velanordic.com/greenland/',
  websiteLabel: 'velanordic.com',
  location: 'Denmark & Ilulissat, Greenland',
  partnerStatus: 'Founding DMC partner',
  accreditations: ['Børsen Gazelle 2026', 'Associate Member of FCCA & AECO'] as const,
  photoCredit: 'Photography: Jolly Schwarz / Vela Nordic',
  /** Audit provenance tying every public claim to live Portlink Platform code and verified workspace counts (02.12.2026). */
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
    role: 'Founder, Vela Nordic',
    attribution: 'Karoline Handberg, Founder, Vela Nordic',
  },
  logos: {
    dark: {
      src: '/images/customers/vela-nordic/vela-logo-dark.png',
      width: 197,
      height: 137,
      alt: 'Vela Nordic',
    },
    white: {
      src: '/images/customers/vela-nordic/vela-logo-white.png',
      width: 192,
      height: 137,
      alt: 'Vela Nordic',
    },
  },
  meta: {
    title: 'Vela Nordic Customer Story · Greenland Shorex on Portlink',
    description:
      'How Vela Nordic manages 173 shore excursions across 26 Greenland ports, multi-supplier DKK pricing, live cruise-line proposals, and Wheelhouse boards on Portlink.',
  },
  hero: {
    title: 'Vela Nordic in Greenland.',
    lead:
      'From Ilulissat to remote Arctic settlements, Vela Nordic manages 173 shore excursions across 26 Greenland ports with multi-supplier DKK pricing and live cruise-line proposals.',
    primaryCta: 'Book a walkthrough',
    secondaryCta: 'Visit velanordic.com',
  },
  testimonial: {
    pullQuote:
      'We imported over 120 Greenland tours straight from spreadsheets into one live workspace. Having our multi-supplier DKK cost breakdowns, cruise-line price tiers, and interactive proposals in one place matches how we actually operate.',
    extendedQuote:
      'When you are coordinating local shuttles, boats, museums, and remote settlements across 26 Greenlandic ports, scattered spreadsheets fall behind fast. Building our excursion catalogue, cruise-line RFP exports, and Wheelhouse boards in Portlink keeps Denmark and Ilulissat working from the same record.',
    contextNote:
      'Vela Nordic operates as a founding DMC partner across Denmark and Greenland, with active team workspaces for Karoline Handberg, Freya Tilka, and Navarana.',
  },
  facts: [
    {
      value: '173',
      label: 'Shore excursions',
      detail: 'Active Greenland and Nordic tours managed in the live Portlink tour catalogue.',
    },
    {
      value: '26',
      label: 'Greenland ports',
      detail: 'Ilulissat, Nuuk, Sisimiut, Qaqortoq, Tasiilaq, Ittoqqortoormiit, Kangerlussuaq, and remote settlements.',
    },
    {
      value: 'DKK',
      label: 'Multi-supplier pricing',
      detail: '56 NET supplier cost lines, cruise-line price tiers, and contract expiry tracking.',
    },
    {
      value: '251',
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
      'Vela Nordic shaped Portlink DMC workflows around real Greenlandic shorex delivery, from spreadsheet catalogue import to live cruise-line proposals.',
    milestones: [
      {
        id: 'pricing-proposals',
        title: 'Multi-supplier DKK pricing',
        summary:
          'Complex shore excursions combine local shuttles, museums, the Icefjord Centre, and local fees into one clear cruise-line sales price.',
        details: [
          'NET supplier cost breakdowns in DKK with instant margin visibility across 56 cost lines.',
          'Cruise-line price overrides, contract and insurance expiry tracking, and RFP form exports.',
          'Interactive cruise-line proposal links with live PDF and Excel price-list downloads.',
        ],
      },
      {
        id: 'catalogue-rotations',
        title: 'Spreadsheet import and rotations',
        summary:
          'Vela onboarded over 120 Greenland tours straight from spreadsheets and structures excursions for multi-rotation departures and guest lists.',
        details: [
          'Spreadsheet tour import built directly into workspace onboarding.',
          'Multi-rotation departure scheduling with per-rotation capacity and weight checks.',
          'In-app booking confirmations and direct guest-list sharing with cruise lines and operators.',
        ],
      },
      {
        id: 'greenland-network',
        title: 'Denmark and Greenland aligned',
        summary:
          '251 supplier and partner contacts, 26 Greenlandic ports, and cruise-line project boards keep offices in Denmark and Ilulissat working off one record.',
        details: [
          'Full Greenlandic port coverage from Disko Bay to Tasiilaq, Qaanaaq, and Ittoqqortoormiit.',
          'Two active Wheelhouse boards organised around cruise-line programmes across Greenland.',
          'Embark operator trade enabled on Vela workspace, ready to connect local operators directly.',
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
      alt: 'Karoline Handberg, Founder of Vela Nordic, standing on rocky Greenland coastline with icebergs in golden light',
      caption: 'Karoline Handberg, Founder of Vela Nordic, on the Greenland coast.',
      credit: 'Photography: Jolly Schwarz / Vela Nordic',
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
      caption: 'Greenlandic waters where Vela Nordic coordinates expedition and cruise shore excursions.',
      credit: 'Photography: Jolly Schwarz / Vela Nordic',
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
      credit: 'Photography: Jolly Schwarz / Vela Nordic',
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
      credit: 'Photography: Jolly Schwarz / Vela Nordic',
      focus: { x: 0.5, y: 0.64 },
      objectPosition: '50% 64%',
    },
    velaTeam: {
      id: 'velaTeam',
      src: '/images/customers/vela-nordic/vela-team-greenland.jpg',
      width: 1280,
      height: 720,
      alt: 'Vela Nordic team members standing together inside a natural Arctic coastal rock arch in Greenland',
      caption: 'The Vela Nordic team in Greenland, bridging local port knowledge with visiting cruise lines.',
      credit: 'Photography: Jolly Schwarz / Vela Nordic',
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
        '173 shore excursions across 26 Greenland ports, 56 multi-supplier DKK cost lines, cruise-line RFP exports, and live interactive proposal links.',
      cta: 'Explore Portlink Platform',
    },
    {
      product: 'wheelhouse',
      href: '/wheelhouse/',
      title: 'Wheelhouse',
      summary:
        'Two active cruise-line project boards connecting Vela teams across Denmark and Ilulissat around Greenland and expedition programmes.',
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
    heading: 'In service with Vela Nordic.',
    summary:
      'Managing 173 shore excursions and 251 partner contacts across 26 Greenland ports on Portlink Platform and Wheelhouse.',
    cta: 'Read the Vela Nordic story',
  },
  productStrips: {
    platform: {
      heading: 'Vela Nordic on Platform.',
      summary:
        'Vela Nordic manages 173 shore excursions across 26 Greenland ports, 56 multi-supplier DKK cost lines, cruise-line RFP exports, and live interactive proposal links.',
      fact: '173 excursions · 26 Greenland ports · DKK supplier pricing',
      cta: 'Read the Vela Nordic story',
    },
    wheelhouse: {
      heading: 'Vela Nordic on Wheelhouse.',
      summary:
        'Vela Nordic organises Denmark and Greenland shorex work on dedicated cruise-line boards in Wheelhouse, keeping expedition programmes aligned across both offices.',
      fact: 'Denmark & Ilulissat teams · 2 active boards · 251 contacts',
      cta: 'Read the Vela Nordic story',
    },
    embark: {
      heading: 'Built to link with DMCs.',
      summary:
        'Founding DMCs like Vela Nordic already run 173 Greenland shore excursions on Portlink Platform with Embark call sharing enabled for direct local operator trade.',
      fact: '173 DMC excursions · 26 Greenland ports · Embark trade enabled',
      cta: 'Read the Vela Nordic story',
    },
  } as const satisfies Record<ProductKey, ProductStripCopy>,
  walkthrough: {
    heading: 'See Portlink in operation.',
    description:
      'Walk through the same DMC excursion catalogue, DKK multi-supplier pricing, live cruise-line proposals, and Wheelhouse boards Vela Nordic runs across Greenland.',
  },
} as const

export function customerFocusAttribute(focus: { x: number; y: number }): string {
  return `${Math.round(focus.x * 100)} ${Math.round(focus.y * 100)}`
}
