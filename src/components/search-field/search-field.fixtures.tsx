import { useState } from 'react'
import type { ReactElement } from 'react'
import { SearchField } from './SearchField'
import { Text } from '../text/Text'

// One fixture per Figma variant, 240 wide. Hover is forced on the box,
// focus on the input.
const N = { def: '773:3', fil: '773:9', hov: '773:18', foc: '773:24', dis: '773:31' }
const bare = (value = '', disabled = false) => <SearchField label="Search clients" value={value} disabled={disabled} onValueChange={() => {}} />
const ring = (el: ReactElement) => <div style={{ padding: 4, width: 'fit-content' }}>{el}</div>
// The field is as wide as its form, so each one sits in a box as wide as Figma's frame.
const field = (...a: Parameters<typeof bare>) => <div style={{ width: 240 }}>{bare(...a)}</div>
export const fixtures = [
  { node: N.def, name: 'state=Default, filled=False', element: field() },
  { node: N.fil, name: 'state=Default, filled=True', element: field('Client One') },
  { node: N.hov, name: 'state=Hover, filled=False', force: ['hover'], element: field() },
  { node: N.foc, name: 'state=Focus, filled=False', force: ['focus', 'focus-visible'], forceOn: '.rost-search-field__input', element: ring(field()) },
  { node: N.dis, name: 'state=Disabled, filled=False', element: field('', true) },
]

/** What a caller writes. Shown on the component's page. */
export const usage = `import { SearchField } from 'rost/components/search-field/SearchField'

<SearchField
  label="Search invoices"
  placeholder="Search invoices"
  value={query}
  onValueChange={setQuery}
/>`

/** What the component's card on rost.build shows. */
export const preview = <span style={{ display: 'block', pointerEvents: 'none' }}>{field('Client One')}</span>

/** A working example, for trying it on rost.build. */
export function Demo() {
  const [q, setQ] = useState('')
  const all = ['Client One', 'Client Two', 'Client Three', 'Client Four', 'Client Five']
  const hits = all.filter((c) => c.toLowerCase().includes(q.toLowerCase()))
  return <div style={{ display: 'grid', gap: 12 }}>
    <SearchField label="Search clients" placeholder="Search clients" value={q} onValueChange={setQ} />
    <Text tone="secondary">{hits.length ? hits.join(', ') : 'No client matches.'}</Text>
  </div>
}
