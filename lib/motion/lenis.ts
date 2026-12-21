/**
 * Shared Lenis prevent predicate: allow native scrolling inside <dialog> and
 * any inner scrollable container (overflow-y: auto|scroll|overlay with real
 * vertical overflow) without intercepting root document scroll.
 */
export function isInnerScrollable(node: HTMLElement): boolean {
  if (node === document.body || node === document.documentElement) return false
  if (node.tagName === 'DIALOG') return true
  if (node.scrollHeight <= node.clientHeight + 1) return false
  const overflowY = getComputedStyle(node).overflowY
  return overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay'
}
