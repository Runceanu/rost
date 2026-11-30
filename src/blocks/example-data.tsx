// Invented data the blocks' examples share. Nothing here is real.
import logoUrl from '../../assets/brand/logo.svg?url'
export const logo = <img src={logoUrl} alt="" width={40} height={40} style={{ display: 'block' }} />
export const links = [
  { href: '#home', label: 'Home', current: true },
  { href: '#invoices', label: 'Invoices', badge: true },
  { href: '#clients', label: 'Clients' },
  { href: '#reports', label: 'Reports' },
  { href: '#settings', label: 'Settings' },
]
