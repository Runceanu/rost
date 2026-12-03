import { Badge } from '../badge/Badge'
import { ListRow } from './ListRow'

const list = { listStyle: 'none', margin: 0, padding: 0, width: 400 }

// Figma's ListRow: a payment coming up, 400 wide.
export const fixtures = [{
  node: '935:58', name: 'ListRow',
  element: <ul style={list}><ListRow leading={<Badge status="warning" size="medium">Tax</Badge>} description="Income tax, fourth quarter" trailing="€1,240">15 January 2027</ListRow></ul>,
}]

/** What a caller writes. Shown on the component's page. */
export const usage = `import { ListRow } from 'rost/components/list-row/ListRow'

<ul>
  <ListRow leading={<Badge status="warning" size="medium">Tax</Badge>} description="Income tax, fourth quarter" trailing="€1,240">
    15 January 2027
  </ListRow>
</ul>`

/** What the component's card on rost.build shows. */
export const preview = (
  <ul style={{ ...list, width: 240 }}>
    <ListRow description="Fourth quarter" trailing="€1,240">15 Jan</ListRow>
    <ListRow description="First quarter" trailing="€980">15 Apr</ListRow>
  </ul>
)
