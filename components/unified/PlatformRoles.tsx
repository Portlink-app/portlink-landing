'use client'

/**
 * Platform role switcher (visual contract 3.4, Role switching).
 * Server HTML renders all four role panels, so /platform/#agent lands on visible text without
 * JavaScript. Once hydrated, one panel shows at a time with tab semantics. The URL fragment is
 * the single source of the selection: it selects on load, a click pushes a history entry, and
 * back/forward restores the role.
 */
import { useEffect, useRef, useSyncExternalStore, type KeyboardEvent, type ReactNode } from 'react'

export type Role = { id: string; label: string; title: string; body: string; action: ReactNode }

const ROLE_EVENT = 'portlink:role-change'
function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  window.addEventListener('hashchange', onChange)
  window.addEventListener(ROLE_EVENT, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener('hashchange', onChange)
    window.removeEventListener(ROLE_EVENT, onChange)
  }
}
const noop = () => () => {}

export default function PlatformRoles({ roles }: { roles: Role[] }) {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => '')
  const ready = useSyncExternalStore(noop, () => true, () => false)
  const selected = roles.some(role => role.id === hash) ? hash : roles[0].id
  const panels = useRef<HTMLDivElement>(null)
  const tabs = useRef<(HTMLAnchorElement | null)[]>([])

  useEffect(() => {
    // Hiding the other panels after hydration moves the fragment target; bring it back into view.
    if (roles.some(role => role.id === window.location.hash.slice(1))) panels.current?.parentElement?.scrollIntoView({ block: 'start' })
  }, [roles])

  function choose(id: string, focus = false) {
    if (window.location.hash !== `#${id}`) {
      history.pushState(null, '', `#${id}`)
      window.dispatchEvent(new Event(ROLE_EVENT))
    }
    if (focus) tabs.current[roles.findIndex(role => role.id === id)]?.focus()
  }

  function onKey(event: KeyboardEvent<HTMLAnchorElement>, index: number) {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    event.preventDefault()
    choose(roles[(index + step + roles.length) % roles.length].id, true)
  }

  return <>
    <div className="u-role-tabs" role={ready ? 'tablist' : undefined} aria-label="Roles on the call">
      {roles.map((role, index) => (
        <a
          key={role.id}
          ref={el => { tabs.current[index] = el }}
          href={`#${role.id}`}
          role={ready ? 'tab' : undefined}
          aria-selected={ready ? selected === role.id : undefined}
          aria-controls={role.id}
          tabIndex={ready && selected !== role.id ? -1 : undefined}
          onClick={event => { event.preventDefault(); choose(role.id) }}
          onKeyDown={event => onKey(event, index)}
        >{role.label}</a>
      ))}
    </div>
    <div ref={panels} className="u-role-panels" data-ready={ready ? '' : undefined}>
      {roles.map(role => (
        <div key={role.id} id={role.id} className="u-role-panel" role={ready ? 'tabpanel' : undefined} aria-label={role.label} hidden={ready && selected !== role.id}>
          <h3>{role.title}</h3>
          <div className="u-copy"><p>{role.body}</p><div className="u-next">{role.action}</div></div>
        </div>
      ))}
    </div>
  </>
}
