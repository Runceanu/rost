import { useState } from 'react'
import { Rating } from './Rating'

// Both Figma variants at 3 of 5. Focus is forced on the third star.
const N = { def: '773:84', foc: '773:105' }
export const fixtures = [
  { node: N.def, name: 'state=Default', element: <Rating value={3} /> },
  {
    node: N.foc, name: 'state=Focus', force: ['focus', 'focus-visible'], forceOn: '.rost-rating__option:nth-child(3)',
    element: <div style={{ padding: 4, width: 'fit-content', lineHeight: 0 }}><Rating value={3} label="Rate this template" onValueChange={() => {}} /></div>,
  },
]

/** What a caller writes. Shown on the component's page. */
export const usage = `import { Rating } from 'rost/components/rating/Rating'

// A score to read
<Rating value={4.5} />

// A score to give
<Rating label="Rate this template" value={score} onValueChange={setScore} />`

/** What the component's card on rost.build shows. */
export const preview = <Rating value={3.5} />

/** A working example, for trying it on rost.build. */
export function Demo() {
  const [r, setR] = useState(0)
  return <Rating label="Rate this template" value={r} onValueChange={setR} />
}
