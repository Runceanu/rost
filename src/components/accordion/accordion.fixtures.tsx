import { useState } from 'react'
import { Accordion } from './Accordion'
import { Text } from '../text/Text'

// Figma's Accordion: three questions, all closed, 400 wide.
const items = ['What counts as an expense?', 'When is tax due?', 'Can I export my data?'].map((summary) => ({
  summary,
  content: <Text variant="paragraph" tone="secondary">The short answer, in a sentence or two.</Text>,
}))
export const fixtures = [{ node: '745:29', name: 'accordion', element: <div style={{ width: 400 }}><Accordion items={items} /></div> }]

/** What a caller writes. Shown on the component's page. */
export const usage = `import { Accordion } from 'rost/components/accordion/Accordion'

<Accordion items={[
  { summary: 'When is tax due?', content: <Text>By 25 May for the year before.</Text> },
]} />`

/** What the component's card on rost.build shows. */
export const preview = <div style={{ width: 220 }}><Accordion items={items.slice(0, 2)} /></div>

/** A working example, for trying it on rost.build. */
export function Demo() {
  return <div style={{ width: 360, maxWidth: '100%' }}><Accordion items={[
    { summary: 'When is tax due?', content: <Text tone="secondary">By 25 May, for the year before.</Text> },
    { summary: 'Can I pay in instalments?', content: <Text tone="secondary">Yes, in three, if you ask before the first one is due.</Text> },
    { summary: 'What if I pay late?', content: <Text tone="secondary">There's a 10% surcharge, and interest from the day after.</Text> },
  ]} /></div>
}
