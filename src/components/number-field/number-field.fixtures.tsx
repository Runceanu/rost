import { useState } from 'react'
import type { ReactElement } from 'react'
import { NumberField } from './NumberField'

// One fixture per Figma variant, 160 wide, at 3. Hover is forced on the box,
// focus on the input.
const N = { def: '773:40', hov: '773:50', foc: '773:60', dis: '773:71' }
const field = (disabled = false) => <NumberField label="Seats" value={3} min={0} max={99} disabled={disabled} onValueChange={() => {}} />
const ring = (el: ReactElement) => <div style={{ padding: 4, width: 'fit-content' }}>{el}</div>
export const fixtures = [
  { node: N.def, name: 'state=Default', element: field() },
  { node: N.hov, name: 'state=Hover', force: ['hover'], element: field() },
  { node: N.foc, name: 'state=Focus', force: ['focus', 'focus-visible'], forceOn: '.rost-number-field__input', element: ring(field()) },
  { node: N.dis, name: 'state=Disabled', element: field(true) },
]

/** What a caller writes. Shown on the component's page. */
export const usage = `import { NumberField } from 'rost/components/number-field/NumberField'

<NumberField label="Seats" value={seats} onValueChange={setSeats} min={1} max={50} />`

/** What the component's card on rost.build shows. */
export const preview = <span style={{ display: 'block', pointerEvents: 'none' }}>{field()}</span>

/** A working example, for trying it on rost.build. */
export function Demo() {
  const [n, setN] = useState(2)
  return <NumberField label="Seats" value={n} onValueChange={setN} min={1} max={20} />
}
