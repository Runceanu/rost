import { Dashboard } from './Dashboard'
import { Button } from '../../components/button/Button'
import { logo, links } from '../example-data'

const months = [['Jun', 6200], ['Jul', 7400], ['Aug', 5100], ['Sep', 8800], ['Oct', 9600], ['Nov', 12480]] as const
const eur = (n: number) => '€' + n.toLocaleString('en')

export function Example() {
  return (
    <Dashboard
      logo={logo}
      name="Accounts"
      links={links}
      action={<Button variant="secondary" style={{ width: '100%' }}>New invoice</Button>}
      title="November"
      tools={<Button variant="secondary">Export</Button>}
      stats={[
        { label: 'Paid this month', value: '€12,480', delta: 'Up 30% on October', tone: 'positive' },
        { label: 'Waiting to be paid', value: '€3,920', delta: 'Two invoices late', tone: 'negative' },
        { label: 'Tax set aside', value: '€4,210', delta: 'Enough for Q4', tone: 'neutral' },
      ]}
      chart={{ label: 'Income by month', data: months.map(([label, value]) => ({ label, value, valueText: eur(value) })) }}
      recent={{
        caption: 'Latest invoices',
        rows: [
          { id: '1', href: '#i1', title: 'Client One', description: 'Due 15 Dec', status: { label: 'sent', tone: 'default' }, amount: '€2,400' },
          { id: '2', href: '#i2', title: 'Client Two', description: 'Paid 28 Nov', status: { label: 'paid', tone: 'positive' }, amount: '€1,280' },
          { id: '3', href: '#i3', title: 'Client Three', description: 'Due 20 Nov', status: { label: 'late', tone: 'negative' }, amount: '€1,520' },
          { id: '4', href: '#i4', title: 'Client Four', description: 'Paid 12 Nov', status: { label: 'paid', tone: 'positive' }, amount: '€3,100' },
        ],
      }}
    />
  )
}

export const usage = `import { Dashboard } from 'rost/blocks/dashboard/Dashboard'

<Dashboard
  logo={<Logo />} name="Accounts" links={links}
  title="November"
  tools={<Button>New invoice</Button>}
  stats={[{ label: 'Paid this month', value: eur(paid), delta: 'Up 30% on October', tone: 'positive' }]}
  chart={{ label: 'Income by month', data: months.map((m) => ({ label: m.short, value: m.income, valueText: eur(m.income) })) }}
  recent={{ caption: 'Latest invoices', rows: invoices.map(toRow) }}
/>`
