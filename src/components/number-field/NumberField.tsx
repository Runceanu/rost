import { useEffect, useState, type KeyboardEvent } from 'react'
import './number-field.css'

export interface NumberFieldProps {
  /** What the number counts, for screen readers: Seats. */
  readonly label: string
  /** The number. Controlled: pair it with `onValueChange`. */
  readonly value?: number
  /** Where it starts when it isn't controlled. */
  readonly defaultValue?: number
  readonly onValueChange?: (value: number) => void
  /** The smallest it goes. */
  readonly min?: number
  /** The largest it goes. */
  readonly max?: number
  /** How much one press or one arrow key moves it. */
  readonly step?: number
  readonly disabled?: boolean
  readonly name?: string
  readonly id?: string
  readonly className?: string
}

const b = 'rost-number-field'

/**
 * A number you nudge: minus, the value, plus. The input is a
 * `role="spinbutton"`; the buttons stay out of the Tab order, since the
 * arrow keys do what they do. Built from contracts/number-field.contract.yaml.
 */
export function NumberField({ label, value, defaultValue = 0, onValueChange, min, max, step = 1, disabled = false, name, id, className }: NumberFieldProps) {
  const [own, setOwn] = useState(defaultValue)
  const n = value ?? own
  // What's in the field while you type, read as a number when you leave it.
  const [draft, setDraft] = useState<string | null>(null)
  useEffect(() => { setDraft(null) }, [n])
  const clamp = (x: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, x))
  const set = (x: number) => {
    const next = clamp(Number(x.toFixed(10)))
    setDraft(null)
    if (next === n) return
    if (value === undefined) setOwn(next)
    onValueChange?.(next)
  }
  const commit = () => {
    if (draft === null) return
    const x = Number(draft.trim().replace(',', '.'))
    if (draft.trim() === '' || !Number.isFinite(x)) setDraft(null)
    else set(x)
  }
  const keys: Record<string, () => void> = {
    ArrowUp: () => set(n + step),
    ArrowDown: () => set(n - step),
    PageUp: () => set(n + step * 10),
    PageDown: () => set(n - step * 10),
    ...(min !== undefined && { Home: () => set(min) }),
    ...(max !== undefined && { End: () => set(max) }),
  }
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { commit(); return }
    const go = keys[e.key]
    if (!go) return
    e.preventDefault()
    commit()
    go()
  }
  return (
    <div className={[b, className].filter(Boolean).join(' ')}>
      <button type="button" className={`${b}__decrement`} tabIndex={-1} aria-label="Decrease" disabled={disabled || (min !== undefined && n <= min)} onClick={() => set(n - step)}>
        <span className={`${b}__decrement-glyph`} aria-hidden="true" />
      </button>
      <input
        id={id}
        name={name}
        className={`${b}__input`}
        type="text"
        inputMode="decimal"
        role="spinbutton"
        aria-label={label}
        aria-valuenow={n}
        aria-valuemin={min}
        aria-valuemax={max}
        autoComplete="off"
        disabled={disabled}
        value={draft ?? String(n)}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={onKeyDown}
      />
      <button type="button" className={`${b}__increment`} tabIndex={-1} aria-label="Increase" disabled={disabled || (max !== undefined && n >= max)} onClick={() => set(n + step)}>
        <span className={`${b}__increment-glyph`} aria-hidden="true" />
      </button>
      <span className={`${b}__focus-ring`} aria-hidden="true" />
    </div>
  )
}
