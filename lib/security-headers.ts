export interface SecurityHeader {
  key: string
  value: string
}

export function buildContentSecurityPolicy(isProduction: boolean): string {
  const scriptSrc = [
    "'self'",
    "'unsafe-inline'",
    ...(isProduction ? [] : ["'unsafe-eval'"]),
    'https://www.googletagmanager.com',
  ].join(' ')

  const directives = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://www.googletagmanager.com https://www.google-analytics.com",
    "font-src 'self' data:",
    "media-src 'self' blob:",
    "connect-src 'self' https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com",
    "frame-src 'self'",
    "form-action 'self' https://embark-web.onrender.com https://embark.portlink.app",
    "frame-ancestors 'self'",
    ...(isProduction ? ['upgrade-insecure-requests'] : []),
  ]

  return directives.join('; ')
}

/**
 * Security headers applied by Next.js on all HTML/API routes.
 * Static assets served directly by Netlify CDN mirror these in `netlify.toml`.
 * HSTS intentionally omits `preload` (founder-gated commitment).
 */
export function buildSecurityHeaders(isProduction: boolean): SecurityHeader[] {
  return [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
    {
      key: 'Permissions-Policy',
      value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
    },
    {
      key: 'Strict-Transport-Security',
      value: 'max-age=63072000; includeSubDomains',
    },
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
    {
      key: 'Content-Security-Policy',
      value: buildContentSecurityPolicy(isProduction),
    },
  ]
}
