import { useEffect, useState, type ComponentType } from 'react'
// A built component's working example (`Demo` in its fixtures), run in the
// browser. Each fixtures file is its own chunk, so a page only loads its own.
const loaders = import.meta.glob('../../../src/components/*/*.fixtures.tsx') as Record<string, () => Promise<{ Demo?: ComponentType }>>

export function Demo({ id }: { id: string }) {
  const [C, setC] = useState<ComponentType | null>(null)
  useEffect(() => {
    const load = Object.entries(loaders).find(([p]) => p.includes(`/components/${id}/`))?.[1]
    load?.().then((m) => { if (m.Demo) setC(() => m.Demo!) })
  }, [id])
  return C ? <C /> : null
}
