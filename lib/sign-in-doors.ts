/**
 * Sign-in front doors: each product's sign-in under its own address on the main domain.
 *
 * `portlink.app/platform/`, `/wheelhouse/` and `/embark/` are the public product addresses. The apps
 * themselves stay on their own origins, so `<product>/login/` forwards there with a temporary
 * redirect. Nothing an app has ever sent (offers `/o/<token>`, moments `/m/<token>`, invites, shared
 * voyages) passes through here, which is the point: those links keep their host and keep working.
 *
 * ⛔ ONE LIST, THREE READERS. next.config.ts (the redirects), lib/routes.ts (REDIRECT_ROUTES, so the
 * route crawl knows these are not pages) and scripts/check-sign-in-doors.mjs (the guard).
 * This file is imported by next.config.ts, so it must not use the `@/` alias or import app code.
 *
 * Chose: forward to the existing app origins (David, 04.12.2026). Over: serving the apps under a
 * path prefix on portlink.app. Because: measured 04.12.2026, the prefix collides with the three
 * product pages, signs every user out once and re-homes ten public link families, while a forward
 * breaks nothing. Revisit-if: an app really moves; then only the origins below change, and the old
 * host must keep forwarding for as long as sent links exist.
 */
const origin = (value: string | undefined, fallback: string) => (value || fallback).replace(/\/$/, '')

/** Portlink Platform and Wheelhouse (one app; Wheelhouse is its `/wheelhouse` section). */
export const platformAppUrl = origin(process.env.NEXT_PUBLIC_PLATFORM_APP_URL, 'https://platform.portlink.app')
/** Embark admin. The Render origin until Embark has a Portlink hostname (none resolved 04.12.2026). */
export const embarkAppUrl = origin(process.env.NEXT_PUBLIC_EMBARK_APP_URL, 'https://embark-web.onrender.com')

export type SignInDoor = { readonly path: string; readonly destination: string }

export const SIGN_IN_DOORS: readonly SignInDoor[] = [
  { path: '/platform/login/', destination: `${platformAppUrl}/login` },
  // The app sends a signed-out visitor to its sign-in and back to Wheelhouse afterwards.
  { path: '/wheelhouse/login/', destination: `${platformAppUrl}/wheelhouse` },
  { path: '/embark/login/', destination: `${embarkAppUrl}/admin/login` },
]
