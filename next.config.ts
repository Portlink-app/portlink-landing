import type { NextConfig } from 'next'
import { buildSecurityHeaders } from './lib/security-headers'
import { SIGN_IN_DOORS } from './lib/sign-in-doors'

/**
 * SECURITY HEADERS LIVE HERE AND IN netlify.toml (MEASURED SPLIT).
 *
 * netlify.toml's [[headers]] rules are applied by the CDN to STATIC assets. Pages are rendered by
 * the Next runtime through @netlify/plugin-nextjs, and that response does not pick them up.
 * Both files keep the full security header set (enforced CSP, COOP, HSTS without preload,
 * X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy).
 */
const securityHeaders = buildSecurityHeaders(process.env.NODE_ENV === 'production')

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
  // Hub-verified article translations are read from disk at request time (lib/i18n/content-locales.ts,
  // on-demand ISR); ship them with every route that renders an article, an index or the sitemap.
  outputFileTracingIncludes: {
    '/**/embark/**': ['./vendor/portlink-l10n/content/**/*', './content/**/*'],
    '/**/platform/**': ['./vendor/portlink-l10n/content/**/*', './content/**/*'],
    '/**/wheelhouse/**': ['./vendor/portlink-l10n/content/**/*', './content/**/*'],
    '/**/resources/**': ['./vendor/portlink-l10n/content/**/*', './content/**/*'],
    '/sitemap.xml': ['./vendor/portlink-l10n/content/**/*', './content/**/*'],
  },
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
