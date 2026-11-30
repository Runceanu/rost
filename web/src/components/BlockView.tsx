import { Example as Sidebar } from '../../../src/blocks/sidebar/sidebar.example'
import { Example as Login } from '../../../src/blocks/login/login.example'
import { Example as Dashboard } from '../../../src/blocks/dashboard/dashboard.example'

// A block, running, filling its page. The block pages show this in a frame.
const all: Record<string, () => React.ReactElement> = { sidebar: Sidebar, login: Login, dashboard: Dashboard }

export function BlockView({ id }: { id: string }) {
  const C = all[id]
  return C ? <C /> : null
}
