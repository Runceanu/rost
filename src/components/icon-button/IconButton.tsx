import type { AnchorHTMLAttributes, ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react'
import './icon-button.css'

export type IconButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'project'

interface Common {
  /** The look: Figma's `type` axis. */
  readonly variant?: IconButtonVariant
  /** Replaces the arrow. Draw it with `currentColor` and it follows the states. */
  readonly icon?: ReactNode
  /** Required: there's no visible text. Say what it does, not what it shows. */
  readonly 'aria-label': string
  readonly className?: string
  /** `span` draws it without the button or link, for a preview inside something that's already one. */
  readonly as?: 'button' | 'span'
}
export type IconButtonProps =
  | (Common & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'aria-label'> & { readonly href?: undefined; readonly type?: 'button' | 'submit' | 'reset' })
  | (Common & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'aria-label'> & { readonly href: string; readonly disabled?: boolean })

const b = 'rost-icon-button'

/**
 * A round button with only an icon. A `<button>`, or an `<a>` when it has an
 * `href`. Hover, press and focus are the browser's.
 * Built from contracts/icon-button.contract.yaml.
 */
export function IconButton(props: IconButtonProps) {
  const { variant = 'primary', icon, className, as = 'button', ...rest } = props
  const cls = [b, `${b}--type-${variant}`, className].filter(Boolean).join(' ')
  const inner = (
    <>
      <span className={`${b}__background`} />
      <span className={`${b}__icons-arrow-left`} aria-hidden="true">{icon ?? <span className={`${b}__glyph`} />}</span>
      <span className={`${b}__focus-ring`} />
    </>
  )
  if (as === 'span') {
    const { disabled, type: _type, href: _href, ...span } = rest as ButtonHTMLAttributes<HTMLButtonElement> & { href?: string }
    return <span className={cls} aria-disabled={disabled || undefined} {...(span as HTMLAttributes<HTMLSpanElement>)}>{inner}</span>
  }
  if ('href' in rest && rest.href !== undefined) {
    const { href, disabled, ...a } = rest as AnchorHTMLAttributes<HTMLAnchorElement> & { disabled?: boolean }
    return <a className={cls} href={disabled ? undefined : href} aria-disabled={disabled || undefined} {...a}>{inner}</a>
  }
  const { type = 'button', ...btn } = rest as ButtonHTMLAttributes<HTMLButtonElement>
  return <button type={type} className={cls} {...btn}>{inner}</button>
}
