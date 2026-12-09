import { useState } from 'react'
import { LinkCard } from './LinkCard'
import { Badge } from '../badge/Badge'

/**
 * One fixture per Figma variant, 384 wide. Hover, pressed and focus are the
 * browser's, so the test forces them. Selected is a prop. The photo is left
 * out, as in Figma, so its grey box shows.
 */
const card = (selected = false) => (
  <LinkCard
    href="#"
    selected={selected}
    count="24 photos"
    leading={<Badge status="positive">New</Badge>}
    title="Farmhouse near Sibiu"
    value="€245,000"
    text="Stone house on the edge of the village, with an orchard, a barn and a well. The road is paved to the gate and the views run south to the mountains."
    facts={['180 m²', '4,000 m² land', '25 min to town']}
    badge={<Badge>Viewing Saturday</Badge>}
    style={{ width: 384 }}
  />
)

export const fixtures = [
  { node: '1018:3', name: 'state=Default', element: card() },
  { node: '1018:34', name: 'state=Hover', element: card(), force: ['hover'] },
  { node: '1018:61', name: 'state=Pressed', element: card(), force: ['active'] },
  // The ring sits 4px outside the card, and Figma's frame includes it.
  { node: '1018:88', name: 'state=Focus', element: <div style={{ padding: 'var(--spacing-gap-2xsmall)', display: 'inline-block' }}>{card()}</div>, force: ['focus', 'focus-visible'] },
  { node: '1018:116', name: 'state=Selected', element: card(true) },
]

/** What a caller writes. Shown on the component's page. */
export const usage = `import { LinkCard } from './rost/link-card/LinkCard'

<LinkCard
  href="/homes/farmhouse-sibiu"
  picture="/homes/farmhouse-sibiu/1.jpg"
  count="24 photos"
  title="Farmhouse near Sibiu"
  value="€245,000"
  text="Stone house on the edge of the village, with an orchard, a barn and a well."
  facts={['180 m²', '4,000 m² land', '25 min to town']}
  badge={<Badge>Viewing Saturday</Badge>}
  selected={home.id === onMap}
/>`

const hills = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="#9cc7d9"/><path d="M0 560 Q 420 380 840 540 T 1600 470 V900 H0Z" fill="#5d8a5a"/><path d="M0 720 Q 520 580 1040 700 T 1600 660 V900 H0Z" fill="#3c6b3a"/></svg>')

/** What the component's card on rost.build shows. */
export const preview = (
  <div style={{ width: 220, pointerEvents: 'none' }}>
    <LinkCard as="span" picture={hills} count="24 photos" title="Farmhouse" value="€245,000" facts={['180 m²', '25 min']} />
  </div>
)

const homes = [
  { id: 1, title: 'Farmhouse near Sibiu', value: '€245,000', text: 'Stone house on the edge of the village, with an orchard, a barn and a well. The road is paved to the gate.', facts: ['180 m²', '4,000 m² land', '25 min to town'], badge: <Badge>Viewing Saturday</Badge> },
  { id: 2, title: 'Cottage by the river', value: '€138,000', text: 'Two rooms and a kitchen, a garden down to the water, and a shed that could be a studio.', facts: ['74 m²', '900 m² land', '10 min to town'], badge: <Badge status="warning">Reserved</Badge> },
]

/** A working example, for trying it on rost.build: pick one, as a map would. */
export function Demo() {
  const [shown, setShown] = useState(1)
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 'var(--spacing-gap-medium)', width: '100%' }}>
      {homes.map((h) => (
        <LinkCard key={h.id} picture={hills} count="24 photos" title={h.title} value={h.value} text={h.text} facts={h.facts} badge={h.badge} selected={shown === h.id} onClick={() => setShown(h.id)} />
      ))}
    </div>
  )
}
