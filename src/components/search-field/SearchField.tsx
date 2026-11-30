import { useRef, useState, type InputHTMLAttributes } from 'react'
import './search-field.css'

export interface SearchFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'defaultValue' | 'children'> {
  /** What it searches, for screen readers: Search invoices. */
  readonly label: string
  /** What's typed. Controlled: pair it with `onValueChange`. */
  readonly value?: string
  readonly defaultValue?: string
  /** Called with what's typed each time it changes, and with '' when it's cleared. */
  readonly onValueChange?: (value: string) => void
}

const b = 'rost-search-field'

/**
 * Search above a list. A real `<input type="search">` in a `role="search"`
 * box, with a clear button once something's typed.
 * Built from contracts/search-field.contract.yaml.
 */
export function SearchField({ label, value, defaultValue = '', onValueChange, onChange, placeholder = 'Search', disabled, className, style, ...rest }: SearchFieldProps) {
  const [own, setOwn] = useState(defaultValue)
  const text = value ?? own
  const input = useRef<HTMLInputElement>(null)
  const set = (next: string) => {
    if (value === undefined) setOwn(next)
    onValueChange?.(next)
  }
  const filled = text !== ''
  return (
    <div
      role="search"
      className={[b, filled && `${b}--filled`, className].filter(Boolean).join(' ')}
      style={style}
      // A press anywhere in the box puts the caret in the field.
      onMouseDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); input.current?.focus() } }}
    >
      <span className={`${b}__icon`} aria-hidden="true" />
      <input
        ref={input}
        type="search"
        className={`${b}__input`}
        aria-label={label}
        placeholder={placeholder}
        value={text}
        disabled={disabled}
        onChange={(e) => { onChange?.(e); set(e.target.value) }}
        {...rest}
      />
      {filled && !disabled && (
        <button type="button" className={`${b}__clear`} aria-label="Clear search" onClick={() => { set(''); input.current?.focus() }}>
          <span className={`${b}__clear-glyph`} aria-hidden="true" />
        </button>
      )}
      <span className={`${b}__focus-ring`} aria-hidden="true" />
    </div>
  )
}
