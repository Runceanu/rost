import { useState } from 'react'
import { Banner, type BannerStatus } from './Banner'
import { Link } from '../link/Link'
import { Button } from '../button/Button'

// Figma's four, 560 wide, each with its own words and the close button.
const words: Record<BannerStatus, [string, string, string | null]> = {
  default: ['A new tax year starts on 1 January', 'Invoices from then on are numbered from 1 again.', null],
  negative: ['Your card was declined', 'Update it before 3 December to keep sending invoices.', 'Update the card'],
  positive: ['Your bank is connected', 'Payments from it show up here within a day.', null],
  warning: ['The tax year closes on Friday', 'Three invoices still have no date paid.', 'See the three'],
}
const bare = (status: BannerStatus) => {
  const [t, d, a] = words[status]
  return <Banner status={status} title={t} description={d} actions={a ? <Link href="#banner">{a}</Link> : undefined} onDismiss={() => {}} />
}
// The field is as wide as its form, so each one sits in a box as wide as Figma's frame.
const banner = (...a: Parameters<typeof bare>) => <div style={{ width: 560 }}>{bare(...a)}</div>
export const fixtures = [
  { node: '780:14', name: 'status=Default', element: banner('default') },
  { node: '780:21', name: 'status=Negative', element: banner('negative') },
  { node: '780:33', name: 'status=Positive', element: banner('positive') },
  { node: '780:42', name: 'status=Warning', element: banner('warning') },
]

/** What a caller writes. Shown on the component's page. */
export const usage = `import { Banner } from 'rost/components/banner/Banner'

<Banner
  status="negative"
  title="Your card was declined"
  description="Update it before 3 December to keep sending invoices."
  actions={<Link href="/settings/billing">Update the card</Link>}
/>

<Banner status="positive" title="Your bank is connected" onDismiss={() => setSeen(true)} />`

/** What the component's card on rost.build shows. */
export const preview = <span style={{ display: 'block', pointerEvents: 'none', width: 320 }}><Banner status="warning" title="The tax year closes on Friday" style={{ width: '100%' }} /></span>

/** A working example, for trying it on rost.build. */
export function Demo() {
  const [shown, setShown] = useState(true)
  return shown
    ? <Banner status="positive" title="Your bank is connected" description="Payments from it show up here within a day." onDismiss={() => setShown(false)} />
    : <Button variant="secondary" onClick={() => setShown(true)}>Show it again</Button>
}
