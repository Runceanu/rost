import { Sidebar } from './Sidebar'
import { Button } from '../../components/button/Button'
import { Text } from '../../components/text/Text'
import { logo, links } from '../example-data'

export function Example() {
  return (
    <Sidebar logo={logo} name="Accounts" links={links} action={<Button variant="secondary" style={{ width: '100%' }}>New invoice</Button>}>
      <Text variant="sub-headline" as="h1">Home</Text>
      <Text tone="secondary">The page goes here.</Text>
    </Sidebar>
  )
}

export const usage = `import { Sidebar } from 'rost/blocks/sidebar/Sidebar'

<Sidebar
  logo={<Logo />}
  name="Accounts"
  links={[
    { href: '/', label: 'Home', current: true },
    { href: '/invoices', label: 'Invoices', badge: true },
    { href: '/clients', label: 'Clients' },
  ]}
  action={<Button variant="secondary">New invoice</Button>}
>
  {page}
</Sidebar>`
