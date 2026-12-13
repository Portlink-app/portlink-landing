/**
 * Shared client-side preview-host guard.
 * Prevents local and private Tailscale Serve previews from sending live analytics,
 * visitor-intelligence beacons, walkthrough emails or Seatrade lead submissions.
 */
export function isPreviewHost(): boolean {
  if (typeof window === 'undefined') return false
  const host = window.location.hostname
  return host === '127.0.0.1' || host === 'localhost' || host.endsWith('.ts.net')
}
