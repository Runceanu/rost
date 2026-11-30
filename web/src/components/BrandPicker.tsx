import { useEffect, useState } from 'react'
import { ToggleGroup } from '../../../src/components/toggle-group/ToggleGroup'
import { Toggle } from '../../../src/components/toggle/Toggle'

/**
 * Green, blue or violet, on the Tokens page. It sets data-brand on <html>, so
 * the whole site follows, and remembers it for this visit, the way the theme
 * switch does. Base.astro puts it back before anything paints.
 */
const BRANDS = [['', 'Green'], ['blue', 'Blue'], ['violet', 'Violet']] as const

export function BrandPicker() {
  const [brand, setBrand] = useState('')
  useEffect(() => setBrand(document.documentElement.dataset.brand ?? ''), [])
  const pick = (b: string) => {
    setBrand(b)
    const html = document.documentElement
    if (b) html.dataset.brand = b
    else delete html.dataset.brand
    try { if (b) sessionStorage.setItem('rost-brand', b); else sessionStorage.removeItem('rost-brand') } catch {}
    dispatchEvent(new Event('rost-theme'))
  }
  return (
    <ToggleGroup label="Brand">
      {BRANDS.map(([id, name]) => <Toggle key={name} role="radio" selected={brand === id} onClick={() => pick(id)}>{name}</Toggle>)}
    </ToggleGroup>
  )
}
