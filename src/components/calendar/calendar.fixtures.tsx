import { useState } from 'react'
import { Calendar, type DateRange } from './Calendar'

// Figma's Calendar: November 2026, Monday first, today the 17th, the 20th picked.
const sample = <Calendar month={new Date(2026, 10, 1)} today={new Date(2026, 10, 17)} value={new Date(2026, 10, 20)} />
export const fixtures = [{ node: '750:34', name: 'calendar', element: <div style={{ display: 'flex', width: 'fit-content' }}>{sample}</div> }]

/** What a caller writes. Shown on the component's page. */
export const usage = `import { Calendar } from 'rost/components/calendar/Calendar'

<Calendar value={date} onValueChange={setDate} max={new Date()} />

// A range: the first press is the start, the second the end
<Calendar range={period} onRangeChange={setPeriod} />`

/** What the component's card on rost.build shows. */
export const preview = <span style={{ pointerEvents: 'none', display: 'inline-flex' }}>{sample}</span>

/** A working example, for trying it on rost.build. */
export function Demo() {
  const [r, setR] = useState<DateRange | null>(null)
  return <div style={{ display: 'grid', gap: 12, justifyItems: 'center' }}>
    <Calendar range={r} onRangeChange={setR} />
    <span style={{ font: 'var(--typography-paragraph-font-size)/1.4 var(--font-family-base)', color: 'var(--non-interactive-foreground-secondary)' }} aria-live="polite">
      {!r ? 'Pick the first day.' : !r.end ? 'Now the last day.' : `${r.start.toDateString()} to ${r.end.toDateString()}`}
    </span>
  </div>
}
