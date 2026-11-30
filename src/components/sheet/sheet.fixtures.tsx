import { useState } from 'react'
import { Sheet } from './Sheet'
import { Button } from '../button/Button'
import { Text } from '../text/Text'

// Figma's Sheet: the plate, drawn in place without the modal, 360 tall.
const sample = (
  <Sheet preview title="Edit client" actions={<><Button variant="secondary">Cancel</Button><Button>Save</Button></>}>
    Changes to the name and address show on the next invoice you send.
  </Sheet>
)
export const fixtures = [{ node: '744:3', name: 'sheet', element: <div style={{ width: 'fit-content', height: 360 }}>{sample}</div> }]

/** What a caller writes. Shown on the component's page. */
export const usage = `import { Sheet } from 'rost/components/sheet/Sheet'

<Sheet open={editing} onClose={() => setEditing(false)} title="Edit client"
  actions={<><Button variant="secondary" onClick={() => setEditing(false)}>Cancel</Button><Button onClick={save}>Save</Button></>}>
  <ClientForm />
</Sheet>`

/** What the component's card on rost.build shows. */
export const preview = <span style={{ display: 'block', height: 240, transform: 'scale(0.55)', transformOrigin: 'top center', pointerEvents: 'none' }}>{sample}</span>

/** A working example, for trying it on rost.build. */
export function Demo() {
  const [open, setOpen] = useState(false)
  return <>
    <Button variant="secondary" onClick={() => setOpen(true)}>Edit client</Button>
    <Sheet open={open} onClose={() => setOpen(false)} title="Edit client" actions={<>
      <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
      <Button onClick={() => setOpen(false)}>Save</Button>
    </>}><Text tone="secondary">The client's details would go here.</Text></Sheet>
  </>
}
