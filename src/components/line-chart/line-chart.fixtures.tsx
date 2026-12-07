import { LineChart } from './LineChart'

// Figma's LineChart: six months of spending in three categories, 480 wide,
// a 200px plot. The axis runs 0 to €2,000, so every €10 is a pixel and every
// value lands on a whole one.
const categories = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']
const series = [
  { name: 'Rent', values: [1600, 1600, 1600, 1600, 1600, 1600] },
  { name: 'Tools', values: [300, 340, 420, 380, 520, 610] },
  { name: 'Travel', values: [0, 150, 900, 200, 80, 450] },
]
const euros = (v: number) => `€${v.toLocaleString('en')}`
const sample = <LineChart label="Spending by category, Jun to Nov" categories={categories} series={series} format={euros} />
export const fixtures = [{ node: '1011:4', name: 'line-chart', element: <div style={{ width: 480 }}>{sample}</div> }]

/** What a caller writes. Shown on the component's page. */
export const usage = `import { LineChart } from 'rost/components/line-chart/LineChart'

<LineChart
  label="Spending by category, Jun to Nov"
  categories={['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']}
  series={[
    { name: 'Rent', values: rent },
    { name: 'Tools', values: tools },
    { name: 'Travel', values: travel },
  ]}
  format={euros}
/>`

/** What the component's card on rost.build shows. */
export const preview = <div style={{ width: 280 }}><LineChart label="Spending by category" categories={categories} series={series} format={euros} height={100} /></div>
