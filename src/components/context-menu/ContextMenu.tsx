import { useId, useRef, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { MenuSeparator } from '../dropdown-menu/DropdownMenu'
import './context-menu.css'

export { MenuSeparator }

export interface ContextMenuProps {
  /** What you right-click. Drawn as it is. */
  readonly children: ReactNode
  /** MenuItems, with a MenuSeparator between groups. */
  readonly items: ReactNode
  /** The menu's name for screen readers. */
  readonly label: string
  /** Draws the plate in place, always open, for previews. */
  readonly preview?: boolean
}

const b = 'rost-context-menu'
const all = (menu: HTMLElement) => Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]'))

/**
 * DropdownMenu's plate, opened where you right-click, or at the focused
 * element with the context menu key or Shift+F10. The browser's popover with
 * `role="menu"`. Built from contracts/context-menu.contract.yaml.
 */
export function ContextMenu({ children, items, label, preview = false }: ContextMenuProps) {
  const id = useId()
  const menu = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLElement | null>(null)

  if (preview) return <div className={b}><div role="menu" aria-label={label} className={`${b}__menu`} style={{ position: 'static' }}>{items}</div></div>

  const open = (x: number, y: number) => {
    const m = menu.current!
    back.current = document.activeElement as HTMLElement | null
    m.style.left = `${x}px`; m.style.top = `${y}px`
    m.showPopover()
    // Kept inside the window: moved left or up by as much as it would stick out.
    const r = m.getBoundingClientRect()
    if (r.right > innerWidth) m.style.left = `${Math.max(0, x - r.width)}px`
    if (r.bottom > innerHeight) m.style.top = `${Math.max(0, y - r.height)}px`
    all(m)[0]?.focus()
  }
  const close = () => { menu.current?.hidePopover(); back.current?.focus?.() }
  const onContextMenu = (e: MouseEvent) => {
    e.preventDefault()
    // The context menu key fires this too, with no pointer: open it at the focused element.
    if (e.clientX === 0 && e.clientY === 0) { const r = (e.target as HTMLElement).getBoundingClientRect(); open(r.left, r.bottom) }
    else open(e.clientX, e.clientY)
  }
  const onAreaKey = (e: KeyboardEvent) => {
    if (e.key === 'F10' && e.shiftKey) { e.preventDefault(); const r = (e.target as HTMLElement).getBoundingClientRect(); open(r.left, r.bottom) }
  }
  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const list = all(menu.current!)
    const at = list.indexOf(document.activeElement as HTMLElement)
    const to = { ArrowDown: Math.min(at + 1, list.length - 1), ArrowUp: Math.max(at - 1, 0), Home: 0, End: list.length - 1 }[e.key]
    if (to !== undefined) { e.preventDefault(); list[to]?.focus(); return }
    if (e.key === 'Tab') { e.preventDefault(); close() }
  }
  return (
    <div className={b} onContextMenu={onContextMenu} onKeyDown={onAreaKey}>
      {children}
      <div
        ref={menu}
        id={`${id}-menu`}
        popover="auto"
        role="menu"
        aria-label={label}
        className={`${b}__menu`}
        onKeyDown={onMenuKey}
        onContextMenu={(e) => e.stopPropagation()}
        onClick={(e) => { const item = (e.target as HTMLElement).closest('[role="menuitem"]'); if (item && item.getAttribute('aria-disabled') !== 'true') close() }}
        onToggle={(e) => { if ((e as unknown as ToggleEvent).newState === 'closed' && menu.current?.contains(document.activeElement)) back.current?.focus?.() }}
      >
        {items}
      </div>
    </div>
  )
}
