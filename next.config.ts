import type { NextConfig } from 'next'
import { SIGN_IN_DOORS } from './lib/sign-in-doors'

/**
 * ⛔ SECURITY HEADERS LIVE HERE, NOT ONLY IN netlify.toml, AND THE SPLIT IS MEASURED.
 *
 * netlify.toml's [[headers]] rules are applied by the CDN to STATIC assets. Pages are rendered by
 * the Next runtime through @netlify/plugin-nextjs, and that response does not pick them up.
 * Measured on deploy preview 2 at 0cb6b537, with the three headers declared for `/*` in
 * netlify.toml:
 *
 *   /og/portlink-2026-09-16.png   Referrer-Policy, X-Frame-Options, Permissions-Policy   present
 *   /apple-touch-icon.png         the same three                                          present
 *   /                             none of them
 *   /team/                        none of them
 *   /robots.txt                   none of them
 *
 * So the surfaces that actually need clickjacking and referrer protection, the HTML pages, were
 * the exact ones not getting it. This is the same mechanism that made the blanket Cache-Control
 * rule miss `/` in the previous round: `/` serves `public,max-age=0,must-revalidate` from the Next
 * runtime regardless of what the toml says.
 *
 * Both files keep the rules. They cover different paths and neither is redundant.
 *
 * Deliberately no Content-Security-Policy: Next emits inline scripts for hydration and the flight
 * payload, so a CSP here needs nonce plumbing, and getting it wrong blanks the page. That is its
 * own work item, not a line added next to a cache rule.
 */
const securityHeaders = [
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

const nextConfig: NextConfig = {
  trailingSlash: true,
  experimental: {
    globalNotFound: true,
  },
  // Netlify sets CONTEXT during the build only, not in the function that renders force-dynamic
  // pages. Inlined here, so `isProduction` (lib/site.ts) is the build's answer on every page; read
  // at request time it was false, and /seatrade/report/ answered nofollow on production (30.11.2026).
  // Held by scripts/check-sitemap.mjs.
  env: { CONTEXT: process.env.CONTEXT ?? '' },
  images: {
    // Only the acquisition phone crops use optimisation. Keep candidates within their native width.
    localPatterns: [
      { pathname: '/acquisition/coast-phone.webp', search: '' },
      { pathname: '/acquisition/operator-phone.webp', search: '' },
    ],
    remotePatterns: [],
    deviceSizes: [400, 640],
    imageSizes: [],
    // Encoder scales differ: native Next AVIF75 and Netlify AVIF50 retain the inspected detail.
    // Next's default loader selects the sole allowed quality in both SSR and client markup.
    qualities: process.env.NETLIFY === 'true' ? [50] : [75],
    formats: ['image/avif', 'image/webp'],
  },
  // Sign-in front doors (lib/sign-in-doors.ts). Temporary on purpose: the destination is an app
  // origin that may change, and a cached permanent redirect would outlive that change.
  async redirects() {
    return SIGN_IN_DOORS.map(({ path, destination }) => ({
      source: path.replace(/\/$/, ''),
      destination,
      permanent: false,
    }))
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Next's configured headers override route-handler headers in the built server.
      // Keep acquisition query data out of both external and same-origin referrers.
      { source: '/start/:path*', headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }] },
    ]
  },
}

export default nextConfig
