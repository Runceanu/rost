import { Legend } from './Legend'

// Figma's Legend: BarChart's two colours, with this month's total, 222 wide
// like the drawing (a Legend fills its line; Figma rounds each text up a pixel).
const sample = <Legend items={[{ label: 'Earlier months' }, { label: 'November', value: '€2,760', current: true }]} />
// Figma's Legend series: four categories in the first four series colours.
const series = <Legend items={[{ label: 'Rent', series: 1 }, { label: 'Food', series: 2 }, { label: 'Travel', series: 3 }, { label: 'Bills', series: 4 }]} />
export const fixtures = [
  { node: '753:25', name: 'legend', element: <div style={{ width: 222 }}>{sample}</div> },
  { node: '1001:2', name: 'legend series', element: <div style={{ width: 212 }}>{series}</div>, roundText: ['.rost-legend__label'] },
]

/** What a caller writes. Shown on the component's page. */
export const usage = `import { Legend } from 'rost/components/legend/Legend'

<Legend items={[{ label: 'Earlier months' }, { label: 'November', value: '€2,760', current: true }]} />

// A chart with several series: a colour each, in the order the chart draws them
<Legend items={[{ label: 'Rent', series: 1 }, { label: 'Food', series: 2 }, { label: 'Travel', series: 3 }]} />`

/** What the component's card on rost.build shows. */
export const preview = sample
