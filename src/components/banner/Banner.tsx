import type { HTMLAttributes, ReactNode } from 'react'
import './banner.css'

export type BannerStatus = 'default' | 'negative' | 'positive' | 'warning'

export interface BannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Default has no icon: it's news, not a problem. */
  readonly status?: BannerStatus
  /** What happened, in a few words. */
  readonly title: ReactNode
  /** One line under it: what it means or what to do. */
  readonly description?: ReactNode
  /** A Link or two, to do something about it. */
  readonly actions?: ReactNode
  /** With it, a close button on the right. */
  readonly onDismiss?: () => void
}

const b = 'rost-banner'

/**
 * A notice across the top of a page or a section. `role="status"`, or
 * `role="alert"` when it's Negative. Built from contracts/banner.contract.yaml.
 */
export function Banner({ status = 'default', title, description, actions, onDismiss, className, ...rest }: BannerProps) {
  return (
    <div role={status === 'negative' ? 'alert' : 'status'} className={[b, `${b}--status-${status}`, className].filter(Boolean).join(' ')} {...rest}>
      <span className={`${b}__icon`} aria-hidden="true" />
      <div className={`${b}__body`}>
        <p className={`${b}__title`}>{title}</p>
        {description != null && <p className={`${b}__description`}>{description}</p>}
        {actions != null && <div className={`${b}__actions`}>{actions}</div>}
      </div>
      {onDismiss && (
        <button type="button" className={`${b}__dismiss`} aria-label="Dismiss" onClick={onDismiss}>
          <span className={`${b}__dismiss-glyph`} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
