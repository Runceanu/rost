import { useRef, useState, type KeyboardEvent } from 'react'
import './rating.css'

export interface RatingProps {
  /** How many stars are lit, 0 to 5. Halves show when it's only for reading. */
  readonly value: number
  /** With it, the stars are buttons and a press gives that score. */
  readonly onValueChange?: (value: number) => void
  /** What's rated, for screen readers, when you can give a score. */
  readonly label?: string
  readonly className?: string
}

const b = 'rost-rating'
const STARS = [1, 2, 3, 4, 5]

/**
 * Stars out of five. Read-only it's an image named "3 out of 5"; with
 * `onValueChange` it's a `role="radiogroup"` of five radios with a roving
 * Tab stop. Built from contracts/rating.contract.yaml.
 */
export function Rating({ value, onValueChange, label, className }: RatingProps) {
  const [hover, setHover] = useState<number | null>(null)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const shown = Math.max(0, Math.min(5, hover ?? value))
  const fill = <span className={`${b}__fill`} style={{ width: `${shown * 20}%` }} />
  const cls = [b, className].filter(Boolean).join(' ')
  if (!onValueChange) {
    const said = `${Math.round(value * 10) / 10} out of 5`
    return (
      <span className={cls} role="img" aria-label={said}>
        <span className={`${b}__track`} />
        {fill}
      </span>
    )
  }
  const pick = (n: number) => onValueChange(n === value ? 0 : n)
  const given = Math.round(value)
  const move = (n: number) => {
    const to = Math.max(1, Math.min(5, n))
    onValueChange(to)
    buttons.current[to - 1]?.focus()
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const at = given || 0
    const go: Record<string, () => void> = {
      ArrowRight: () => move(at + 1), ArrowUp: () => move(at + 1),
      ArrowLeft: () => move(at - 1), ArrowDown: () => move(at - 1),
      Home: () => move(1), End: () => move(5),
    }
    if (go[e.key]) { e.preventDefault(); go[e.key]() }
  }
  return (
    <span className={cls} role="radiogroup" aria-label={label} onMouseLeave={() => setHover(null)}>
      <span className={`${b}__track`} aria-hidden="true" />
      {fill}
      <span className={`${b}__options`} onKeyDown={onKeyDown}>
        {STARS.map((n) => (
          <button
            key={n}
            ref={(el) => { buttons.current[n - 1] = el }}
            type="button"
            role="radio"
            aria-checked={given === n}
            aria-label={n === 1 ? '1 star' : `${n} stars`}
            tabIndex={given === n || (given === 0 && n === 1) ? 0 : -1}
            className={`${b}__option`}
            onMouseEnter={() => setHover(n)}
            onClick={() => pick(n)}
          />
        ))}
      </span>
      <span className={`${b}__focus-ring`} aria-hidden="true" />
    </span>
  )
}
