import type { LiHTMLAttributes, ReactNode } from 'react'
import './list-row.css'

export interface ListRowProps extends Omit<LiHTMLAttributes<HTMLLIElement>, 'title'> {
  /** What the row is about. */
  readonly children: ReactNode
  /** One line of detail under the title. */
  readonly description?: ReactNode
  /** Something small before the text: a Badge, an Avatar or an icon. */
  readonly leading?: ReactNode
  /** A value at the end, usually an amount or a date. */
  readonly trailing?: ReactNode
}

const b = 'rost-list-row'

/**
 * One line in a list you read, not pick. Put the rows in a `<ul>`.
 * Built from contracts/list-row.contract.yaml.
 */
export function ListRow({ children, description, leading, trailing, className, ...rest }: ListRowProps) {
  return (
    <li className={[b, className].filter(Boolean).join(' ')} {...rest}>
      {leading && <span className={`${b}__leading`}>{leading}</span>}
      <span className={`${b}__text`}>
        <span className={`${b}__title`}>{children}</span>
        {description && <span className={`${b}__description`}>{description}</span>}
      </span>
      {trailing && <span className={`${b}__trailing`}>{trailing}</span>}
    </li>
  )
}
