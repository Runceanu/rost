import { useId, type CSSProperties, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react'
import './link-card.css'

interface Common {
  /** The thing's name. It names the link. */
  readonly title: ReactNode
  /** A short figure at the end of the title row, like the price. */
  readonly value?: ReactNode
  /** A score or a Badge before the name. */
  readonly leading?: ReactNode
  /** A line or two about it. Cut at two lines. */
  readonly text?: ReactNode
  /** Short facts, in the same order on every card. */
  readonly facts?: readonly ReactNode[]
  /** A Badge at the end of the facts. */
  readonly badge?: ReactNode
  /** A photo's address, shown on top at 16:9. */
  readonly picture?: string
  /** A small label over the photo, like 24 photos. */
  readonly count?: ReactNode
  /** The one that's showing somewhere else, like on a map. */
  readonly selected?: boolean
  readonly className?: string
  /** `span` draws it without the link or button, for a preview inside something that's already one. */
  readonly as?: 'span'
}
export type LinkCardProps =
  | (Common & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'title'> & { readonly href: string })
  | (Common & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title' | 'value' | 'type'> & { readonly href?: undefined })

const b = 'rost-link-card'

/**
 * One thing in a list you browse and open. The whole card is an `<a>`, or a
 * `<button>` without `href`. Built from contracts/link-card.contract.yaml.
 */
export function LinkCard(props: LinkCardProps) {
  const { title, value, leading, text, facts, badge, picture, count, selected = false, className, as, ...rest } = props
  const id = useId()
  const described = [value != null && `${id}-value`, text != null && `${id}-text`, (facts?.length || badge != null) && `${id}-facts`].filter(Boolean).join(' ') || undefined
  const cls = [b, selected && `${b}--state-selected`, className].filter(Boolean).join(' ')
  const a11y = { 'aria-labelledby': `${id}-name`, 'aria-describedby': described, 'aria-current': selected ? ('true' as const) : undefined }
  const inner = (
    <>
      {(picture || count != null) && (
        <span className={`${b}__picture`}>
          {picture && <img className={`${b}__image`} src={picture} alt="" loading="lazy" />}
          {count != null && <span className={`${b}__count`}>{count}</span>}
        </span>
      )}
      <span className={`${b}__body`}>
        <span className={`${b}__title-row`}>
          {leading != null && <span className={`${b}__leading`}>{leading}</span>}
          <span id={`${id}-name`} className={`${b}__name`}>{title}</span>
          {value != null && <span id={`${id}-value`} className={`${b}__value`}>{value}</span>}
        </span>
        {text != null && <span id={`${id}-text`} className={`${b}__text`}>{text}</span>}
        {(facts?.length || badge != null) ? (
          <span id={`${id}-facts`} className={`${b}__facts`}>
            {facts?.map((f, i) => <span key={i} className={`${b}__fact`}>{f}</span>)}
            {badge}
          </span>
        ) : null}
      </span>
      <span className={`${b}__edge`} />
      <span className={`${b}__focus-ring`} />
    </>
  )
  if (as === 'span') return <span className={cls} style={(rest as { style?: CSSProperties }).style}>{inner}</span>
  if ('href' in rest && rest.href !== undefined) {
    return <a className={cls} {...a11y} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>{inner}</a>
  }
  return <button type="button" className={cls} {...a11y} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>{inner}</button>
}
