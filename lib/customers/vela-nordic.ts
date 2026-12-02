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
      'How Vela Nordic manages 173 shore excursions, multi-supplier DKK pricing, per-ship manifests, and 13+ Greenland ports across Portlink Platform, Wheelhouse, and Embark.',
  },
  hero: {
    title: 'Vela Nordic in Greenland.',
    lead:
      'From Ilulissat to remote Arctic settlements, Vela Nordic coordinates 173 shore excursions, multi-supplier DKK pricing, and per-ship manifests across Denmark and Greenland.',
    primaryCta: 'Book a walkthrough',
    secondaryCta: 'Visit velanordic.com',
  },
  testimonial: {
    pullQuote:
      "Opening straight onto the live dashboard and printing today's manifest per ship lets each coordinator run their own vessel without chasing spreadsheets. Having our Greenland excursions, DKK supplier breakdowns, and cruise-line proposals in one place matches how we actually operate.",
    extendedQuote:
      'We loaded over 120 Greenland tours straight in by spreadsheet and built out our multi-supplier DKK pricing, cruise-line price tiers, and per-ship manifests together with the Portlink team. When you are coordinating shuttles, boats, local centres, and remote settlements across Greenland, one live workspace beats scattered files every time.',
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
      value: '13+',
      label: 'Greenland ports',
      detail: 'Ilulissat, Nuuk, Sisimiut, Qaqortoq, Tasiilaq, Ittoqqortoormiit, and remote settlements.',
    },
    {
      value: 'DKK',
      label: 'Multi-supplier pricing',
      detail: 'NET supplier cost breakdowns, cruise-line price tiers, and seasonal RFP expiry tracking.',
    },
    {
      value: '3',
      label: 'Connected products',
      detail: 'Portlink Platform for shorex operations, Wheelhouse boards, and Embark excursion sharing.',
    },
  ] as readonly OperationalFact[],
  ports: [
    'Ilulissat',
    'Nuuk',
    'Sisimiut',
    'Qaqortoq',
    'Tasiilaq',
    'Ittoqqortoormiit',
    'Nanortalik',
    'Narsaq',
    'Narsarsuaq',
    'Paamiut',
    'Maniitsoq',
    'Qeqertarsuaq',
    'Uummannaq',
  ] as const,
  operationalStory: {
    heading: 'Built for live ship calls.',
    lead:
      'Every feature Vela uses in Portlink was shaped alongside real Greenlandic shorex delivery, from spreadsheet onboarding to vessel-by-vessel dispatch.',
    milestones: [
      {
        id: 'pricing-proposals',
        title: 'Multi-supplier DKK pricing',
        summary:
          'Complex shore excursions combine local shuttles, museums, the Icefjord Centre, and UNESCO fees into one clear cruise-line sales price.',
        details: [
          'NET supplier cost breakdowns in DKK with instant margin visibility.',
          'Cruise-line-specific price tiers, RFP completeness, and seasonal expiry tracking.',
          'Interactive cruise-line proposals and order confirmations shared by live link.',
        ],
      },
      {
        id: 'ship-manifests',
        title: 'Per-ship manifests',
        summary:
          'Coordinators land straight on a live dashboard showing minute-level refresh status and print manifests filtered to their own vessel.',
        details: [
          'Per-ship manifest printing so each coordinator manages their assigned ship.',
          'Structured support for Kaffemik rotations and Open Town whole-ship calls.',
          'Initial catalogue loaded cleanly via spreadsheet import across 120+ Greenland tours.',
        ],
      },
      {
        id: 'greenland-network',
        title: 'Denmark and Greenland',
        summary:
          '251 supplier and partner contacts, Greenlandic port names, and cruise-line project boards keep offices in Denmark and Ilulissat aligned.',
        details: [
          'Full Greenlandic port naming across 13+ ports and remote coastal settlements.',
          'Wheelhouse boards organised per cruise line across expedition and Disko Bay programmes.',
          'Shared Embark excursion connectivity reducing duplicate entry with local operators.',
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
        '173 shore excursions, multi-supplier DKK cost breakdowns, cruise-line price tiers, interactive proposals, and per-ship manifest printing.',
      cta: 'Explore Portlink Platform',
    },
    {
      product: 'wheelhouse',
      href: '/wheelhouse/',
      title: 'Wheelhouse',
      summary:
        'Cruise-line project boards linking Vela teams across Denmark and Ilulissat around Disko Bay and expedition programmes.',
      cta: 'Explore Wheelhouse',
    },
    {
      product: 'embark',
      href: '/embark/',
      title: 'Embark',
      summary:
        'Connected local operator excursion sharing so Greenlandic tours flow directly into cruise shorex calls without re-keying departures.',
      cta: 'Explore Embark',
    },
  ] as readonly ConnectedProductUsage[],
  homeProof: {
    heading: 'In service with Vela Nordic.',
    summary:
      'Managing 173 shore excursions and 251 partner contacts across 13+ Greenland ports on Portlink Platform, Wheelhouse, and Embark.',
    cta: 'Read the Vela Nordic story',
  },
  productStrips: {
    platform: {
      heading: 'Vela Nordic on Platform.',
      summary:
        'Vela Nordic manages 173 shore excursions, multi-supplier DKK cost breakdowns, interactive cruise-line proposals, and per-ship manifest printing across 13+ Greenland ports.',
      fact: '173 excursions · 13+ Greenland ports · DKK supplier pricing',
      cta: 'Read the Vela Nordic story',
    },
    wheelhouse: {
      heading: 'Vela Nordic on Wheelhouse.',
      summary:
        'Vela Nordic organises Denmark and Greenland shorex work on dedicated cruise-line boards in Wheelhouse, keeping expedition and Disko Bay programmes aligned across both offices.',
      fact: 'Denmark & Ilulissat teams · Cruise-line boards · 251 contacts',
      cta: 'Read the Vela Nordic story',
    },
    embark: {
      heading: 'Vela Nordic on Embark.',
      summary:
        'With excursion call sharing enabled between Portlink Platform and Embark, Vela Nordic connects Greenlandic boat and kayak operators directly into visiting cruise programmes.',
      fact: 'Connected operator catalogues · 173 excursions · 13+ Greenland ports',
      cta: 'Read the Vela Nordic story',
    },
  } as const satisfies Record<ProductKey, ProductStripCopy>,
  walkthrough: {
    heading: 'See Portlink in operation.',
    description:
      'Walk through the same DMC excursion catalogue, DKK multi-supplier pricing, per-ship manifests, and Wheelhouse boards Vela Nordic runs across Greenland.',
  },
} as const

export function customerFocusAttribute(focus: { x: number; y: number }): string {
  return `${Math.round(focus.x * 100)} ${Math.round(focus.y * 100)}`
}
