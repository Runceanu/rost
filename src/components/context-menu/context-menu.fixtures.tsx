import { useState } from 'react'
import { ContextMenu, MenuSeparator } from './ContextMenu'
import { MenuItem } from '../menu-item/MenuItem'
import { Card } from '../card/Card'
import { Text } from '../text/Text'

// Figma's ContextMenu: DropdownMenu's plate drawn in place, an invoice's actions.
const items = (
  <>
    <MenuItem>Open</MenuItem>
    <MenuItem>Duplicate</MenuItem>
    <MenuItem disabled>Send reminder</MenuItem>
    <MenuSeparator />
    <MenuItem tone="negative">Delete</MenuItem>
  </>
)
export const fixtures = [{ node: '781:5', name: 'context-menu', element: <div style={{ width: 'fit-content' }}><ContextMenu preview label="Invoice actions" items={items}><span /></ContextMenu></div> }]

/** What a caller writes. Shown on the component's page. */
export const usage = `import { ContextMenu, MenuSeparator } from 'rost/components/context-menu/ContextMenu'
import { MenuItem } from 'rost/components/menu-item/MenuItem'

<ContextMenu
  label="Invoice actions"
  items={<>
    <MenuItem onClick={open}>Open</MenuItem>
    <MenuItem onClick={duplicate}>Duplicate</MenuItem>
    <MenuSeparator />
    <MenuItem tone="negative" onClick={remove}>Delete</MenuItem>
  </>}
>
  <InvoiceRow invoice={invoice} />
</ContextMenu>`

/** What the component's card on rost.build shows. */
export const preview = <span style={{ display: 'block', pointerEvents: 'none' }}><ContextMenu preview label="Invoice actions" items={items}><span /></ContextMenu></span>

/** A working example, for trying it on rost.build. */
export function Demo() {
  const [did, setDid] = useState('Nothing yet.')
  return (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'center' }}>
      <ContextMenu label="Invoice actions" items={<>
        <MenuItem onClick={() => setDid('Opened it.')}>Open</MenuItem>
        <MenuItem onClick={() => setDid('Duplicated it.')}>Duplicate</MenuItem>
        <MenuSeparator />
        <MenuItem tone="negative" onClick={() => setDid('Deleted it.')}>Delete</MenuItem>
      </>}>
        <Card tone="outlined" tabIndex={0} style={{ width: 280, cursor: 'context-menu' }}>
          <Text weight="medium">Invoice 2026-041</Text>
          <Text tone="secondary">Right-click here, or focus it and press Shift+F10.</Text>
        </Card>
      </ContextMenu>
      <Text tone="secondary" aria-live="polite">{did}</Text>
    </div>
  )
}
